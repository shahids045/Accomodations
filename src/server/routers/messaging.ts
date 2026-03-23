import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import { MessagingService } from '@/server/services/messaging.service';
import { TRPCError } from '@trpc/server';

/**
 * Messaging Router
 * Handles direct messages, broadcasts, channels, and templates
 */

export const messagingRouter = router({
  // ==================== MESSAGES ====================

  message: router({
    /**
     * Send a direct message
     */
    send: protectedProcedure
      .input(
        z.object({
          recipientId: z.string().cuid2(),
          subject: z.string().optional(),
          body: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const message = await MessagingService.sendDirectMessage({
          senderId: ctx.user.id,
          recipientId: input.recipientId,
          subject: input.subject,
          body: input.body,
        });

        return {
          success: true,
          message,
        };
      }),

    /**
     * Send a broadcast to a channel
     */
    sendBroadcast: protectedProcedure
      .input(
        z.object({
          channelId: z.string().cuid2(),
          subject: z.string().optional(),
          body: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const message = await MessagingService.sendBroadcast({
          senderId: ctx.user.id,
          channelId: input.channelId,
          subject: input.subject,
          body: input.body,
        });

        return {
          success: true,
          message,
        };
      }),

    /**
     * Get user's inbox
     */
    getInbox: protectedProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(10).max(50).default(20),
          isRead: z.boolean().optional(),
          type: z.enum(['DIRECT', 'BROADCAST', 'SYSTEM']).optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        return MessagingService.getInbox(ctx.user.id, input);
      }),

    /**
     * Get conversation thread
     */
    getThread: protectedProcedure
      .input(
        z.object({
          messageId: z.string().cuid2(),
        })
      )
      .query(async ({ input }) => {
        return MessagingService.getThread(input.messageId);
      }),

    /**
     * Reply to a message
     */
    reply: protectedProcedure
      .input(
        z.object({
          parentMessageId: z.string().cuid2(),
          body: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const message = await MessagingService.replyToMessage({
          senderId: ctx.user.id,
          parentMessageId: input.parentMessageId,
          body: input.body,
        });

        return {
          success: true,
          message,
        };
      }),

    /**
     * Mark message as read
     */
    markRead: protectedProcedure
      .input(
        z.object({
          messageId: z.string().cuid2(),
        })
      )
      .mutation(async ({ input }) => {
        const message = await MessagingService.markAsRead(input.messageId);

        return {
          success: true,
          message,
        };
      }),
  }),

  // ==================== CHANNELS ====================

  channel: router({
    /**
     * Create a new channel
     */
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(2),
          type: z.enum(['PROPERTY', 'DEPARTMENT', 'GENERAL']),
          members: z.array(z.string().cuid2()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify requester has permission
        if (ctx.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only admins can create channels',
          });
        }

        const channel = await MessagingService.createChannel({
          name: input.name,
          type: input.type,
          members: input.members,
        });

        return {
          success: true,
          channel,
        };
      }),

    /**
     * Get channel by ID
     */
    getById: protectedProcedure
      .input(
        z.object({
          channelId: z.string().cuid2(),
        })
      )
      .query(async ({ input }) => {
        const channel = await MessagingService.getChannelById(input.channelId);

        if (!channel) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Channel not found',
          });
        }

        return channel;
      }),

    /**
     * List channels
     */
    list: protectedProcedure
      .input(
        z.object({
          type: z.enum(['PROPERTY', 'DEPARTMENT', 'GENERAL']).optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(10).max(50).default(20),
        })
      )
      .query(async ({ input }) => {
        return MessagingService.listChannels(input);
      }),

    /**
     * Join a channel
     */
    join: protectedProcedure
      .input(
        z.object({
          channelId: z.string().cuid2(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const channel = await MessagingService.joinChannel(
          input.channelId,
          ctx.user.id
        );

        return {
          success: true,
          channel,
        };
      }),

    /**
     * Leave a channel
     */
    leave: protectedProcedure
      .input(
        z.object({
          channelId: z.string().cuid2(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const channel = await MessagingService.leaveChannel(
          input.channelId,
          ctx.user.id
        );

        return {
          success: true,
          channel,
        };
      }),
  }),

  // ==================== TEMPLATES ====================

  template: router({
    /**
     * Create a template
     */
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(2),
          type: z.enum(['EMAIL', 'SMS', 'PUSH', 'IN_APP']),
          subject: z.string().optional(),
          body: z.string().min(1),
          variables: z.record(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify requester has permission
        if (ctx.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only admins can create templates',
          });
        }

        const template = await MessagingService.createTemplate({
          name: input.name,
          type: input.type,
          subject: input.subject,
          body: input.body,
          variables: input.variables,
          createdBy: ctx.user.id,
        });

        return {
          success: true,
          template,
        };
      }),

    /**
     * Update a template
     */
    update: protectedProcedure
      .input(
        z.object({
          templateId: z.string().cuid2(),
          name: z.string().min(2).optional(),
          subject: z.string().optional(),
          body: z.string().min(1).optional(),
          variables: z.record(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify requester has permission
        if (ctx.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only admins can update templates',
          });
        }

        const template = await MessagingService.updateTemplate(input.templateId, {
          name: input.name,
          subject: input.subject,
          body: input.body,
          variables: input.variables,
        });

        return {
          success: true,
          template,
        };
      }),

    /**
     * List templates
     */
    list: protectedProcedure
      .input(
        z.object({
          type: z.enum(['EMAIL', 'SMS', 'PUSH', 'IN_APP']).optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(10).max(50).default(20),
        })
      )
      .query(async ({ input }) => {
        return MessagingService.listTemplates(input);
      }),

    /**
     * Render template with variables
     */
    render: protectedProcedure
      .input(
        z.object({
          templateId: z.string().cuid2(),
          variables: z.record(z.string()).optional(),
        })
      )
      .query(async ({ input }) => {
        return MessagingService.renderTemplate(input.templateId, input.variables);
      }),
  }),
});
