import { prisma } from '@/lib/prisma';
import type { Amenity, AmenityBooking } from '@prisma/client';
import { AmenityType } from '@prisma/client';

/**
 * Amenity Service Layer
 * Handles amenity management, availability checking, and booking operations
 */

export interface OperatingHours {
  openTime: string; // HH:mm format
  closeTime: string; // HH:mm format
  closedDays?: number[]; // 0=Sunday, 6=Saturday
}

export interface AmenityPricing {
  type: 'per_hour' | 'per_session' | 'included_in_membership';
  price?: number;
  currency?: string;
  sessionDuration?: number; // in minutes
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
  bookedCount?: number;
}

export class AmenityService {
  /**
   * Create a new amenity
   */
  static async createAmenity(
    propertyId: string,
    data: {
      name: string;
      type: AmenityType;
      description?: string;
      capacity?: number;
      operatingHours?: OperatingHours;
      pricing?: AmenityPricing;
      photos?: string[];
    }
  ): Promise<Amenity> {
    return prisma.amenity.create({
      data: {
        propertyId,
        name: data.name,
        type: data.type,
        description: data.description,
        capacity: data.capacity,
        operatingHours: data.operatingHours || null,
        pricing: data.pricing || null,
        photos: data.photos || [],
      },
    });
  }

  /**
   * Update amenity details
   */
  static async updateAmenity(
    amenityId: string,
    data: Partial<{
      name: string;
      description: string;
      capacity: number;
      operatingHours: OperatingHours;
      pricing: AmenityPricing;
      photos: string[];
      isActive: boolean;
    }>
  ): Promise<Amenity> {
    return prisma.amenity.update({
      where: { id: amenityId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Get amenity by ID with bookings
   */
  static async getAmenityById(amenityId: string) {
    return prisma.amenity.findUnique({
      where: { id: amenityId },
      include: {
        bookings: {
          orderBy: { date: 'asc' },
        },
      },
    });
  }

  /**
   * List amenities by property with optional filtering
   */
  static async listAmenities(
    propertyId: string,
    filters?: {
      type?: AmenityType;
      isActive?: boolean;
      limit?: number;
      offset?: number;
    }
  ) {
    return prisma.amenity.findMany({
      where: {
        propertyId,
        type: filters?.type,
        isActive: filters?.isActive ?? true,
      },
      include: {
        bookings: true,
      },
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Check if amenity is open at given time
   */
  static isOperatingHoursValid(
    operatingHours: OperatingHours | null,
    date: Date,
    startTime: string,
    endTime: string
  ): { valid: boolean; reason?: string } {
    if (!operatingHours) {
      return { valid: true }; // No restrictions
    }

    const dayOfWeek = date.getDay();
    if (operatingHours.closedDays?.includes(dayOfWeek)) {
      return { valid: false, reason: 'Amenity is closed on this day' };
    }

    const [openHour, openMin] = operatingHours.openTime.split(':').map(Number);
    const [closeHour, closeMin] = operatingHours.closeTime.split(':').map(Number);
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const openTimeMinutes = openHour * 60 + openMin;
    const closeTimeMinutes = closeHour * 60 + closeMin;
    const startTimeMinutes = startHour * 60 + startMin;
    const endTimeMinutes = endHour * 60 + endMin;

    if (startTimeMinutes < openTimeMinutes || endTimeMinutes > closeTimeMinutes) {
      return {
        valid: false,
        reason: `Amenity is open from ${operatingHours.openTime} to ${operatingHours.closeTime}`,
      };
    }

    return { valid: true };
  }

  /**
   * Generate available time slots for a date
   */
  static async getAvailableSlots(
    amenityId: string,
    date: Date,
    slotDuration: number = 60 // minutes
  ): Promise<TimeSlot[]> {
    const amenity = await this.getAmenityById(amenityId);
    if (!amenity) {
      return [];
    }

    const operatingHours = amenity.operatingHours as OperatingHours | null;
    const hoursCheck = this.isOperatingHoursValid(
      operatingHours,
      date,
      operatingHours?.openTime || '00:00',
      operatingHours?.closeTime || '23:59'
    );

    if (!hoursCheck.valid) {
      return [];
    }

    const [openHour, openMin] = (operatingHours?.openTime || '00:00').split(':').map(Number);
    const [closeHour, closeMin] = (operatingHours?.closeTime || '23:59').split(':').map(Number);

    const slots: TimeSlot[] = [];
    let currentMinutes = openHour * 60 + openMin;
    const closeTimeMinutes = closeHour * 60 + closeMin;

    // Get bookings for this date
    const bookings = await prisma.amenityBooking.findMany({
      where: {
        amenityId,
        date: {
          equals: date,
        },
      },
    });

    while (currentMinutes + slotDuration <= closeTimeMinutes) {
      const hours = Math.floor(currentMinutes / 60);
      const mins = currentMinutes % 60;
      const nextMinutes = currentMinutes + slotDuration;
      const nextHours = Math.floor(nextMinutes / 60);
      const nextMins = nextMinutes % 60;

      const startTime = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      const endTime = `${String(nextHours).padStart(2, '0')}:${String(nextMins).padStart(2, '0')}`;

      const bookedInSlot = bookings.filter((b) => {
        const [bStartHour, bStartMin] = b.startTime.split(':').map(Number);
        const [bEndHour, bEndMin] = b.endTime.split(':').map(Number);
        const bStartMinutes = bStartHour * 60 + bStartMin;
        const bEndMinutes = bEndHour * 60 + bEndMin;

        return bStartMinutes < nextMinutes && bEndMinutes > currentMinutes;
      });

      const isSlotFull = amenity.capacity
        ? bookedInSlot.reduce((sum, b) => sum + (b.guestCount || 1), 0) >= amenity.capacity
        : false;

      slots.push({
        startTime,
        endTime,
        available: !isSlotFull,
        bookedCount: bookedInSlot.length,
      });

      currentMinutes = nextMinutes;
    }

    return slots;
  }

  /**
   * Check if a slot is available for booking
   */
  static async isSlotAvailable(
    amenityId: string,
    date: Date,
    startTime: string,
    endTime: string,
    guestCount: number = 1
  ): Promise<{ available: boolean; reason?: string }> {
    const amenity = await this.getAmenityById(amenityId);
    if (!amenity) {
      return { available: false, reason: 'Amenity not found' };
    }

    // Check operating hours
    const hoursCheck = this.isOperatingHoursValid(
      amenity.operatingHours as OperatingHours | null,
      date,
      startTime,
      endTime
    );
    if (!hoursCheck.valid) {
      return { available: false, reason: hoursCheck.reason };
    }

    // Check capacity
    if (amenity.capacity) {
      const existingBookings = await prisma.amenityBooking.findMany({
        where: {
          amenityId,
          date: {
            equals: date,
          },
        },
      });

      const [startHour, startMin] = startTime.split(':').map(Number);
      const [endHour, endMin] = endTime.split(':').map(Number);
      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;

      const overlappingBookings = existingBookings.filter((b) => {
        const [bStartHour, bStartMin] = b.startTime.split(':').map(Number);
        const [bEndHour, bEndMin] = b.endTime.split(':').map(Number);
        const bStartMinutes = bStartHour * 60 + bStartMin;
        const bEndMinutes = bEndHour * 60 + bEndMin;

        return bStartMinutes < endMinutes && bEndMinutes > startMinutes;
      });

      const currentOccupancy = overlappingBookings.reduce((sum, b) => sum + (b.guestCount || 1), 0);
      if (currentOccupancy + guestCount > amenity.capacity) {
        return { available: false, reason: 'Insufficient capacity for this time slot' };
      }
    }

    return { available: true };
  }

  /**
   * Book an amenity slot
   */
  static async bookSlot(
    amenityId: string,
    userId: string,
    data: {
      date: Date;
      startTime: string;
      endTime: string;
      guestCount?: number;
      specialRequests?: string;
    }
  ): Promise<AmenityBooking> {
    // Verify availability
    const availability = await this.isSlotAvailable(
      amenityId,
      data.date,
      data.startTime,
      data.endTime,
      data.guestCount || 1
    );

    if (!availability.available) {
      throw new Error(availability.reason || 'Slot is not available');
    }

    return prisma.amenityBooking.create({
      data: {
        amenityId,
        userId,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        guestCount: data.guestCount || 1,
        specialRequests: data.specialRequests,
        status: 'CONFIRMED',
      },
    });
  }

  /**
   * Cancel an amenity booking
   */
  static async cancelBooking(bookingId: string): Promise<AmenityBooking> {
    return prisma.amenityBooking.update({
      where: { id: bookingId },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Get user's upcoming bookings
   */
  static async getUserUpcomingBookings(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return prisma.amenityBooking.findMany({
      where: {
        userId,
        date: {
          gte: today,
        },
        status: { not: 'CANCELLED' },
      },
      include: {
        amenity: true,
      },
      orderBy: { date: 'asc' },
    });
  }

  /**
   * Get user's booking history
   */
  static async getUserBookingHistory(userId: string, limit: number = 50) {
    return prisma.amenityBooking.findMany({
      where: { userId },
      include: {
        amenity: true,
      },
      orderBy: { date: 'desc' },
      take: limit,
    });
  }

  /**
   * Get popular amenities by booking count
   */
  static async getPopularAmenities(propertyId?: string, limit: number = 10) {
    const amenities = await prisma.amenity.findMany({
      where: propertyId ? { propertyId } : undefined,
      include: {
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: {
        bookings: {
          _count: 'desc',
        },
      },
      take: limit,
    });

    return amenities.map((a) => ({
      ...a,
      bookingCount: a._count.bookings,
    }));
  }

  /**
   * Get amenity statistics
   */
  static async getAmenityStats(amenityId: string) {
    const amenity = await this.getAmenityById(amenityId);
    if (!amenity) {
      return null;
    }

    const totalBookings = amenity.bookings.length;
    const confirmedBookings = amenity.bookings.filter((b) => b.status === 'CONFIRMED').length;
    const cancelledBookings = amenity.bookings.filter((b) => b.status === 'CANCELLED').length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcomingBookings = amenity.bookings.filter((b) => b.date >= today).length;

    return {
      id: amenity.id,
      name: amenity.name,
      type: amenity.type,
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      upcomingBookings,
      capacity: amenity.capacity,
      utilizationRate: amenity.capacity ? (confirmedBookings / amenity.capacity) * 100 : 0,
    };
  }
}
