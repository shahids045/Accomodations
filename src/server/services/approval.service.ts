/**
 * Approval Service Layer
 *
 * Handles booking approval workflows including:
 * - Multi-level approval submission
 * - Approval/rejection at specific levels
 * - Approval queue management
 * - Audit trail tracking
 * - Auto-escalation on timeout
 */

import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

/**
 * Approval filter options
 */
export interface ApprovalFilter {
  approverId?: string;
  status?: string;
  level?: number;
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
 * Paginated approvals response
 */
export interface PaginatedApprovals {
  approvals: any[];
  meta: PaginationMeta;
}

/**
 * Approval submission input
 */
export interface SubmitApprovalInput {
  bookingId: string;
  submittedBy: string;
}

/**
 * Approval action input
 */
export interface ApprovalActionInput {
  bookingId: string;
  approverId: string;
  level: number;
  comments?: string;
}

/**
 * Approval history entry
 */
export interface ApprovalHistoryEntry {
  id: string;
  bookingId: string;
  approverName: string;
  status: string;
  level: number;
  comments?: string;
  timestamp: Date;
}

/**
 * Approval Service
 */
export class ApprovalService {
  /**
   * Submit booking for approval
   * Creates approval records for each required level
   */
  async submitForApproval(input: SubmitApprovalInput) {
    const booking = await prisma.booking.findUnique({
      where: { id: input.bookingId },
      include: {
        user: { include: { employeeProfile: true } },
        room: true,
        property: true,
      },
    });

    if (!booking) throw new Error('Booking not found');

    // Determine required approval levels based on booking attributes
    const requiredLevels = this.calculateRequiredLevels(booking);

    // Create approval records for each level
    const approvals = [];
    for (let level = 1; level <= requiredLevels; level++) {
      const approver = await this.findApproverForLevel(level, booking);

      const approval = await prisma.bookingApproval.create({
        data: {
          bookingId: input.bookingId,
          approverId: approver?.id || booking.user.id, // Fallback to booking user
          status: 'PENDING',
          level,
        },
        include: { approver: true },
      });

      approvals.push(approval);
    }

    // Update booking approval status
    await prisma.booking.update({
      where: { id: input.bookingId },
      data: { approvalStatus: 'PENDING' },
    });

    return {
      bookingId: input.bookingId,
      approvals,
      requiredLevels,
    };
  }

  /**
   * Approve booking at specific level
   */
  async approveBooking(input: ApprovalActionInput) {
    // Get approval record
    const approval = await prisma.bookingApproval.findUnique({
      where: {
        bookingId_level: {
          bookingId: input.bookingId,
          level: input.level,
        },
      },
      include: { booking: true, approver: true },
    });

    if (!approval) throw new Error('Approval not found');
    if (approval.status !== 'PENDING') throw new Error('Approval is no longer pending');

    // Update approval
    const updated = await prisma.bookingApproval.update({
      where: { id: approval.id },
      data: {
        status: 'APPROVED',
        comments: input.comments,
        updatedAt: new Date(),
      },
      include: { booking: true, approver: true },
    });

    // Check if all approvals at this level are complete
    const booking = await prisma.booking.findUnique({
      where: { id: input.bookingId },
      include: { approvals: true },
    });

    if (!booking) throw new Error('Booking not found');

    const allApprovalsPending = booking.approvals.some(a => a.status === 'PENDING');

    // If all current level approvals are done, move to next level or confirm
    if (!allApprovalsPending) {
      const nextLevel = input.level + 1;
      const hasNextLevel = booking.approvals.some(a => a.level === nextLevel);

      if (!hasNextLevel) {
        // All approvals complete, confirm booking
        await prisma.booking.update({
          where: { id: input.bookingId },
          data: {
            status: 'CONFIRMED',
            approvalStatus: 'APPROVED',
          },
        });
      }
    }

    return updated;
  }

  /**
   * Reject booking at specific level
   */
  async rejectBooking(input: ApprovalActionInput) {
    const approval = await prisma.bookingApproval.findUnique({
      where: {
        bookingId_level: {
          bookingId: input.bookingId,
          level: input.level,
        },
      },
      include: { booking: true, approver: true },
    });

    if (!approval) throw new Error('Approval not found');

    // Update approval
    const updated = await prisma.bookingApproval.update({
      where: { id: approval.id },
      data: {
        status: 'REJECTED',
        comments: input.comments,
        updatedAt: new Date(),
      },
      include: { booking: true, approver: true },
    });

    // Reject booking
    await prisma.booking.update({
      where: { id: input.bookingId },
      data: {
        status: 'CANCELLED',
        approvalStatus: 'REJECTED',
      },
    });

    // Reject all other pending approvals
    await prisma.bookingApproval.updateMany({
      where: {
        bookingId: input.bookingId,
        status: 'PENDING',
      },
      data: { status: 'REJECTED' },
    });

    return updated;
  }

  /**
   * Get approval queue for an approver
   */
  async getApprovalQueue(approverId: string, filters?: ApprovalFilter): Promise<PaginatedApprovals> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.BookingApprovalWhereInput = {
      approverId,
      status: filters?.status || 'PENDING',
    };

    if (filters?.level) where.level = filters.level;

    const [approvals, total] = await Promise.all([
      prisma.bookingApproval.findMany({
        where,
        skip,
        take: limit,
        include: {
          booking: {
            include: {
              user: { include: { employeeProfile: true } },
              room: true,
              property: true,
              payments: true,
            },
          },
          approver: true,
        },
        orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.bookingApproval.count({ where }),
    ]);

    return {
      approvals,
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
   * Get approval history for a booking
   * Returns full audit trail of all approvals and rejections
   */
  async getApprovalHistory(bookingId: string): Promise<ApprovalHistoryEntry[]> {
    const approvals = await prisma.bookingApproval.findMany({
      where: { bookingId },
      include: { approver: true },
      orderBy: [{ level: 'asc' }, { updatedAt: 'asc' }],
    });

    return approvals.map(a => ({
      id: a.id,
      bookingId: a.bookingId,
      approverName: a.approver.name || a.approver.email || 'Unknown',
      status: a.status,
      level: a.level,
      comments: a.comments || undefined,
      timestamp: a.updatedAt,
    }));
  }

  /**
   * Escalate approval to next level after timeout
   */
  async escalateApproval(bookingId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { approvals: true },
    });

    if (!booking) throw new Error('Booking not found');

    // Find pending approval
    const pendingApproval = booking.approvals.find(a => a.status === 'PENDING');
    if (!pendingApproval) return null; // No pending approval

    // Check if escalation timeout has passed (48 hours)
    const createdAt = new Date(pendingApproval.createdAt);
    const now = new Date();
    const hoursElapsed = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

    if (hoursElapsed < 48) {
      throw new Error('Escalation timeout not reached');
    }

    // Get next level approval or escalate to higher authority
    const nextLevel = pendingApproval.level + 1;
    const nextApproval = booking.approvals.find(a => a.level === nextLevel);

    if (nextApproval && nextApproval.status === 'PENDING') {
      // Mark current as escalated and update next
      await prisma.bookingApproval.update({
        where: { id: pendingApproval.id },
        data: {
          comments: 'Escalated due to timeout',
          updatedAt: new Date(),
        },
      });

      return nextApproval;
    }

    // No next level, auto-approve
    await this.approveBooking({
      bookingId,
      approverId: 'system',
      level: pendingApproval.level,
      comments: 'Auto-approved due to escalation timeout',
    });

    return null;
  }

  /**
   * Calculate required approval levels based on booking attributes
   */
  private calculateRequiredLevels(booking: any): number {
    let levels = 1;

    // Higher amount requires more levels
    if (booking.totalPrice > 50000) levels = 2;
    if (booking.totalPrice > 100000) levels = 3;

    // FAM trips require higher approval
    if (booking.bookingType === 'FAM_TRIP') levels = Math.min(3, levels + 1);

    // VIP bookings require director level
    if (booking.bookingType === 'VIP') levels = 3;

    // Emergency bookings require fast-track approval
    if (booking.bookingType === 'EMERGENCY') {
      // For emergency, use expedited approval (still level 2-3)
      levels = Math.max(1, levels - 1);
    }

    return Math.max(1, Math.min(3, levels));
  }

  /**
   * Find appropriate approver for a level
   */
  private async findApproverForLevel(level: number, booking: any) {
    // This is a simplified implementation
    // In production, would query approvers based on role, department, etc.

    let requiredRole = 'STAFF';
    if (level === 1) requiredRole = 'STAFF';
    if (level === 2) requiredRole = 'MANAGER';
    if (level === 3) requiredRole = 'ADMIN';

    // Find user with role (simplified - would use proper role system)
    const approver = await prisma.user.findFirst({
      where: {
        userRoles: {
          some: {
            role: {
              name: { contains: requiredRole },
            },
          },
        },
      },
    });

    return approver;
  }
}

// Export singleton instance
export const approvalService = new ApprovalService();
