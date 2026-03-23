import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import { AccessService } from '@/server/services/access.service';
import { IncidentService } from '@/server/services/incident.service';
import { TRPCError } from '@trpc/server';

/**
 * Security Router
 * Handles access control and incident management
 */

export const securityRouter = router({
  // ==================== ACCESS MANAGEMENT ====================

  /**
   * Log an access event
   */
  access: router({
    log: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2(),
          accessPoint: z.string(),
          accessType: z.enum(['ENTRY', 'EXIT']),
          method: z.enum(['CARD', 'BIOMETRIC', 'PIN', 'MANUAL']),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const log = await AccessService.logAccessEvent({
          userId: ctx.user.id,
          propertyId: input.propertyId,
          accessPoint: input.accessPoint,
          accessType: input.accessType,
          method: input.method,
        });

        return {
          success: true,
          log,
        };
      }),

    /**
     * Get access history
     */
    getHistory: protectedProcedure
      .input(
        z.object({
          userId: z.string().cuid2().optional(),
          propertyId: z.string().cuid2().optional(),
          dateFrom: z.date().optional(),
          dateTo: z.date().optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(10).max(100).default(50),
        })
      )
      .query(async ({ input }) => {
        return AccessService.getAccessHistory(input);
      }),

    /**
     * Get access permissions for a user
     */
    getPermissions: protectedProcedure
      .input(
        z.object({
          userId: z.string().cuid2().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const userId = input.userId || ctx.user.id;

        return AccessService.getUserPermissions(userId);
      }),

    /**
     * Grant access permission
     */
    grantPermission: protectedProcedure
      .input(
        z.object({
          userId: z.string().cuid2(),
          propertyId: z.string().cuid2(),
          accessLevel: z.enum(['GUEST', 'STAFF', 'MANAGER', 'ADMIN', 'MAINTENANCE']),
          validFrom: z.date(),
          validTo: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify grantor has permission to grant
        if (ctx.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only admins can grant permissions',
          });
        }

        const permission = await AccessService.grantPermission({
          userId: input.userId,
          propertyId: input.propertyId,
          accessLevel: input.accessLevel,
          validFrom: input.validFrom,
          validTo: input.validTo,
          grantedBy: ctx.user.id,
        });

        return {
          success: true,
          permission,
        };
      }),

    /**
     * Revoke access permission
     */
    revokePermission: protectedProcedure
      .input(
        z.object({
          userId: z.string().cuid2(),
          propertyId: z.string().cuid2(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify revoker has permission
        if (ctx.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only admins can revoke permissions',
          });
        }

        const permission = await AccessService.revokePermission(
          input.userId,
          input.propertyId
        );

        return {
          success: true,
          permission,
        };
      }),

    /**
     * Check authorization for a user at a property
     */
    checkAuthorization: protectedProcedure
      .input(
        z.object({
          userId: z.string().cuid2(),
          propertyId: z.string().cuid2(),
        })
      )
      .query(async ({ input }) => {
        const permission = await AccessService.checkAuthorization(
          input.userId,
          input.propertyId
        );

        return {
          authorized: permission !== null,
          permission,
        };
      }),

    /**
     * Get access analytics
     */
    analytics: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2().optional(),
        })
      )
      .query(async ({ input }) => {
        return AccessService.getAccessAnalytics(input.propertyId);
      }),
  }),

  // ==================== INCIDENT MANAGEMENT ====================

  incident: router({
    /**
     * Report a security incident
     */
    create: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2(),
          type: z.enum(['THEFT', 'DAMAGE', 'UNAUTHORIZED_ACCESS', 'SAFETY_HAZARD', 'DISTURBANCE', 'OTHER']),
          severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
          description: z.string().min(10),
          location: z.string().optional(),
          witnesses: z.array(
            z.object({
              name: z.string(),
              contact: z.string().optional(),
            })
          ).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const incident = await IncidentService.reportIncident({
          propertyId: input.propertyId,
          reportedById: ctx.user.id,
          type: input.type,
          severity: input.severity,
          description: input.description,
          location: input.location,
          witnesses: input.witnesses,
        });

        return {
          success: true,
          incident,
        };
      }),

    /**
     * Get incident by ID
     */
    getById: protectedProcedure
      .input(
        z.object({
          incidentId: z.string().cuid2(),
        })
      )
      .query(async ({ input }) => {
        const incident = await IncidentService.getIncidentById(input.incidentId);

        if (!incident) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Incident not found',
          });
        }

        return incident;
      }),

    /**
     * List incidents with filtering
     */
    list: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2().optional(),
          type: z.enum(['THEFT', 'DAMAGE', 'UNAUTHORIZED_ACCESS', 'SAFETY_HAZARD', 'DISTURBANCE', 'OTHER']).optional(),
          severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
          status: z.string().optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(10).max(100).default(20),
        })
      )
      .query(async ({ input }) => {
        return IncidentService.listIncidents(input);
      }),

    /**
     * Update incident status
     */
    updateStatus: protectedProcedure
      .input(
        z.object({
          incidentId: z.string().cuid2(),
          status: z.enum(['OPEN', 'INVESTIGATING', 'RESOLVED']),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify requester has permission
        if (ctx.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only admins can update incident status',
          });
        }

        const incident = await IncidentService.updateIncidentStatus(
          input.incidentId,
          input.status
        );

        return {
          success: true,
          incident,
        };
      }),

    /**
     * Update incident actions taken
     */
    updateActions: protectedProcedure
      .input(
        z.object({
          incidentId: z.string().cuid2(),
          actionsTaken: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify requester has permission
        if (ctx.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only admins can update incident actions',
          });
        }

        const incident = await IncidentService.updateIncidentActions(
          input.incidentId,
          input.actionsTaken
        );

        return {
          success: true,
          incident,
        };
      }),

    /**
     * Get incident statistics
     */
    stats: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2().optional(),
        })
      )
      .query(async ({ input }) => {
        return IncidentService.getIncidentStats(input.propertyId);
      }),
  }),
});
