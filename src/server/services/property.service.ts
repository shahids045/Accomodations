/**
 * Property Service Layer
 *
 * Handles all business logic for property management including:
 * - Property creation and updates
 * - Property listing with filtering
 * - Property stats and analytics
 * - Occupancy tracking
 */

import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

/**
 * Property creation input
 */
export interface CreatePropertyInput {
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  latitude?: number;
  longitude?: number;
  propertyType: 'HOTEL' | 'APARTMENT' | 'VILLA' | 'RESORT' | 'CLUBHOUSE';
  ownerId: string;
  managerId?: string;
  images?: string[];
  amenities?: string[];
  contractDetails?: Record<string, unknown>;
  complianceCertifications?: Record<string, unknown>;
}

/**
 * Property filter options
 */
export interface PropertyFilter {
  city?: string;
  country?: string;
  propertyType?: string;
  status?: string;
  searchTerm?: string;
  ownerId?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Property stats
 */
export interface PropertyStats {
  totalRooms: number;
  occupiedRooms: number;
  occupancyRate: number;
  averageRating: number;
  totalBookings: number;
  totalRevenue: number;
  upcomingCheckIns: number;
  upcomingCheckOuts: number;
}

/**
 * Occupancy data point
 */
export interface OccupancyDataPoint {
  date: Date;
  occupiedRooms: number;
  totalRooms: number;
  occupancyRate: number;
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
 * Paginated properties response
 */
export interface PaginatedProperties {
  properties: any[];
  meta: PaginationMeta;
}

/**
 * Property Service
 */
export class PropertyService {
  /**
   * Create a new property
   */
  async createProperty(input: CreatePropertyInput) {
    const property = await prisma.property.create({
      data: {
        name: input.name,
        description: input.description,
        address: input.address,
        city: input.city,
        country: input.country,
        latitude: input.latitude,
        longitude: input.longitude,
        propertyType: input.propertyType,
        ownerId: input.ownerId,
        managerId: input.managerId,
        images: input.images || [],
        amenities: input.amenities || [],
        contractDetails: input.contractDetails,
        complianceCertifications: input.complianceCertifications,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        manager: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return property;
  }

  /**
   * Get property by ID with related data
   */
  async getPropertyById(id: string) {
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        manager: {
          select: { id: true, name: true, email: true },
        },
        rooms: {
          select: {
            id: true,
            name: true,
            type: true,
            price: true,
            capacity: true,
            available: true,
            amenities: true,
            createdAt: true,
          },
        },
        documents: {
          orderBy: { createdAt: 'desc' },
        },
        inspections: {
          orderBy: { inspectionDate: 'desc' },
          take: 5,
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: { id: true, name: true },
            },
          },
        },
        bookings: {
          where: {
            status: { not: 'CANCELLED' },
          },
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            status: true,
          },
        },
      },
    });

    if (!property) {
      return null;
    }

    return property;
  }

  /**
   * List properties with filters and pagination
   */
  async listProperties(filters: PropertyFilter): Promise<PaginatedProperties> {
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 100);
    const skip = (page - 1) * limit;
    const sortBy = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder || 'desc';

    const where: Prisma.PropertyWhereInput = {};

    if (filters.city) {
      where.city = { contains: filters.city, mode: 'insensitive' };
    }
    if (filters.country) {
      where.country = { contains: filters.country, mode: 'insensitive' };
    }
    if (filters.propertyType) {
      where.propertyType = filters.propertyType as any;
    }
    if (filters.status) {
      where.status = filters.status as any;
    }
    if (filters.ownerId) {
      where.ownerId = filters.ownerId;
    }
    if (filters.searchTerm) {
      where.OR = [
        { name: { contains: filters.searchTerm, mode: 'insensitive' } },
        { description: { contains: filters.searchTerm, mode: 'insensitive' } },
        { address: { contains: filters.searchTerm, mode: 'insensitive' } },
      ];
    }

    const orderBy: Record<string, any> = {};
    orderBy[sortBy] = sortOrder;

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        skip,
        take: limit,
        include: {
          owner: {
            select: { id: true, name: true, email: true },
          },
          manager: {
            select: { id: true, name: true, email: true },
          },
          rooms: {
            select: { id: true },
          },
          reviews: {
            select: { rating: true },
          },
          bookings: {
            where: {
              status: { not: 'CANCELLED' },
            },
            select: { id: true },
          },
        },
        orderBy,
      }),
      prisma.property.count({ where }),
    ]);

    return {
      properties,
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
   * Update property
   */
  async updateProperty(id: string, data: Partial<CreatePropertyInput>) {
    const property = await prisma.property.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description && { description: data.description }),
        ...(data.address && { address: data.address }),
        ...(data.city && { city: data.city }),
        ...(data.country && { country: data.country }),
        ...(data.latitude !== undefined && { latitude: data.latitude }),
        ...(data.longitude !== undefined && { longitude: data.longitude }),
        ...(data.images && { images: data.images }),
        ...(data.amenities && { amenities: data.amenities }),
        ...(data.contractDetails && { contractDetails: data.contractDetails }),
        ...(data.complianceCertifications && {
          complianceCertifications: data.complianceCertifications,
        }),
        ...(data.managerId && { managerId: data.managerId }),
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        manager: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return property;
  }

  /**
   * Decommission property (soft delete)
   */
  async decommissionProperty(id: string, reason: string) {
    const property = await prisma.property.update({
      where: { id },
      data: {
        status: 'DECOMMISSIONED',
        contractDetails: {
          ...(typeof property?.contractDetails === 'object'
            ? property.contractDetails
            : {}),
          decommissionedAt: new Date().toISOString(),
          decommissionReason: reason,
        } as any,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return property;
  }

  /**
   * Get property stats
   */
  async getPropertyStats(id: string): Promise<PropertyStats | null> {
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        rooms: true,
        reviews: true,
        bookings: {
          where: {
            status: { not: 'CANCELLED' },
          },
        },
        payments: {
          include: {
            booking: true,
          },
        },
      },
    });

    if (!property) {
      return null;
    }

    const totalRooms = property.rooms.length;
    const now = new Date();

    // Count currently occupied rooms
    const occupiedRooms = property.bookings.filter(
      (b) =>
        b.checkIn <= now &&
        b.checkOut > now &&
        (b.status === 'CONFIRMED' || b.status === 'CHECKED_IN')
    ).length;

    // Calculate average rating
    const averageRating =
      property.reviews.length > 0
        ? property.reviews.reduce((sum, r) => sum + r.rating, 0) /
          property.reviews.length
        : 0;

    // Calculate total revenue
    const totalRevenue = property.payments
      .filter((p) => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + p.amount, 0);

    // Count upcoming check-ins and check-outs
    const upcomingCheckIns = property.bookings.filter(
      (b) =>
        b.checkIn > now &&
        b.checkIn <= new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    ).length;

    const upcomingCheckOuts = property.bookings.filter(
      (b) =>
        b.checkOut > now &&
        b.checkOut <= new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    ).length;

    return {
      totalRooms,
      occupiedRooms,
      occupancyRate: totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0,
      averageRating: Math.round(averageRating * 10) / 10,
      totalBookings: property.bookings.length,
      totalRevenue,
      upcomingCheckIns,
      upcomingCheckOuts,
    };
  }

  /**
   * Get property occupancy for date range
   */
  async getPropertyOccupancy(
    id: string,
    startDate: Date,
    endDate: Date
  ): Promise<OccupancyDataPoint[]> {
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        rooms: true,
        bookings: {
          where: {
            status: { not: 'CANCELLED' },
            checkIn: { lte: endDate },
            checkOut: { gte: startDate },
          },
          select: {
            checkIn: true,
            checkOut: true,
            roomId: true,
          },
        },
      },
    });

    if (!property) {
      return [];
    }

    const data: OccupancyDataPoint[] = [];
    const totalRooms = property.rooms.length;

    // Generate occupancy for each day
    const current = new Date(startDate);
    while (current <= endDate) {
      const occupiedRooms = new Set<string>();

      // Find all bookings that include this date
      property.bookings.forEach((booking) => {
        if (booking.checkIn <= current && booking.checkOut > current) {
          occupiedRooms.add(booking.roomId);
        }
      });

      data.push({
        date: new Date(current),
        occupiedRooms: occupiedRooms.size,
        totalRooms,
        occupancyRate:
          totalRooms > 0 ? (occupiedRooms.size / totalRooms) * 100 : 0,
      });

      current.setDate(current.getDate() + 1);
    }

    return data;
  }
}

// Export singleton instance
export const propertyService = new PropertyService();
