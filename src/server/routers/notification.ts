import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import { NotificationService } from '@/server/services/notification.service';
import { notificationListSchema, notificationCreateSchema } from '@/lib/validations';
import { TRPCError } from '@trpc/server';

/**
 * Notification Router
 * Handles all notification-related tRPC procedures
 */

export const notificationRouter = router({
  /**
   * List user's notifications with filtering and pagination
   */
  list: protectedProcedure
    .input(notificationListSchema)
    .query(async ({ ctx, input }) => {
      const result = await NotificationService.listNotifications(ctx.user.id, {
        page: input.page,
        limit: input.limit,
        type: input.type,
        isRead: input.isRead,
      });

      return result;
    }),

  /**
   * Mark a single notification as read
   */
  markAsRead: protectedProcedure
    .input(
      z.object({
        notificationId: z.string().cuid2(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const notification = await NotificationService.markAsRead(input.notificationId);

      // Verify ownership
      if (notification.userId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to modify this notification',
        });
      }

      return {
        success: true,
        notification,
      };
    }),

  /**
   * Mark all notifications as read for current user
   */
  markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
    const result = await NotificationService.markAllAsRead(ctx.user.id);

    return result;
  }),

  /**
   * Get unread notification count for current user
   */
  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    const count = await NotificationService.getUnreadCount(ctx.user.id);

    return {
      unreadCount: count,
    };
  }),

  /**
   * Delete a notification
   */
  delete: protectedProcedure
    .input(
      z.object({
        notificationId: z.string().cuid2(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify ownership by fetching first
      const { prisma } = ctx;
      const notification = await prisma.notification.findUnique({
        where: { id: input.notificationId },
      });

      if (!notification) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Notification not found',
        });
      }

      if (notification.userId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to delete this notification',
        });
      }

      const deleted = await NotificationService.deleteNotification(input.notificationId);

      return {
        success: true,
        notification: deleted,
      };
    }),

  /**
   * Create a notification (admin/system only)
   */
  create: protectedProcedure
    .input(
      z.object({
        userId: z.string().cuid2(),
        ...notificationCreateSchema.shape,
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only admin can create notifications for others
      if (ctx.user.id !== input.userId && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to create notifications',
        });
      }

      const notification = await NotificationService.createNotification({
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        actionUrl: input.actionUrl,
        metadata: input.metadata,
      });

      return {
        success: true,
        notification,
      };
    }),
});
