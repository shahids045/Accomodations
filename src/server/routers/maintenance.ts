/**
 * Maintenance Router
 *
 * tRPC router for maintenance management endpoints including:
 * - Work order CRUD operations
 * - Maintenance schedule management
 * - Asset inventory management
 * - Statistics and analytics
 */

import { router, publicProcedure, staffProcedure, adminProcedure } from '@/server/trpc';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { WorkOrderStatus, WorkOrderPriority, WorkOrderCategory, MaintenanceFrequency } from '@prisma/client';
import {
  workOrderService,
  type CreateWorkOrderInput,
  type UpdateWorkOrderInput,
  type UpdateStatusInput,
  type AssignmentInput,
  type WorkOrderFilter,
} from '@/server/services/workorder.service';
import {
  maintenanceScheduleService,
  type CreateMaintenanceScheduleInput,
  type UpdateMaintenanceScheduleInput,
  type MaintenanceScheduleFilter,
} from '@/server/services/maintenance-schedule.service';
import {
  assetService,
  type CreateAssetInput,
  type UpdateAssetInput,
  type AssetFilter,
  AssetCondition,
} from '@/server/services/asset.service';

// ============================================================================
// Validation Schemas
// ============================================================================

const workOrderCreateSchema = z.object({
  propertyId: z.string().cuid(),
  roomId: z.string().cuid().optional(),
  title: z.string().min(1).max(255),
  description: z.string().min(1),
  category: z.nativeEnum(WorkOrderCategory),
  priority: z.nativeEnum(WorkOrderPriority).optional(),
  estimatedCost: z.number().positive().optional(),
});

const workOrderUpdateSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().min(1).optional(),
  priority: z.nativeEnum(WorkOrderPriority).optional(),
  estimatedCost: z.number().positive().optional(),
  actualCost: z.number().positive().optional(),
  scheduledDate: z.date().optional(),
});

const workOrderStatusUpdateSchema = z.object({
  status: z.nativeEnum(WorkOrderStatus),
  completedDate: z.date().optional(),
});

const workOrderAssignmentSchema = z.object({
  assignedToId: z.string().cuid(),
});

const workOrderFilterSchema = z.object({
  status: z.nativeEnum(WorkOrderStatus).optional(),
  priority: z.nativeEnum(WorkOrderPriority).optional(),
  category: z.nativeEnum(WorkOrderCategory).optional(),
  propertyId: z.string().cuid().optional(),
  assignedToId: z.string().cuid().optional(),
  reportedById: z.string().cuid().optional(),
  createdAfter: z.date().optional(),
  createdBefore: z.date().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

const maintenanceScheduleCreateSchema = z.object({
  propertyId: z.string().cuid(),
  roomId: z.string().cuid().optional(),
  taskName: z.string().min(1).max(255),
  frequency: z.nativeEnum(MaintenanceFrequency),
  assignedTeam: z.string().optional(),
});

const maintenanceScheduleUpdateSchema = z.object({
  taskName: z.string().min(1).max(255).optional(),
  frequency: z.nativeEnum(MaintenanceFrequency).optional(),
  assignedTeam: z.string().optional(),
  nextDue: z.date().optional(),
  isActive: z.boolean().optional(),
});

const assetCreateSchema = z.object({
  propertyId: z.string().cuid(),
  roomId: z.string().cuid().optional(),
  name: z.string().min(1).max(255),
  category: z.string().min(1).max(100),
  serialNumber: z.string().optional(),
  purchaseDate: z.date().optional(),
  warrantyExpiry: z.date().optional(),
  condition: z.string().optional(),
  value: z.number().positive().optional(),
});

const assetUpdateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  category: z.string().min(1).max(100).optional(),
  serialNumber: z.string().optional(),
  purchaseDate: z.date().optional(),
  warrantyExpiry: z.date().optional(),
  condition: z.string().optional(),
  lastInspection: z.date().optional(),
  value: z.number().positive().optional(),
});

const idSchema = z.object({ id: z.string().cuid() });

// ============================================================================
// Maintenance Router
// ============================================================================

export const maintenanceRouter = router({
  // ============================================================================
  // Work Order Operations
  // ============================================================================

  /**
   * Create a new work order
   */
  workOrder: router({
    create: staffProcedure
      .input(workOrderCreateSchema)
      .mutation(async ({ input, ctx }) => {
        try {
          const createInput: CreateWorkOrderInput = {
            ...input,
            reportedById: ctx.user.id,
          };

          return await workOrderService.createWorkOrder(createInput);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create work order',
            cause: error,
          });
        }
      }),

    /**
     * Get work order by ID
     */
    getById: publicProcedure
      .input(idSchema)
      .query(async ({ input }) => {
        try {
          const workOrder = await workOrderService.getById(input.id);
          if (!workOrder) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Work order not found',
            });
          }
          return workOrder;
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch work order',
            cause: error,
          });
        }
      }),

    /**
     * Update work order
     */
    update: staffProcedure
      .input(idSchema.merge(workOrderUpdateSchema))
      .mutation(async ({ input }) => {
        try {
          const { id, ...updateData } = input;
          return await workOrderService.updateWorkOrder(id, updateData);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update work order',
            cause: error,
          });
        }
      }),

    /**
     * Update work order status
     */
    updateStatus: staffProcedure
      .input(idSchema.merge(workOrderStatusUpdateSchema))
      .mutation(async ({ input }) => {
        try {
          const { id, ...statusData } = input;
          return await workOrderService.updateStatus(id, statusData);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update work order status',
            cause: error,
          });
        }
      }),

    /**
     * Assign work order to staff
     */
    assign: staffProcedure
      .input(idSchema.merge(workOrderAssignmentSchema))
      .mutation(async ({ input }) => {
        try {
          const { id, ...assignmentData } = input;
          return await workOrderService.assignWorkOrder(id, assignmentData);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to assign work order',
            cause: error,
          });
        }
      }),

    /**
     * Reassign work order to different staff
     */
    reassign: staffProcedure
      .input(idSchema.merge(workOrderAssignmentSchema))
      .mutation(async ({ input }) => {
        try {
          const { id, ...assignmentData } = input;
          return await workOrderService.reassignWorkOrder(id, assignmentData);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to reassign work order',
            cause: error,
          });
        }
      }),

    /**
     * Add photo to work order
     */
    addPhoto: staffProcedure
      .input(z.object({ id: z.string().cuid(), photoUrl: z.string().url() }))
      .mutation(async ({ input }) => {
        try {
          return await workOrderService.addPhoto(input.id, input.photoUrl);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to add photo',
            cause: error,
          });
        }
      }),

    /**
     * List work orders with filtering
     */
    list: publicProcedure
      .input(workOrderFilterSchema)
      .query(async ({ input }) => {
        try {
          const filter: WorkOrderFilter = input;
          return await workOrderService.listWorkOrders(filter);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to list work orders',
            cause: error,
          });
        }
      }),

    /**
     * Get work order statistics
     */
    stats: publicProcedure
      .input(z.object({ propertyId: z.string().cuid().optional() }))
      .query(async ({ input }) => {
        try {
          return await workOrderService.getStatistics(input.propertyId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to get statistics',
            cause: error,
          });
        }
      }),

    /**
     * Get overdue work orders
     */
    overdue: publicProcedure
      .input(z.object({ propertyId: z.string().cuid().optional() }))
      .query(async ({ input }) => {
        try {
          return await workOrderService.getOverdueWorkOrders(input.propertyId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch overdue work orders',
            cause: error,
          });
        }
      }),
  }),

  // ============================================================================
  // Maintenance Schedule Operations
  // ============================================================================

  schedule: router({
    /**
     * Create maintenance schedule
     */
    create: staffProcedure
      .input(maintenanceScheduleCreateSchema)
      .mutation(async ({ input }) => {
        try {
          const createInput: CreateMaintenanceScheduleInput = input;
          return await maintenanceScheduleService.createSchedule(createInput);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create maintenance schedule',
            cause: error,
          });
        }
      }),

    /**
     * Get schedule by ID
     */
    getById: publicProcedure
      .input(idSchema)
      .query(async ({ input }) => {
        try {
          const schedule = await maintenanceScheduleService.getById(input.id);
          if (!schedule) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Schedule not found',
            });
          }
          return schedule;
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch schedule',
            cause: error,
          });
        }
      }),

    /**
     * Update maintenance schedule
     */
    update: staffProcedure
      .input(idSchema.merge(maintenanceScheduleUpdateSchema))
      .mutation(async ({ input }) => {
        try {
          const { id, ...updateData } = input;
          return await maintenanceScheduleService.updateSchedule(id, updateData);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update schedule',
            cause: error,
          });
        }
      }),

    /**
     * Mark schedule as completed
     */
    markCompleted: staffProcedure
      .input(idSchema)
      .mutation(async ({ input }) => {
        try {
          return await maintenanceScheduleService.markCompleted(input.id);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to mark schedule as completed',
            cause: error,
          });
        }
      }),

    /**
     * Get overdue schedules
     */
    getOverdue: publicProcedure
      .input(z.object({ propertyId: z.string().cuid().optional() }))
      .query(async ({ input }) => {
        try {
          return await maintenanceScheduleService.getOverdueSchedules(input.propertyId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch overdue schedules',
            cause: error,
          });
        }
      }),

    /**
     * Get upcoming schedules
     */
    getUpcoming: publicProcedure
      .input(z.object({ propertyId: z.string().cuid().optional(), days: z.number().int().positive().default(30) }))
      .query(async ({ input }) => {
        try {
          return await maintenanceScheduleService.getUpcomingSchedules(input.propertyId, input.days);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch upcoming schedules',
            cause: error,
          });
        }
      }),

    /**
     * List maintenance schedules
     */
    list: publicProcedure
      .input(z.object({
        propertyId: z.string().cuid().optional(),
        roomId: z.string().cuid().optional(),
        isActive: z.boolean().default(true),
        frequency: z.nativeEnum(MaintenanceFrequency).optional(),
        overdueOnly: z.boolean().default(false),
        page: z.number().int().positive().default(1),
        limit: z.number().int().positive().max(100).default(20),
      }))
      .query(async ({ input }) => {
        try {
          const filter: MaintenanceScheduleFilter = input;
          return await maintenanceScheduleService.listSchedules(filter);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to list schedules',
            cause: error,
          });
        }
      }),

    /**
     * Get calendar view data
     */
    calendarView: publicProcedure
      .input(z.object({
        propertyId: z.string().cuid(),
        year: z.number().int(),
        month: z.number().int().min(0).max(11),
      }))
      .query(async ({ input }) => {
        try {
          return await maintenanceScheduleService.getCalendarView(input.propertyId, input.year, input.month);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch calendar view',
            cause: error,
          });
        }
      }),

    /**
     * Get statistics
     */
    stats: publicProcedure
      .input(z.object({ propertyId: z.string().cuid() }))
      .query(async ({ input }) => {
        try {
          return await maintenanceScheduleService.getStatistics(input.propertyId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to get statistics',
            cause: error,
          });
        }
      }),
  }),

  // ============================================================================
  // Asset Operations
  // ============================================================================

  asset: router({
    /**
     * Create asset
     */
    create: staffProcedure
      .input(assetCreateSchema)
      .mutation(async ({ input }) => {
        try {
          const createInput: CreateAssetInput = input;
          return await assetService.createAsset(createInput);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create asset',
            cause: error,
          });
        }
      }),

    /**
     * Get asset by ID
     */
    getById: publicProcedure
      .input(idSchema)
      .query(async ({ input }) => {
        try {
          const asset = await assetService.getById(input.id);
          if (!asset) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Asset not found',
            });
          }
          return asset;
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch asset',
            cause: error,
          });
        }
      }),

    /**
     * Update asset
     */
    update: staffProcedure
      .input(idSchema.merge(assetUpdateSchema))
      .mutation(async ({ input }) => {
        try {
          const { id, ...updateData } = input;
          return await assetService.updateAsset(id, updateData);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update asset',
            cause: error,
          });
        }
      }),

    /**
     * Delete asset
     */
    delete: adminProcedure
      .input(idSchema)
      .mutation(async ({ input }) => {
        try {
          return await assetService.deleteAsset(input.id);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to delete asset',
            cause: error,
          });
        }
      }),

    /**
     * List assets with filtering
     */
    list: publicProcedure
      .input(z.object({
        propertyId: z.string().cuid().optional(),
        roomId: z.string().cuid().optional(),
        category: z.string().optional(),
        condition: z.string().optional(),
        warrantyExpiryBefore: z.date().optional(),
        warrantyExpiryAfter: z.date().optional(),
        page: z.number().int().positive().default(1),
        limit: z.number().int().positive().max(100).default(20),
      }))
      .query(async ({ input }) => {
        try {
          const filter: AssetFilter = input;
          return await assetService.listAssets(filter);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to list assets',
            cause: error,
          });
        }
      }),

    /**
     * Get assets with expiring warranties
     */
    expiringWarranties: publicProcedure
      .input(z.object({
        propertyId: z.string().cuid().optional(),
        daysUntilExpiry: z.number().int().positive().default(30),
      }))
      .query(async ({ input }) => {
        try {
          return await assetService.getExpiringWarranties(input.propertyId, input.daysUntilExpiry);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch expiring warranties',
            cause: error,
          });
        }
      }),

    /**
     * Get property asset statistics
     */
    stats: publicProcedure
      .input(z.object({ propertyId: z.string().cuid() }))
      .query(async ({ input }) => {
        try {
          return await assetService.getPropertyAssetStatistics(input.propertyId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to get asset statistics',
            cause: error,
          });
        }
      }),
  }),
});
