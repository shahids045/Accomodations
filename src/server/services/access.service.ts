import { prisma } from '@/lib/prisma';
import type { AccessLog, AccessPermission, AccessLevel, AccessMethod } from '@prisma/client';

/**
 * Access Service Layer
 * Handles all access control and authorization operations
 */

export class AccessService {
  /**
   * Log an access event (entry/exit)
   */
  static async logAccessEvent(data: {
    userId: string;
    propertyId: string;
    accessPoint: string;
    accessType: 'ENTRY' | 'EXIT';
    method: AccessMethod;
  }): Promise<AccessLog> {
    // Check if user has access permission
    const permission = await this.checkAuthorization(
      data.userId,
      data.propertyId
    );

    return prisma.accessLog.create({
      data: {
        userId: data.userId,
        propertyId: data.propertyId,
        accessPoint: data.accessPoint,
        accessType: data.accessType,
        method: data.method,
        isAuthorized: permission !== null,
        denialReason: permission === null ? 'No active permission' : undefined,
        timestamp: new Date(),
      },
    });
  }

  /**
   * Grant access permission to a user for a property
   */
  static async grantPermission(data: {
    userId: string;
    propertyId: string;
    accessLevel: AccessLevel;
    validFrom: Date;
    validTo?: Date;
    grantedBy: string;
  }): Promise<AccessPermission> {
    // Delete existing permission if any
    await prisma.accessPermission.deleteMany({
      where: {
        userId: data.userId,
        propertyId: data.propertyId,
      },
    });

    return prisma.accessPermission.create({
      data: {
        userId: data.userId,
        propertyId: data.propertyId,
        accessLevel: data.accessLevel,
        validFrom: data.validFrom,
        validTo: data.validTo,
        grantedBy: data.grantedBy,
        isActive: true,
      },
    });
  }

  /**
   * Revoke access permission for a user at a property
   */
  static async revokePermission(
    userId: string,
    propertyId: string
  ): Promise<AccessPermission | null> {
    return prisma.accessPermission.update({
      where: {
        userId_propertyId: {
          userId,
          propertyId,
        },
      },
      data: {
        isActive: false,
      },
    });
  }

  /**
   * Check if a user is authorized to access a property
   */
  static async checkAuthorization(
    userId: string,
    propertyId: string
  ): Promise<AccessPermission | null> {
    const now = new Date();

    const permission = await prisma.accessPermission.findUnique({
      where: {
        userId_propertyId: {
          userId,
          propertyId,
        },
      },
    });

    if (
      !permission ||
      !permission.isActive ||
      permission.validFrom > now ||
      (permission.validTo && permission.validTo < now)
    ) {
      return null;
    }

    return permission;
  }

  /**
   * Get access history with filtering and pagination
   */
  static async getAccessHistory(
    filters?: {
      userId?: string;
      propertyId?: string;
      dateFrom?: Date;
      dateTo?: Date;
      page?: number;
      limit?: number;
    }
  ): Promise<{
    items: AccessLog[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
    };
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const whereClause: Record<string, any> = {};
    if (filters?.userId) whereClause.userId = filters.userId;
    if (filters?.propertyId) whereClause.propertyId = filters.propertyId;

    if (filters?.dateFrom || filters?.dateTo) {
      whereClause.timestamp = {};
      if (filters?.dateFrom) whereClause.timestamp.gte = filters.dateFrom;
      if (filters?.dateTo) whereClause.timestamp.lte = filters.dateTo;
    }

    const [items, total] = await Promise.all([
      prisma.accessLog.findMany({
        where: whereClause,
        orderBy: {
          timestamp: 'desc',
        },
        take: limit,
        skip,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          property: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.accessLog.count({
        where: whereClause,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  /**
   * Get access analytics (peak times, busiest access points, etc.)
   */
  static async getAccessAnalytics(
    propertyId?: string
  ): Promise<{
    totalAccessEvents: number;
    unauthorizedAttempts: number;
    peakHours: Array<{ hour: number; count: number }>;
    busyAccessPoints: Array<{ point: string; count: number }>;
    accessMethods: Record<string, number>;
  }> {
    const whereClause = propertyId ? { propertyId } : {};

    // Get total access events
    const totalAccessEvents = await prisma.accessLog.count({
      where: whereClause,
    });

    // Get unauthorized attempts
    const unauthorizedAttempts = await prisma.accessLog.count({
      where: {
        ...whereClause,
        isAuthorized: false,
      },
    });

    // Get all access logs for analytics
    const logs = await prisma.accessLog.findMany({
      where: whereClause,
      select: {
        timestamp: true,
        accessPoint: true,
        method: true,
      },
    });

    // Calculate peak hours
    const hourCounts: Record<number, number> = {};
    logs.forEach((log) => {
      const hour = log.timestamp.getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    const peakHours = Object.entries(hourCounts)
      .map(([hour, count]) => ({
        hour: parseInt(hour),
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Calculate busiest access points
    const pointCounts: Record<string, number> = {};
    logs.forEach((log) => {
      pointCounts[log.accessPoint] =
        (pointCounts[log.accessPoint] || 0) + 1;
    });

    const busyAccessPoints = Object.entries(pointCounts)
      .map(([point, count]) => ({
        point,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Calculate access methods
    const methodCounts: Record<string, number> = {};
    logs.forEach((log) => {
      methodCounts[log.method] = (methodCounts[log.method] || 0) + 1;
    });

    return {
      totalAccessEvents,
      unauthorizedAttempts,
      peakHours,
      busyAccessPoints,
      accessMethods: methodCounts,
    };
  }

  /**
   * Get all active permissions for a user
   */
  static async getUserPermissions(userId: string): Promise<AccessPermission[]> {
    const now = new Date();

    return prisma.accessPermission.findMany({
      where: {
        userId,
        isActive: true,
        validFrom: {
          lte: now,
        },
        OR: [
          {
            validTo: null,
          },
          {
            validTo: {
              gte: now,
            },
          },
        ],
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }
}
