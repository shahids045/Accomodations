/**
 * Integration tRPC Router
 *
 * Comprehensive integration management endpoints including:
 * - Integration configuration CRUD
 * - Sync execution and scheduling
 * - Connection testing
 * - Health monitoring
 * - Webhook management and delivery
 * - Log retrieval and analytics
 */

import { router, protectedProcedure } from '@/server/trpc';
import { z } from 'zod';
import { integrationService } from '@/server/services/integration.service';
import { webhookService } from '@/server/services/webhook.service';
import { TRPCError } from '@trpc/server';

/**
 * Integration configuration schema
 */
const integrationCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['HCM', 'PAYROLL', 'CMMS', 'SSO', 'CALENDAR', 'CHAT']),
  provider: z.string().min(1, 'Provider is required'),
  endpoint: z.string().url('Invalid endpoint URL').optional(),
  credentials: z.record(z.unknown()).optional(),
  syncFrequency: z.string().optional(), // Cron format
});

const integrationUpdateSchema = z.object({
  id: z.string().cuid('Invalid integration ID'),
  name: z.string().optional(),
  endpoint: z.string().url('Invalid endpoint URL').optional(),
  credentials: z.record(z.unknown()).optional(),
  syncFrequency: z.string().optional(),
  isActive: z.boolean().optional(),
});

const integrationIdSchema = z.object({
  id: z.string().cuid('Invalid integration ID'),
});

const integrationListSchema = z.object({
  type: z.string().optional(),
  isActive: z.boolean().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

const integrationSyncSchema = z.object({
  id: z.string().cuid('Invalid integration ID'),
  direction: z.enum(['INBOUND', 'OUTBOUND']).default('INBOUND'),
});

const integrationLogsSchema = z.object({
  id: z.string().cuid('Invalid integration ID'),
  status: z.string().optional(),
  direction: z.enum(['INBOUND', 'OUTBOUND']).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

/**
 * Webhook schema
 */
const webhookCreateSchema = z.object({
  url: z.string().url('Invalid webhook URL'),
  events: z.array(z.string()).min(1, 'At least one event is required'),
});

const webhookUpdateSchema = z.object({
  id: z.string().cuid('Invalid webhook ID'),
  url: z.string().url('Invalid webhook URL').optional(),
  events: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

const webhookIdSchema = z.object({
  id: z.string().cuid('Invalid webhook ID'),
});

const webhookListSchema = z.object({
  isActive: z.boolean().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

const webhookDeliveriesSchema = z.object({
  id: z.string().cuid('Invalid webhook ID'),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

/**
 * Integration Router
 */
export const integrationRouter = router({
  // ============================================================================
  // Integration Configuration Endpoints
  // ============================================================================

  'config.create': protectedProcedure
    .input(integrationCreateSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const integration = await integrationService.createIntegration({
          ...input,
          createdBy: ctx.session.user.id,
        });

        return {
          success: true,
          data: integration,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to create integration',
        });
      }
    }),

  'config.update': protectedProcedure
    .input(integrationUpdateSchema)
    .mutation(async ({ input }) => {
      try {
        const integration = await integrationService.updateIntegration(
          input.id,
          input
        );

        return {
          success: true,
          data: integration,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to update integration',
        });
      }
    }),

  'config.getById': protectedProcedure
    .input(integrationIdSchema)
    .query(async ({ input }) => {
      try {
        const integration = await integrationService.getIntegration(input.id);

        if (!integration) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Integration not found',
          });
        }

        return integration;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch integration',
        });
      }
    }),

  'config.list': protectedProcedure
    .input(integrationListSchema)
    .query(async ({ input }) => {
      try {
        const { integrations, total } = await integrationService.listIntegrations({
          type: input.type,
          isActive: input.isActive,
          skip: (input.page - 1) * input.limit,
          take: input.limit,
        });

        return {
          integrations,
          meta: {
            total,
            page: input.page,
            limit: input.limit,
            totalPages: Math.ceil(total / input.limit),
            hasMore: input.page < Math.ceil(total / input.limit),
          },
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to list integrations',
        });
      }
    }),

  'config.delete': protectedProcedure
    .input(integrationIdSchema)
    .mutation(async ({ input }) => {
      try {
        await integrationService.deleteIntegration(input.id);

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to delete integration',
        });
      }
    }),

  'config.test': protectedProcedure
    .input(integrationIdSchema)
    .mutation(async ({ input }) => {
      try {
        const integration = await integrationService.getIntegration(input.id);

        if (!integration) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Integration not found',
          });
        }

        const result = await integrationService.testConnection(integration);

        return result;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Connection test failed',
        });
      }
    }),

  'config.sync': protectedProcedure
    .input(integrationSyncSchema)
    .mutation(async ({ input }) => {
      try {
        const result = await integrationService.executeSync(
          input.id,
          input.direction
        );

        return {
          success: result.success,
          data: result,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Sync failed',
        });
      }
    }),

  'config.getHealth': protectedProcedure
    .input(integrationIdSchema)
    .query(async ({ input }) => {
      try {
        const health = await integrationService.getHealthStatus(input.id);

        if (!health) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Integration not found',
          });
        }

        return health;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch health status',
        });
      }
    }),

  'config.getLogs': protectedProcedure
    .input(integrationLogsSchema)
    .query(async ({ input }) => {
      try {
        const { logs, total } = await integrationService.getLogs(
          input.id,
          {
            status: input.status,
            direction: input.direction,
            skip: (input.page - 1) * input.limit,
            take: input.limit,
          }
        );

        return {
          logs,
          meta: {
            total,
            page: input.page,
            limit: input.limit,
            totalPages: Math.ceil(total / input.limit),
            hasMore: input.page < Math.ceil(total / input.limit),
          },
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch logs',
        });
      }
    }),

  // ============================================================================
  // Webhook Endpoints
  // ============================================================================

  'webhook.create': protectedProcedure
    .input(webhookCreateSchema)
    .mutation(async ({ input }) => {
      try {
        const webhook = await webhookService.createWebhook(input);

        return {
          success: true,
          data: webhook,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to create webhook',
        });
      }
    }),

  'webhook.update': protectedProcedure
    .input(webhookUpdateSchema)
    .mutation(async ({ input }) => {
      try {
        const webhook = await webhookService.updateWebhook(
          input.id,
          input
        );

        return {
          success: true,
          data: webhook,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to update webhook',
        });
      }
    }),

  'webhook.getById': protectedProcedure
    .input(webhookIdSchema)
    .query(async ({ input }) => {
      try {
        const webhook = await webhookService.getWebhook(input.id);

        if (!webhook) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Webhook not found',
          });
        }

        return webhook;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch webhook',
        });
      }
    }),

  'webhook.list': protectedProcedure
    .input(webhookListSchema)
    .query(async ({ input }) => {
      try {
        const { webhooks, total } = await webhookService.listWebhooks({
          isActive: input.isActive,
          skip: (input.page - 1) * input.limit,
          take: input.limit,
        });

        return {
          webhooks,
          meta: {
            total,
            page: input.page,
            limit: input.limit,
            totalPages: Math.ceil(total / input.limit),
            hasMore: input.page < Math.ceil(total / input.limit),
          },
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to list webhooks',
        });
      }
    }),

  'webhook.delete': protectedProcedure
    .input(webhookIdSchema)
    .mutation(async ({ input }) => {
      try {
        await webhookService.deleteWebhook(input.id);

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to delete webhook',
        });
      }
    }),

  'webhook.test': protectedProcedure
    .input(webhookIdSchema)
    .mutation(async ({ input }) => {
      try {
        const result = await webhookService.testWebhook(input.id);

        return result;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Webhook test failed',
        });
      }
    }),

  'webhook.rotateSecret': protectedProcedure
    .input(webhookIdSchema)
    .mutation(async ({ input }) => {
      try {
        const newSecret = await webhookService.rotateSecret(input.id);

        return {
          success: true,
          secret: newSecret,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to rotate secret',
        });
      }
    }),

  'webhook.getDeliveries': protectedProcedure
    .input(webhookDeliveriesSchema)
    .query(async ({ input }) => {
      try {
        const { deliveries, total } = await webhookService.getDeliveries(
          input.id,
          {
            skip: (input.page - 1) * input.limit,
            take: input.limit,
          }
        );

        return {
          deliveries,
          meta: {
            total,
            page: input.page,
            limit: input.limit,
            totalPages: Math.ceil(total / input.limit),
            hasMore: input.page < Math.ceil(total / input.limit),
          },
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch deliveries',
        });
      }
    }),

  // ============================================================================
  // Log Endpoints
  // ============================================================================

  'log.list': protectedProcedure
    .input(z.object({
      configId: z.string().cuid().optional(),
      status: z.string().optional(),
      direction: z.enum(['INBOUND', 'OUTBOUND']).optional(),
      page: z.number().int().positive().default(1),
      limit: z.number().int().positive().max(100).default(20),
    }))
    .query(async ({ input }) => {
      try {
        if (!input.configId) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'configId is required',
          });
        }

        const { logs, total } = await integrationService.getLogs(
          input.configId,
          {
            status: input.status,
            direction: input.direction,
            skip: (input.page - 1) * input.limit,
            take: input.limit,
          }
        );

        return {
          logs,
          meta: {
            total,
            page: input.page,
            limit: input.limit,
            totalPages: Math.ceil(total / input.limit),
          },
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch logs',
        });
      }
    }),
});
