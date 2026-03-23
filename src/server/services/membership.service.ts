import { prisma } from '@/lib/prisma';
import type { ClubhouseMembership } from '@prisma/client';
import { MembershipType, MembershipStatus, AmenityType } from '@prisma/client';

/**
 * Membership Service Layer
 * Handles clubhouse membership management and benefits
 */

export interface MembershipBenefits {
  amenitiesIncluded: AmenityType[];
  monthlyBookingLimit?: number;
  discountPercentage?: number;
  priorityBooking?: boolean;
  guestPasses?: number;
}

export const MEMBERSHIP_BENEFITS: Record<MembershipType, MembershipBenefits> = {
  [MembershipType.GOLD]: {
    amenitiesIncluded: [
      AmenityType.GYM,
      AmenityType.POOL,
      AmenityType.SPA,
      AmenityType.RESTAURANT,
      AmenityType.LOUNGE,
    ],
    monthlyBookingLimit: 50,
    discountPercentage: 50,
    priorityBooking: true,
    guestPasses: 5,
  },
  [MembershipType.SILVER]: {
    amenitiesIncluded: [AmenityType.GYM, AmenityType.POOL, AmenityType.LOUNGE],
    monthlyBookingLimit: 30,
    discountPercentage: 30,
    priorityBooking: false,
    guestPasses: 2,
  },
  [MembershipType.BRONZE]: {
    amenitiesIncluded: [AmenityType.GYM, AmenityType.LOUNGE],
    monthlyBookingLimit: 15,
    discountPercentage: 15,
    priorityBooking: false,
    guestPasses: 1,
  },
  [MembershipType.STANDARD]: {
    amenitiesIncluded: [],
    monthlyBookingLimit: 5,
    discountPercentage: 0,
    priorityBooking: false,
    guestPasses: 0,
  },
};

export const MEMBERSHIP_PRICES: Record<MembershipType, { annual: number; monthly: number }> = {
  [MembershipType.GOLD]: { annual: 1200, monthly: 120 },
  [MembershipType.SILVER]: { annual: 600, monthly: 65 },
  [MembershipType.BRONZE]: { annual: 300, monthly: 35 },
  [MembershipType.STANDARD]: { annual: 0, monthly: 0 },
};

export class MembershipService {
  /**
   * Create a new membership for a user
   */
  static async createMembership(
    userId: string,
    membershipType: MembershipType,
    startDate: Date = new Date(),
    durationMonths: number = 12
  ): Promise<ClubhouseMembership> {
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + durationMonths);

    const benefits = MEMBERSHIP_BENEFITS[membershipType];

    return prisma.clubhouseMembership.create({
      data: {
        userId,
        membershipType,
        startDate,
        endDate,
        status: MembershipStatus.ACTIVE,
        benefits: benefits || null,
      },
    });
  }

  /**
   * Get membership by ID
   */
  static async getMembershipById(membershipId: string) {
    return prisma.clubhouseMembership.findUnique({
      where: { id: membershipId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Get user's membership
   */
  static async getUserMembership(userId: string) {
    return prisma.clubhouseMembership.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Update membership
   */
  static async updateMembership(
    membershipId: string,
    data: Partial<{
      membershipType: MembershipType;
      endDate: Date;
      status: MembershipStatus;
      benefits: MembershipBenefits;
    }>
  ): Promise<ClubhouseMembership> {
    return prisma.clubhouseMembership.update({
      where: { id: membershipId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Renew membership
   */
  static async renewMembership(
    membershipId: string,
    durationMonths: number = 12
  ): Promise<ClubhouseMembership> {
    const membership = await this.getMembershipById(membershipId);
    if (!membership) {
      throw new Error('Membership not found');
    }

    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + durationMonths);

    return this.updateMembership(membershipId, {
      endDate,
      status: MembershipStatus.ACTIVE,
    });
  }

  /**
   * Suspend membership
   */
  static async suspendMembership(membershipId: string): Promise<ClubhouseMembership> {
    return this.updateMembership(membershipId, {
      status: MembershipStatus.SUSPENDED,
    });
  }

  /**
   * Reactivate membership
   */
  static async reactivateMembership(membershipId: string): Promise<ClubhouseMembership> {
    return this.updateMembership(membershipId, {
      status: MembershipStatus.ACTIVE,
    });
  }

  /**
   * Check if membership is expired
   */
  static isMembershipExpired(membership: ClubhouseMembership): boolean {
    if (!membership.endDate) {
      return false;
    }
    return new Date() > membership.endDate;
  }

  /**
   * Get membership status
   */
  static getMembershipStatus(membership: ClubhouseMembership): MembershipStatus {
    if (membership.status === MembershipStatus.SUSPENDED) {
      return MembershipStatus.SUSPENDED;
    }

    if (this.isMembershipExpired(membership)) {
      return MembershipStatus.EXPIRED;
    }

    return membership.status;
  }

  /**
   * Get benefits for membership type
   */
  static getBenefits(membershipType: MembershipType): MembershipBenefits {
    return MEMBERSHIP_BENEFITS[membershipType];
  }

  /**
   * Check if user can book an amenity
   */
  static async canUserBookAmenity(
    userId: string,
    amenityType: AmenityType
  ): Promise<{ eligible: boolean; reason?: string }> {
    const membership = await this.getUserMembership(userId);

    // If no membership, can book only STANDARD amenities
    if (!membership) {
      return {
        eligible: amenityType === AmenityType.LOUNGE || amenityType === AmenityType.RESTAURANT,
        reason: 'User must have a membership to book this amenity',
      };
    }

    const status = this.getMembershipStatus(membership);
    if (status === MembershipStatus.SUSPENDED) {
      return { eligible: false, reason: 'Membership is suspended' };
    }

    if (status === MembershipStatus.EXPIRED) {
      return { eligible: false, reason: 'Membership has expired' };
    }

    const benefits = this.getBenefits(membership.membershipType);
    const canBook = benefits.amenitiesIncluded.includes(amenityType);

    return {
      eligible: canBook,
      reason: canBook ? undefined : 'This amenity is not included in your membership tier',
    };
  }

  /**
   * List memberships with optional filtering
   */
  static async listMemberships(filters?: {
    status?: MembershipStatus;
    membershipType?: MembershipType;
    limit?: number;
    offset?: number;
  }) {
    return prisma.clubhouseMembership.findMany({
      where: {
        status: filters?.status,
        membershipType: filters?.membershipType,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
      orderBy: { startDate: 'desc' },
    });
  }

  /**
   * Get membership statistics
   */
  static async getMembershipStats() {
    const memberships = await prisma.clubhouseMembership.findMany();

    const stats = {
      totalMembers: memberships.length,
      activeMembers: 0,
      inactiveMembers: 0,
      suspendedMembers: 0,
      expiredMembers: 0,
      byType: {
        [MembershipType.GOLD]: 0,
        [MembershipType.SILVER]: 0,
        [MembershipType.BRONZE]: 0,
        [MembershipType.STANDARD]: 0,
      },
    };

    memberships.forEach((m) => {
      const status = this.getMembershipStatus(m);

      switch (status) {
        case MembershipStatus.ACTIVE:
          stats.activeMembers++;
          break;
        case MembershipStatus.INACTIVE:
          stats.inactiveMembers++;
          break;
        case MembershipStatus.SUSPENDED:
          stats.suspendedMembers++;
          break;
        case MembershipStatus.EXPIRED:
          stats.expiredMembers++;
          break;
      }

      stats.byType[m.membershipType]++;
    });

    return stats;
  }

  /**
   * Calculate expiry notifications (30-day warning)
   */
  static async getExpiringMemberships(daysUntilExpiry: number = 30) {
    const today = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysUntilExpiry);

    return prisma.clubhouseMembership.findMany({
      where: {
        endDate: {
          lte: expiryDate,
          gte: today,
        },
        status: MembershipStatus.ACTIVE,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { endDate: 'asc' },
    });
  }

  /**
   * Get annual revenue by membership type
   */
  static async getAnnualRevenue(): Promise<Record<MembershipType, number>> {
    const memberships = await prisma.clubhouseMembership.findMany();

    const revenue: Record<MembershipType, number> = {
      [MembershipType.GOLD]: 0,
      [MembershipType.SILVER]: 0,
      [MembershipType.BRONZE]: 0,
      [MembershipType.STANDARD]: 0,
    };

    memberships.forEach((m) => {
      const status = this.getMembershipStatus(m);
      if (status === MembershipStatus.ACTIVE) {
        const price = MEMBERSHIP_PRICES[m.membershipType];
        revenue[m.membershipType] += price.annual;
      }
    });

    return revenue;
  }

  /**
   * Get monthly revenue
   */
  static async getMonthlyRevenue(): Promise<Record<MembershipType, number>> {
    const memberships = await prisma.clubhouseMembership.findMany();

    const revenue: Record<MembershipType, number> = {
      [MembershipType.GOLD]: 0,
      [MembershipType.SILVER]: 0,
      [MembershipType.BRONZE]: 0,
      [MembershipType.STANDARD]: 0,
    };

    memberships.forEach((m) => {
      const status = this.getMembershipStatus(m);
      if (status === MembershipStatus.ACTIVE) {
        const price = MEMBERSHIP_PRICES[m.membershipType];
        revenue[m.membershipType] += price.monthly;
      }
    });

    return revenue;
  }
}
