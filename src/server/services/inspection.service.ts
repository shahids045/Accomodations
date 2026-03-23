/**
 * Inspection Service Layer
 *
 * Handles all business logic for property inspections including:
 * - Inspection scheduling
 * - Inspection completion with findings
 * - Inspection listing and filtering
 */

import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

/**
 * Inspection creation input
 */
export interface CreateInspectionInput {
  propertyId: string;
  inspectorId: string;
  inspectionDate: Date;
  type: string; // ROUTINE, CHECKIN, CHECKOUT, ANNUAL
}

/**
 * Inspection completion input
 */
export interface CompleteInspectionInput {
  findings?: Record<string, unknown>;
  overallRating?: number;
  photos?: string[];
}

/**
 * Inspection filter options
 */
export interface InspectionFilter {
  propertyId?: string;
  inspectorId?: string;
  status?: string;
  type?: string;
  fromDate?: Date;
  toDate?: Date;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

/**
 * Paginated inspections response
 */
export interface PaginatedInspections {
  inspections: any[];
  meta: PaginationMeta;
}

/**
 * Inspection Service
 */
export class InspectionService {
  /**
   * Create a new inspection
   */
  async createInspection(input: CreateInspectionInput) {
    const property = await prisma.property.findUnique({
      where: { id: input.propertyId },
    });

    if (!property) {
      throw new Error('Property not found');
    }

    const inspector = await prisma.user.findUnique({
      where: { id: input.inspectorId },
    });

    if (!inspector) {
      throw new Error('Inspector not found');
    }

    const inspection = await prisma.propertyInspection.create({
      data: {
        propertyId: input.propertyId,
        inspectorId: input.inspectorId,
        inspectionDate: input.inspectionDate,
        type: input.type,
        status: 'PENDING',
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
          },
        },
        inspector: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return inspection;
  }

  /**
   * Complete inspection with findings
   */
  async completeInspection(
    id: string,
    input: CompleteInspectionInput
  ) {
    const inspection = await prisma.propertyInspection.findUnique({
      where: { id },
    });

    if (!inspection) {
      throw new Error('Inspection not found');
    }

    const updated = await prisma.propertyInspection.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        findings: input.findings,
        overallRating: input.overallRating,
        photos: input.photos || [],
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        inspector: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return updated;
  }

  /**
   * Get inspection by ID
   */
  async getInspectionById(id: string) {
    const inspection = await prisma.propertyInspection.findUnique({
      where: { id },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
            country: true,
          },
        },
        inspector: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return inspection;
  }

  /**
   * List inspections with filters
   */
  async listInspections(filters: InspectionFilter): Promise<PaginatedInspections> {
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 100);
    const skip = (page - 1) * limit;
    const sortBy = filters.sortBy || 'inspectionDate';
    const sortOrder = filters.sortOrder || 'desc';

    const where: Prisma.PropertyInspectionWhereInput = {};

    if (filters.propertyId) {
      where.propertyId = filters.propertyId;
    }
    if (filters.inspectorId) {
      where.inspectorId = filters.inspectorId;
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.type) {
      where.type = filters.type;
    }
    if (filters.fromDate || filters.toDate) {
      where.inspectionDate = {};
      if (filters.fromDate) {
        (where.inspectionDate as any).gte = filters.fromDate;
      }
      if (filters.toDate) {
        (where.inspectionDate as any).lte = filters.toDate;
      }
    }

    const orderBy: Record<string, any> = {};
    orderBy[sortBy] = sortOrder;

    const [inspections, total] = await Promise.all([
      prisma.propertyInspection.findMany({
        where,
        skip,
        take: limit,
        include: {
          property: {
            select: {
              id: true,
              name: true,
              city: true,
            },
          },
          inspector: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy,
      }),
      prisma.propertyInspection.count({ where }),
    ]);

    return {
      inspections,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + limit < total,
      },
    };
  }

  /**
   * Get upcoming inspections for a property
   */
  async getUpcomingInspections(propertyId: string, days: number = 30) {
    const now = new Date();
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const inspections = await prisma.propertyInspection.findMany({
      where: {
        propertyId,
        inspectionDate: {
          gte: now,
          lte: futureDate,
        },
        status: { not: 'COMPLETED' },
      },
      include: {
        inspector: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { inspectionDate: 'asc' },
    });

    return inspections;
  }
}

// Export singleton instance
export const inspectionService = new InspectionService();
