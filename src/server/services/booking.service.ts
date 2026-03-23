/**
 * Booking Service Layer
 *
 * Handles all business logic for accommodation bookings including:
 * - Booking creation with eligibility validation
 * - Booking status management
 * - Availability checking
 * - Cancellation with policy enforcement
 * - Waitlist management
 */

import { prisma } from '@/lib/prisma';
import { EligibilityEngine, type EligibilityCheckRequest } from '@/lib/engines/eligibility-engine';
import { WorkflowEngine, type BookingApprovalContext, BOOKING_APPROVAL_WORKFLOW } from '@/lib/engines/workflow-engine';
import type { Prisma } from '@prisma/client';

/**
 * Booking filter options
 */
export interface BookingFilter {
  status?: string;
  userId?: string;
  propertyId?: string;
  bookingType?: string;
  checkInAfter?: Date;
  checkInBefore?: Date;
  page?: number;
  limit?: number;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

/**
 * Paginated bookings response
 */
export interface PaginatedBookings {
  bookings: any[];
  meta: PaginationMeta;
}

/**
 * Booking creation input
 */
export interface CreateBookingInput {
  userId: string;
  roomId: string;
  propertyId: string;
  checkIn: Date;
  checkOut: Date;
  bookingType?: string;
  specialRequests?: string;
  totalPrice: number;
}

/**
 * Availability check result
 */
export interface AvailabilityResult {
  isAvailable: boolean;
  conflicts?: {
    bookingId: string;
    checkIn: Date;
    checkOut: Date;
  }[];
}

/**
 * Calendar view data
 */
export interface CalendarDay {
  date: Date;
  isBooked: boolean;
  status?: string;
  bookingId?: string;
}

/**
 * Booking Service
 */
export class BookingService {
  private eligibilityEngine: EligibilityEngine;
  private workflowEngine: WorkflowEngine<'DRAFT' | 'SUBMITTED' | 'LEVEL1_REVIEW' | 'LEVEL2_REVIEW' | 'LEVEL3_REVIEW' | 'APPROVED' | 'REJECTED', BookingApprovalContext>;

  constructor() {
    // Initialize eligibility engine with default rules
    const rules = [] as any; // In production, fetch from database
    this.eligibilityEngine = new EligibilityEngine(rules);
    this.workflowEngine = new WorkflowEngine(BOOKING_APPROVAL_WORKFLOW);
  }

  /**
   * Create a new booking with eligibility check and workflow initialization
   */
  async createBooking(input: CreateBookingInput) {
    // Validate inputs
    if (input.checkIn >= input.checkOut) {
      throw new Error('Check-in date must be before check-out date');
    }

    // Fetch related data
    const [user, room, property] = await Promise.all([
      prisma.user.findUnique({ where: { id: input.userId }, include: { employeeProfile: true } }),
      prisma.room.findUnique({ where: { id: input.roomId } }),
      prisma.property.findUnique({ where: { id: input.propertyId } }),
    ]);

    if (!user || !room || !property) {
      throw new Error('Invalid user, room, or property');
    }

    // Check availability
    const availability = await this.checkAvailability(input.roomId, input.checkIn, input.checkOut);
    if (!availability.isAvailable) {
      throw new Error('Room is not available for the selected dates');
    }

    // Calculate nights for eligibility check
    const nights = this.calculateNights(input.checkIn, input.checkOut);

    // Build eligibility check request
    const empProfile = user.employeeProfile;
    let eligibilityRequest: EligibilityCheckRequest | null = null;

    if (empProfile) {
      // Fetch current year usage
      const currentYearUsed = await this.getYearNightsUsed(input.userId);
      const activeConcurrentBookings = await this.getActiveConcurrentBookings(input.userId);

      eligibilityRequest = {
        employeeId: input.userId,
        gradeLevel: empProfile.gradeLevel,
        yearsOfService: empProfile.yearsOfService,
        department: empProfile.department,
        employeeType: 'EMPLOYEE',
        region: '', // Would be fetched from employee profile
        propertyId: input.propertyId,
        propertyType: property.propertyType,
        roomType: room.type,
        dailyRate: room.price,
        checkInDate: input.checkIn,
        checkOutDate: input.checkOut,
        guestCount: 1, // Default to 1, would come from input
        currentYearUsedNights: currentYearUsed,
        activeConcurrentBookings,
      };

      // Run eligibility check
      const eligibilityResult = this.eligibilityEngine.checkEligibility(eligibilityRequest);
      if (!eligibilityResult.isEligible) {
        const violations = eligibilityResult.violations.map(v => v.message).join(', ');
        throw new Error(`Booking ineligible: ${violations}`);
      }
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        userId: input.userId,
        roomId: input.roomId,
        propertyId: input.propertyId,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        status: 'PENDING',
        bookingType: (input.bookingType as any) || 'STANDARD',
        totalPrice: input.totalPrice,
        specialRequests: input.specialRequests,
        approvalStatus: 'PENDING',
      },
      include: {
        user: true,
        room: true,
        property: true,
        approvals: true,
        payments: true,
      },
    });

    // Initialize approval workflow
    const approvalLevel = eligibilityRequest
      ? eligibilityRequest.propertyType // Simplified; would use calculated approval level
      : 1;

    const workflowInstance = this.workflowEngine.createInstance(
      `booking-${booking.id}`,
      'booking',
      booking.id,
      {
        bookingId: booking.id,
        amount: booking.totalPrice,
        gradeLevel: (empProfile?.gradeLevel?.toLowerCase() || 'economy') as any,
        propertyType: (property.propertyType?.toLowerCase() || 'apartment') as any,
        tenantId: input.userId,
        propertyId: input.propertyId,
        notes: input.specialRequests,
      }
    );

    // Submit for approval
    await this.workflowEngine.transitionTo(`booking-${booking.id}`, 'submit', input.userId);

    // Create initial approval records
    if (approvalLevel === 'HOTEL') {
      // Would fetch actual approver from database
      await prisma.bookingApproval.create({
        data: {
          bookingId: booking.id,
          approverId: user.id, // Placeholder; should be manager
          status: 'PENDING',
          level: 1,
        },
      });
    }

    return booking;
  }

  /**
   * Get booking by ID with full details
   */
  async getBookingById(id: string) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        user: true,
        room: true,
        property: true,
        approvals: {
          include: { approver: true },
          orderBy: { level: 'asc' },
        },
        payments: true,
        invoice: true,
      },
    });

    return booking;
  }

  /**
   * List bookings with filters and pagination
   */
  async listBookings(filters: BookingFilter): Promise<PaginatedBookings> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = {};

    if (filters.userId) where.userId = filters.userId;
    if (filters.propertyId) where.propertyId = filters.propertyId;
    if (filters.status) where.status = filters.status as any;
    if (filters.bookingType) where.bookingType = filters.bookingType as any;

    if (filters.checkInAfter || filters.checkInBefore) {
      where.checkIn = {};
      if (filters.checkInAfter) (where.checkIn as any).gte = filters.checkInAfter;
      if (filters.checkInBefore) (where.checkIn as any).lte = filters.checkInBefore;
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: true,
          room: true,
          property: true,
          approvals: true,
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.booking.count({ where }),
    ]);

    return {
      bookings,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + limit < total,
      },
    };
  }

  /**
   * Cancel booking with refund calculation based on cancellation policy
   * 48hr cutoff for full refund
   */
  async cancelBooking(id: string, reason: string) {
    const booking = await this.getBookingById(id);
    if (!booking) throw new Error('Booking not found');

    const cancellationDate = new Date();
    const hoursUntilCheckIn = (booking.checkIn.getTime() - cancellationDate.getTime()) / (1000 * 60 * 60);

    // Determine refund percentage based on cancellation policy
    let refundPercentage = 0;
    if (hoursUntilCheckIn >= 48) {
      refundPercentage = 100; // Full refund
    } else if (hoursUntilCheckIn >= 24) {
      refundPercentage = 50; // 50% refund
    } else {
      refundPercentage = 0; // No refund
    }

    const refundAmount = (booking.totalPrice * refundPercentage) / 100;

    // Update booking
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancellationDate,
        cancellationReason: reason,
      },
      include: {
        user: true,
        room: true,
        property: true,
        approvals: true,
        payments: true,
      },
    });

    // Create refund payment if applicable
    if (refundAmount > 0) {
      const lastPayment = booking.payments[0];
      if (lastPayment) {
        await prisma.payment.create({
          data: {
            bookingId: id,
            amount: refundAmount,
            currency: lastPayment.currency,
            status: 'COMPLETED',
            method: lastPayment.method,
            transactionId: `refund-${lastPayment.transactionId}-${Date.now()}`,
            refundAmount,
            refundReason: reason,
          },
        });
      }
    }

    // Process waitlist to auto-promote if room becomes available
    await this.processWaitlist(booking.roomId);

    return updated;
  }

  /**
   * Update booking status through workflow
   */
  async updateBookingStatus(id: string, status: string) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new Error('Booking not found');

    return prisma.booking.update({
      where: { id },
      data: { status: status as any },
      include: {
        user: true,
        room: true,
        property: true,
        approvals: true,
        payments: true,
      },
    });
  }

  /**
   * Get room availability calendar for a property
   */
  async getBookingCalendar(propertyId: string, startDate: Date, endDate: Date) {
    const days: CalendarDay[] = [];

    // Get all bookings for the property in the date range
    const bookings = await prisma.booking.findMany({
      where: {
        propertyId,
        checkIn: { lte: endDate },
        checkOut: { gte: startDate },
        status: { not: 'CANCELLED' },
      },
      select: {
        id: true,
        checkIn: true,
        checkOut: true,
        status: true,
      },
    });

    // Generate calendar days
    const current = new Date(startDate);
    while (current <= endDate) {
      const booking = bookings.find(
        b => current >= b.checkIn && current < b.checkOut
      );

      days.push({
        date: new Date(current),
        isBooked: !!booking,
        status: booking?.status,
        bookingId: booking?.id,
      });

      current.setDate(current.getDate() + 1);
    }

    return days;
  }

  /**
   * Check if room is available for date range
   */
  async checkAvailability(roomId: string, checkIn: Date, checkOut: Date): Promise<AvailabilityResult> {
    const conflicts = await prisma.booking.findMany({
      where: {
        roomId,
        status: { not: 'CANCELLED' },
        AND: [
          { checkIn: { lt: checkOut } },
          { checkOut: { gt: checkIn } },
        ],
      },
      select: {
        id: true,
        checkIn: true,
        checkOut: true,
      },
    });

    return {
      isAvailable: conflicts.length === 0,
      conflicts: conflicts.length > 0 ? conflicts : undefined,
    };
  }

  /**
   * Get waitlist position for user at property
   */
  async getWaitlistPosition(userId: string, propertyId: string) {
    const entry = await prisma.waitlistEntry.findFirst({
      where: { userId, propertyId, status: 'ACTIVE' },
    });

    if (!entry) return null;

    const position = await prisma.waitlistEntry.count({
      where: {
        propertyId,
        priority: { gt: entry.priority },
        status: 'ACTIVE',
      },
    });

    return {
      position: position + 1,
      entry,
    };
  }

  /**
   * Add user to waitlist with priority scoring
   */
  async addToWaitlist(userId: string, propertyId: string, checkInDesired: Date, checkOutDesired: Date) {
    // Calculate priority based on employee tenure and grade
    const employee = await prisma.user.findUnique({
      where: { id: userId },
      include: { employeeProfile: true },
    });

    let priority = 0;
    if (employee?.employeeProfile) {
      // Higher grade = higher priority
      priority += employee.employeeProfile.gradeLevel.charCodeAt(0); // A=65, B=66, etc
      // More tenure = higher priority
      priority += employee.employeeProfile.yearsOfService * 10;
    }

    const entry = await prisma.waitlistEntry.create({
      data: {
        userId,
        propertyId,
        checkInDesired,
        checkOutDesired,
        priority,
        status: 'ACTIVE',
      },
      include: { user: true, property: true },
    });

    return entry;
  }

  /**
   * Process waitlist and auto-promote when room becomes available
   */
  async processWaitlist(roomId: string) {
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) throw new Error('Room not found');

    // Get waitlist entries for this property
    const waitlist = await prisma.waitlistEntry.findMany({
      where: {
        propertyId: room.propertyId,
        status: 'ACTIVE',
      },
      orderBy: { priority: 'desc' },
    });

    // Check each waitlist entry for availability
    for (const entry of waitlist) {
      const availability = await this.checkAvailability(
        roomId,
        entry.checkInDesired,
        entry.checkOutDesired
      );

      if (availability.isAvailable) {
        // Notify user (would send email/notification)
        await prisma.waitlistEntry.update({
          where: { id: entry.id },
          data: {
            status: 'NOTIFIED',
            notifiedAt: new Date(),
          },
        });

        // In production, would create notification record
        // await prisma.notification.create({...})
      }
    }
  }

  /**
   * Get total nights used by user in current year
   */
  private async getYearNightsUsed(userId: string): Promise<number> {
    const now = new Date();
    const yearStart = new Date(now.getFullYear(), 0, 1);

    const bookings = await prisma.booking.findMany({
      where: {
        userId,
        status: { not: 'CANCELLED' },
        checkIn: { gte: yearStart },
      },
      select: { checkIn: true, checkOut: true },
    });

    return bookings.reduce((total, b) => total + this.calculateNights(b.checkIn, b.checkOut), 0);
  }

  /**
   * Get count of active concurrent bookings
   */
  private async getActiveConcurrentBookings(userId: string): Promise<number> {
    const now = new Date();
    return prisma.booking.count({
      where: {
        userId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        checkOut: { gt: now },
      },
    });
  }

  /**
   * Calculate nights between two dates
   */
  private calculateNights(checkIn: Date, checkOut: Date): number {
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / oneDay);
  }
}

// Export singleton instance
export const bookingService = new BookingService();
