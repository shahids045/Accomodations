import { prisma } from '@/lib/prisma';
import type { Notification, NotificationType } from '@prisma/client';

/**
 * Notification Service Layer
 * Handles all notification operations including creation, retrieval, and management
 */

export class NotificationService {
  /**
   * Create a new notification
   */
  static async createNotification(data: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    actionUrl?: string;
    metadata?: Record<string, unknown>;
  }): Promise<Notification> {
    return prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        actionUrl: data.actionUrl || null,
        metadata: data.metadata || null,
        isRead: false,
      },
    });
  }

  /**
   * List notifications for a user with filtering and pagination
   */
  static async listNotifications(
    userId: string,
    filters?: {
      page?: number;
      limit?: number;
      type?: NotificationType;
      isRead?: boolean;
    }
  ): Promise<{
    items: Notification[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
    };
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const whereClause: Record<string, unknown> = { userId };
    if (filters?.type) whereClause.type = filters.type;
    if (filters?.isRead !== undefined) whereClause.isRead = filters.isRead;

    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
      }),
      prisma.notification.count({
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
   * Mark a single notification as read
   */
  static async markAsRead(notificationId: string): Promise<Notification> {
    return prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: string): Promise<{
    success: boolean;
    count: number;
  }> {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        updatedAt: new Date(),
      },
    });

    return {
      success: true,
      count: result.count,
    };
  }

  /**
   * Get count of unread notifications for a user
   */
  static async getUnreadCount(userId: string): Promise<number> {
    return prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(notificationId: string): Promise<Notification> {
    return prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  /**
   * Delete multiple notifications
   */
  static async deleteNotifications(notificationIds: string[]): Promise<{
    success: boolean;
    count: number;
  }> {
    const result = await prisma.notification.deleteMany({
      where: {
        id: {
          in: notificationIds,
        },
      },
    });

    return {
      success: true,
      count: result.count,
    };
  }

  /**
   * Cleanup old notifications (e.g., older than 90 days)
   */
  static async cleanupOldNotifications(daysOld: number = 90): Promise<{
    success: boolean;
    count: number;
  }> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.notification.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return {
      success: true,
      count: result.count,
    };
  }
}
