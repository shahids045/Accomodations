import { prisma } from '@/lib/prisma';
import type { GuestProfile } from '@prisma/client';

/**
 * Guest Service Layer
 * Handles all guest profile, preferences, and loyalty-related operations
 */

export class GuestService {
  /**
   * Get guest profile with preferences and history
   */
  static async getGuestProfile(userId: string): Promise<GuestProfile | null> {
    return prisma.guestProfile.findUnique({
      where: { userId },
    });
  }

  /**
   * Update guest profile preferences
   */
  static async updateGuestProfile(
    userId: string,
    data: Partial<Omit<GuestProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<GuestProfile> {
    return prisma.guestProfile.update({
      where: { userId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Get guest's stay history with property and room details
   */
  static async getStayHistory(
    userId: string,
    limit: number = 50
  ): Promise<
    Array<{
      bookingId: string;
      propertyName: string;
      roomType: string;
      checkIn: Date;
      checkOut: Date;
      totalPrice: number;
      status: string;
      rating?: number;
      reviewComment?: string;
      createdAt: Date;
    }>
  > {
    const bookings = await prisma.booking.findMany({
      where: { userId },
      select: {
        id: true,
        checkIn: true,
        checkOut: true,
        status: true,
        totalPrice: true,
        createdAt: true,
        property: {
          select: {
            name: true,
          },
        },
        room: {
          select: {
            type: true,
          },
        },
      },
      orderBy: {
        checkIn: 'desc',
      },
      take: limit,
    });

    // Fetch reviews for these bookings
    const reviews = await prisma.review.findMany({
      where: {
        userId,
      },
      select: {
        propertyId: true,
        rating: true,
        comment: true,
      },
    });

    return bookings.map((booking) => {
      const review = reviews.find((r) => r.propertyId === booking.property.id);

      return {
        bookingId: booking.id,
        propertyName: booking.property.name,
        roomType: booking.room.type,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        totalPrice: booking.totalPrice,
        status: booking.status,
        rating: review?.rating,
        reviewComment: review?.comment,
        createdAt: booking.createdAt,
      };
    });
  }

  /**
   * Get guest's loyalty points balance and tier
   */
  static async getLoyaltyPoints(userId: string): Promise<{
    pointsBalance: number;
    tier: string;
    visitCount: number;
    nextTierPoints?: number;
    nextTierName?: string;
  } | null> {
    const profile = await prisma.guestProfile.findUnique({
      where: { userId },
      select: {
        loyaltyPoints: true,
        visitHistory: true,
      },
    });

    if (!profile) return null;

    // Determine tier based on points
    let tier = 'Bronze';
    let nextTierPoints = 1000;
    let nextTierName = 'Silver';

    if (profile.loyaltyPoints >= 5000) {
      tier = 'Gold';
      nextTierPoints = undefined;
      nextTierName = undefined;
    } else if (profile.loyaltyPoints >= 2500) {
      tier = 'Silver';
      nextTierPoints = 5000;
      nextTierName = 'Gold';
    } else if (profile.loyaltyPoints >= 1000) {
      tier = 'Bronze';
      nextTierPoints = 2500;
      nextTierName = 'Silver';
    }

    return {
      pointsBalance: profile.loyaltyPoints,
      tier,
      visitCount: profile.visitHistory,
      nextTierPoints,
      nextTierName,
    };
  }

  /**
   * Add loyalty points to guest account
   */
  static async addLoyaltyPoints(
    userId: string,
    points: number,
    reason: string
  ): Promise<{
    success: boolean;
    newBalance: number;
    message: string;
  }> {
    const updated = await prisma.guestProfile.update({
      where: { userId },
      data: {
        loyaltyPoints: {
          increment: points,
        },
      },
      select: {
        loyaltyPoints: true,
      },
    });

    return {
      success: true,
      newBalance: updated.loyaltyPoints,
      message: `Added ${points} points for ${reason}. New balance: ${updated.loyaltyPoints}`,
    };
  }

  /**
   * Increment visit counter
   */
  static async incrementVisitCount(userId: string): Promise<number> {
    const updated = await prisma.guestProfile.update({
      where: { userId },
      data: {
        visitHistory: {
          increment: 1,
        },
      },
      select: {
        visitHistory: true,
      },
    });

    return updated.visitHistory;
  }
}
