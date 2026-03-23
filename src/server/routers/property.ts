/**
 * Property Router
 *
 * tRPC router for property management endpoints including:
 * - Property CRUD operations
 * - Room management
 * - Inspection management
 * - Document management
 * - Property stats and analytics
 */

import { router, publicProcedure, ownerProcedure, adminProcedure, staffProcedure } from '@/server/trpc';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  propertyCreateSchema,
  propertyUpdateSchema,
  propertyFilterSchema,
  propertyFullCreateSchema,
  roomCreateSchema,
  roomUpdateSchema,
  roomFilterSchema,
  inventoryUpdateSchema,
  inspectionCreateSchema,
  inspectionCompleteSchema,
  inspectionFilterSchema,
  propertyDocumentUploadSchema,
  idSchema,
  dateRangeSchema,
} from '@/lib/validations';
import {
  propertyService,
  type CreatePropertyInput,
  type PropertyFilter,
} from '@/server/services/property.service';
import {
  roomService,
  type CreateRoomInput,
  type UpdateRoomInput,
  type RoomFilter,
  type InventoryUpdateInput,
} from '@/server/services/room.service';
import {
  inspectionService,
  type CreateInspectionInput,
  type CompleteInspectionInput,
  type InspectionFilter,
} from '@/server/services/inspection.service';

export const propertyRouter = router({
  // ============================================================================
  // Property Operations
  // ============================================================================

  /**
   * Create a new property
   */
  create: adminProcedure
    .input(propertyFullCreateSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const property = await propertyService.createProperty({
          ...input,
          ownerId: ctx.user.id,
        });
        return property;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create property',
          cause: error,
        });
      }
    }),

  /**
   * Get property by ID
   */
  getById: publicProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      const property = await propertyService.getPropertyById(input);
      if (!property) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Property not found',
        });
      }
      return property;
    }),

  /**
   * List properties with filters
   */
  list: publicProcedure
    .input(propertyFilterSchema)
    .query(async ({ input }) => {
      const filters: PropertyFilter = {
        city: input.city,
        country: input.country,
        propertyType: input.propertyType,
        status: input.status,
        searchTerm: input.searchTerm,
        ownerId: input.ownerId,
        page: input.page,
        limit: input.limit,
        sortBy: input.sortBy,
        sortOrder: input.sortOrder,
      };

      const result = await propertyService.listProperties(filters);
      return result;
    }),

  /**
   * Update property
   */
  update: ownerProcedure
    .input(
      z.object({
        id: idSchema,
        data: propertyUpdateSchema.omit({ id: true }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Verify ownership
      const property = await prisma.property.findUnique({
        where: { id: input.id },
      });

      if (!property) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Property not found',
        });
      }

      if (property.ownerId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to update this property',
        });
      }

      const updated = await propertyService.updateProperty(input.id, input.data);
      return updated;
    }),

  /**
   * Decommission property
   */
  decommission: adminProcedure
    .input(
      z.object({
        id: idSchema,
        reason: z.string().min(10),
      })
    )
    .mutation(async ({ input }) => {
      const property = await prisma.property.findUnique({
        where: { id: input.id },
      });

      if (!property) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Property not found',
        });
      }

      const decommissioned = await propertyService.decommissionProperty(
        input.id,
        input.reason
      );
      return decommissioned;
    }),

  /**
   * Get property stats
   */
  getStats: publicProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      const stats = await propertyService.getPropertyStats(input);
      if (!stats) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Property not found',
        });
      }
      return stats;
    }),

  /**
   * Get property occupancy data
   */
  getOccupancy: publicProcedure
    .input(
      z.object({
        propertyId: idSchema,
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
      })
    )
    .query(async ({ input }) => {
      const occupancy = await propertyService.getPropertyOccupancy(
        input.propertyId,
        input.startDate,
        input.endDate
      );
      return occupancy;
    }),

  // ============================================================================
  // Room Operations
  // ============================================================================

  room: router({
    /**
     * Create room
     */
    create: staffProcedure
      .input(roomCreateSchema)
      .mutation(async ({ input, ctx }) => {
        // Verify access to property
        const property = await prisma.property.findUnique({
          where: { id: input.propertyId },
        });

        if (!property) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Property not found',
          });
        }

        if (
          property.ownerId !== ctx.user.id &&
          property.managerId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to add rooms to this property',
          });
        }

        const room = await roomService.createRoom(input as CreateRoomInput);
        return room;
      }),

    /**
     * Get room by ID
     */
    getById: publicProcedure
      .input(idSchema)
      .query(async ({ input }) => {
        const room = await roomService.getRoomById(input);
        if (!room) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Room not found',
          });
        }
        return room;
      }),

    /**
     * List rooms for property
     */
    list: publicProcedure
      .input(
        z.object({
          propertyId: idSchema,
          filters: roomFilterSchema.omit({ page: true, limit: true }).optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().positive().max(100).default(20),
        })
      )
      .query(async ({ input }) => {
        const filters: RoomFilter = {
          ...input.filters,
          page: input.page,
          limit: input.limit,
        };

        const result = await roomService.listRooms(input.propertyId, filters);
        return result;
      }),

    /**
     * Update room
     */
    update: staffProcedure
      .input(
        z.object({
          id: idSchema,
          data: roomUpdateSchema.omit({ id: true }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const room = await prisma.room.findUnique({
          where: { id: input.id },
          include: { property: true },
        });

        if (!room) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Room not found',
          });
        }

        if (
          room.property.ownerId !== ctx.user.id &&
          room.property.managerId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to update this room',
          });
        }

        const updated = await roomService.updateRoom(
          input.id,
          input.data as UpdateRoomInput
        );
        return updated;
      }),

    /**
     * Toggle room availability
     */
    toggleAvailability: staffProcedure
      .input(
        z.object({
          id: idSchema,
          available: z.boolean(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const room = await prisma.room.findUnique({
          where: { id: input.id },
          include: { property: true },
        });

        if (!room) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Room not found',
          });
        }

        if (
          room.property.ownerId !== ctx.user.id &&
          room.property.managerId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to modify this room',
          });
        }

        const updated = await roomService.toggleAvailability(
          input.id,
          input.available
        );
        return updated;
      }),

    /**
     * Get room availability calendar
     */
    getAvailability: publicProcedure
      .input(
        z.object({
          roomId: idSchema,
          month: z.coerce.date(),
        })
      )
      .query(async ({ input }) => {
        const availability = await roomService.getRoomAvailability(
          input.roomId,
          input.month
        );
        return availability;
      }),

    /**
     * Update room inventory
     */
    updateInventory: staffProcedure
      .input(
        z.object({
          roomId: idSchema,
          data: inventoryUpdateSchema,
        })
      )
      .mutation(async ({ input, ctx }) => {
        const room = await prisma.room.findUnique({
          where: { id: input.roomId },
          include: { property: true },
        });

        if (!room) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Room not found',
          });
        }

        if (
          room.property.ownerId !== ctx.user.id &&
          room.property.managerId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to update inventory',
          });
        }

        const updated = await roomService.updateInventory(
          input.roomId,
          input.data as InventoryUpdateInput
        );
        return updated;
      }),

    /**
     * Get room occupancy report
     */
    getOccupancyReport: publicProcedure
      .input(
        z.object({
          propertyId: idSchema,
          startDate: z.coerce.date(),
          endDate: z.coerce.date(),
        })
      )
      .query(async ({ input }) => {
        const report = await roomService.getOccupancyReport(
          input.propertyId,
          input.startDate,
          input.endDate
        );
        return report;
      }),
  }),

  // ============================================================================
  // Inspection Operations
  // ============================================================================

  inspection: router({
    /**
     * Create inspection
     */
    create: staffProcedure
      .input(inspectionCreateSchema)
      .mutation(async ({ input, ctx }) => {
        // Verify access to property
        const property = await prisma.property.findUnique({
          where: { id: input.propertyId },
        });

        if (!property) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Property not found',
          });
        }

        if (
          property.ownerId !== ctx.user.id &&
          property.managerId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message:
              'You do not have permission to schedule inspections for this property',
          });
        }

        const inspection = await inspectionService.createInspection(
          input as CreateInspectionInput
        );
        return inspection;
      }),

    /**
     * Complete inspection
     */
    complete: staffProcedure
      .input(
        z.object({
          id: idSchema,
          data: inspectionCompleteSchema.omit({ id: true }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const inspection = await prisma.propertyInspection.findUnique({
          where: { id: input.id },
          include: { property: true },
        });

        if (!inspection) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection not found',
          });
        }

        if (
          inspection.inspectorId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to complete this inspection',
          });
        }

        const completed = await inspectionService.completeInspection(
          input.id,
          input.data as CompleteInspectionInput
        );
        return completed;
      }),

    /**
     * Get inspection by ID
     */
    getById: publicProcedure
      .input(idSchema)
      .query(async ({ input }) => {
        const inspection = await inspectionService.getInspectionById(input);
        if (!inspection) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection not found',
          });
        }
        return inspection;
      }),

    /**
     * List inspections
     */
    list: publicProcedure
      .input(inspectionFilterSchema)
      .query(async ({ input }) => {
        const filters: InspectionFilter = {
          propertyId: input.propertyId,
          inspectorId: input.inspectorId,
          status: input.status,
          type: input.type,
          fromDate: input.fromDate,
          toDate: input.toDate,
          page: input.page,
          limit: input.limit,
          sortBy: input.sortBy,
          sortOrder: input.sortOrder,
        };

        const result = await inspectionService.listInspections(filters);
        return result;
      }),

    /**
     * Get upcoming inspections
     */
    getUpcoming: publicProcedure
      .input(
        z.object({
          propertyId: idSchema,
          days: z.number().int().positive().default(30),
        })
      )
      .query(async ({ input }) => {
        const inspections = await inspectionService.getUpcomingInspections(
          input.propertyId,
          input.days
        );
        return inspections;
      }),
  }),

  // ============================================================================
  // Document Operations
  // ============================================================================

  document: router({
    /**
     * Upload document
     */
    upload: staffProcedure
      .input(propertyDocumentUploadSchema)
      .mutation(async ({ input, ctx }) => {
        const property = await prisma.property.findUnique({
          where: { id: input.propertyId },
        });

        if (!property) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Property not found',
          });
        }

        if (
          property.ownerId !== ctx.user.id &&
          property.managerId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to upload documents',
          });
        }

        const document = await prisma.propertyDocument.create({
          data: {
            propertyId: input.propertyId,
            name: input.name,
            type: input.type,
            fileUrl: input.fileUrl,
            expiryDate: input.expiryDate,
            uploadedBy: ctx.user.id,
          },
        });

        return document;
      }),

    /**
     * List documents
     */
    list: publicProcedure
      .input(
        z.object({
          propertyId: idSchema,
          type: z.string().optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().positive().max(100).default(20),
        })
      )
      .query(async ({ input }) => {
        const skip = (input.page - 1) * input.limit;

        const where: any = { propertyId: input.propertyId };
        if (input.type) {
          where.type = input.type;
        }

        const [documents, total] = await Promise.all([
          prisma.propertyDocument.findMany({
            where,
            include: {
              uploader: {
                select: { id: true, name: true, email: true },
              },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: input.limit,
          }),
          prisma.propertyDocument.count({ where }),
        ]);

        return {
          documents,
          pagination: {
            total,
            page: input.page,
            limit: input.limit,
            totalPages: Math.ceil(total / input.limit),
            hasMore: skip + input.limit < total,
          },
        };
      }),

    /**
     * Delete document
     */
    delete: staffProcedure
      .input(idSchema)
      .mutation(async ({ input, ctx }) => {
        const document = await prisma.propertyDocument.findUnique({
          where: { id: input },
          include: { property: true },
        });

        if (!document) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Document not found',
          });
        }

        if (
          document.property.ownerId !== ctx.user.id &&
          document.property.managerId !== ctx.user.id &&
          ctx.user.role !== 'ADMIN'
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to delete this document',
          });
        }

        const deleted = await prisma.propertyDocument.delete({
          where: { id: input },
        });

        return deleted;
      }),
  }),
});
