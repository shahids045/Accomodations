/**
 * Admin Router
 *
 * tRPC router for system administration endpoints including:
 * - Configuration management
 * - Feature flag management
 * - System health monitoring
 * - Backup operations
 * - Role-based access control
 * - User and session management
 */

import { router, adminProcedure, publicProcedure } from '@/server/trpc';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { adminService } from '@/server/services/admin.service';
import { rbacService } from '@/server/services/rbac.service';

/**
 * Validation schemas
 */
const configSchema = z.object({
  key: z.string().min(1),
  value: z.record(z.any()),
  category: z.string().min(1),
  description: z.string().optional(),
  isSecret: z.boolean().optional(),
});

const featureFlagSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  isEnabled: z.boolean().optional(),
  rolloutPercentage: z.number().min(0).max(100).optional(),
  conditions: z.record(z.any()).optional(),
});

const roleSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  permissions: z.array(z.string()),
});

const idSchema = z.string().cuid2();

/**
 * Admin Router
 */
export const adminRouter = router({
  // ============================================================================
  // Configuration Management
  // ============================================================================

  config: router({
    /**
     * Create or update configuration
     */
    set: adminProcedure
      .input(configSchema)
      .mutation(async ({ input, ctx }) => {
        return await adminService.setConfig({
          ...input,
          updatedBy: ctx.user.id,
        });
      }),

    /**
     * Get configuration by key
     */
    get: adminProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await adminService.getConfig(input.key);
      }),

    /**
     * List all configurations
     */
    list: adminProcedure.query(async () => {
      return await adminService.listConfigs();
    }),

    /**
     * Get configurations by category
     */
    getByCategory: adminProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return await adminService.getConfigsByCategory(input.category);
      }),

    /**
     * Delete configuration
     */
    delete: adminProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ input }) => {
        return await adminService.deleteConfig(input.key);
      }),
  }),

  // ============================================================================
  // Feature Flag Management
  // ============================================================================

  feature: router({
    /**
     * Create feature flag
     */
    create: adminProcedure
      .input(featureFlagSchema)
      .mutation(async ({ input }) => {
        return await adminService.createFeatureFlag(input);
      }),

    /**
     * Update feature flag
     */
    update: adminProcedure
      .input(
        z.object({
          id: idSchema,
          isEnabled: z.boolean().optional(),
          rolloutPercentage: z.number().min(0).max(100).optional(),
          conditions: z.record(z.any()).optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await adminService.updateFeatureFlag(input);
      }),

    /**
     * List feature flags
     */
    list: adminProcedure.query(async () => {
      return await adminService.listFeatureFlags();
    }),

    /**
     * Toggle feature flag
     */
    toggle: adminProcedure
      .input(z.object({ id: idSchema }))
      .mutation(async ({ input }) => {
        return await adminService.toggleFeatureFlag(input.id);
      }),

    /**
     * Check if feature is enabled (client-side)
     */
    checkFlag: publicProcedure
      .input(z.object({ key: z.string(), userId: z.string().optional() }))
      .query(async ({ input }) => {
        return await adminService.checkFeatureFlag(input.key, input.userId);
      }),
  }),

  // ============================================================================
  // System Health
  // ============================================================================

  health: router({
    /**
     * Get system health check
     */
    check: publicProcedure.query(async () => {
      return await adminService.getSystemHealth();
    }),

    /**
     * Get system metrics
     */
    getMetrics: publicProcedure.query(async () => {
      const health = await adminService.getSystemHealth();
      const stats = await adminService.getSystemStats();
      return { health, stats };
    }),
  }),

  // ============================================================================
  // Role Management
  // ============================================================================

  role: router({
    /**
     * Create role
     */
    create: adminProcedure
      .input(roleSchema)
      .mutation(async ({ input }) => {
        return await rbacService.createRole(input);
      }),

    /**
     * Update role
     */
    update: adminProcedure
      .input(
        roleSchema.extend({
          id: idSchema,
          name: z.string().min(1).optional(),
          description: z.string().optional(),
          permissions: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await rbacService.updateRole({
          id: input.id,
          name: input.name,
          description: input.description,
          permissions: input.permissions,
        });
      }),

    /**
     * List roles
     */
    list: adminProcedure.query(async () => {
      return await rbacService.listRoles();
    }),

    /**
     * Get role by ID
     */
    getById: adminProcedure
      .input(z.object({ id: idSchema }))
      .query(async ({ input }) => {
        return await rbacService.getRoleById(input.id);
      }),

    /**
     * Delete role
     */
    delete: adminProcedure
      .input(z.object({ id: idSchema }))
      .mutation(async ({ input }) => {
        return await rbacService.deleteRole(input.id);
      }),

    /**
     * Assign role to user
     */
    assignToUser: adminProcedure
      .input(
        z.object({
          userId: idSchema,
          roleId: idSchema,
          scope: z.enum(['GLOBAL', 'PROPERTY', 'DEPARTMENT']).optional(),
          scopeId: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await rbacService.assignRoleToUser({
          ...input,
          grantedBy: ctx.user.id,
        });
      }),

    /**
     * Revoke role from user
     */
    revokeFromUser: adminProcedure
      .input(
        z.object({
          userId: idSchema,
          roleId: idSchema,
        })
      )
      .mutation(async ({ input }) => {
        return await rbacService.revokeRoleFromUser(input.userId, input.roleId);
      }),

    /**
     * Get user roles
     */
    getUserRoles: adminProcedure
      .input(z.object({ userId: idSchema }))
      .query(async ({ input }) => {
        return await rbacService.getUserRoles(input.userId);
      }),

    /**
     * Check permission
     */
    checkPermission: adminProcedure
      .input(
        z.object({
          userId: idSchema,
          module: z.string(),
          action: z.string(),
          scopeId: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        return await rbacService.hasPermission({
          userId: input.userId,
          module: input.module as any,
          action: input.action as any,
          scopeId: input.scopeId,
        });
      }),
  }),

  // ============================================================================
  // User Management
  // ============================================================================

  user: router({
    /**
     * List all users
     */
    list: adminProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().positive().max(100).default(20),
          search: z.string().optional(),
          role: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const skip = (input.page - 1) * input.limit;
        const where = input.search
          ? {
              OR: [
                { name: { contains: input.search, mode: 'insensitive' as const } },
                { email: { contains: input.search, mode: 'insensitive' as const } },
              ],
            }
          : undefined;

        const [users, total] = await Promise.all([
          prisma.user.findMany({
            where,
            skip,
            take: input.limit,
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
              userRoles: {
                select: { role: { select: { name: true } } },
              },
            },
            orderBy: { createdAt: 'desc' },
          }),
          prisma.user.count({ where }),
        ]);

        return {
          users,
          total,
          page: input.page,
          limit: input.limit,
        };
      }),

    /**
     * Get user by ID
     */
    getById: adminProcedure
      .input(z.object({ id: idSchema }))
      .query(async ({ input }) => {
        const user = await prisma.user.findUnique({
          where: { id: input.id },
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
            sessions: { select: { id: true, createdAt: true, expires: true } },
            userRoles: {
              select: { role: { select: { id: true, name: true } } },
            },
          },
        });

        if (!user) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'User not found',
          });
        }

        return user;
      }),

    /**
     * Deactivate user (soft delete)
     */
    deactivate: adminProcedure
      .input(z.object({ id: idSchema }))
      .mutation(async ({ input }) => {
        // In a real system, you might set an isActive flag
        // For now, we'll just revoke all sessions
        await prisma.session.deleteMany({
          where: { userId: input.id },
        });

        return { success: true };
      }),

    /**
     * Get user active sessions
     */
    getActiveSessions: adminProcedure
      .input(z.object({ userId: idSchema }))
      .query(async ({ input }) => {
        return await prisma.session.findMany({
          where: {
            userId: input.userId,
            expires: { gt: new Date() },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),

    /**
     * Revoke user session
     */
    revokeSession: adminProcedure
      .input(z.object({ sessionId: z.string() }))
      .mutation(async ({ input }) => {
        return await rbacService.revokeSession(input.sessionId);
      }),
  }),

  // ============================================================================
  // Backup Management
  // ============================================================================

  backup: router({
    /**
     * Get backup status
     */
    getStatus: adminProcedure.query(async () => {
      return await adminService.getBackupStatus();
    }),

    /**
     * Trigger backup
     */
    trigger: adminProcedure.mutation(async () => {
      return await adminService.triggerBackup();
    }),
  }),
});
