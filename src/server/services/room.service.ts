/**
 * Room Service Layer
 *
 * Handles all business logic for room management including:
 * - Room creation and updates
 * - Room listing with filtering
 * - Availability management
 * - Inventory management
 */

import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

/**
 * Room creation input
 */
export interface CreateRoomInput {
  propertyId: string;
  name: string;
  type: 'SINGLE' | 'DOUBLE' | 'SUITE' | 'DELUXE' | 'STANDARD' | 'PENTHOUSE';
  price: number;
  capacity: number;
  amenities?: string[];
}

/**
 * Room update input
 */
export interface UpdateRoomInput {
  name?: string;
  type?: 'SINGLE' | 'DOUBLE' | 'SUITE' | 'DELUXE' | 'STANDARD' | 'PENTHOUSE';
  price?: number;
  capacity?: number;
  available?: boolean;
  amenities?: string[];
}

/**
 * Room filter options
 */
export interface RoomFilter {
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  minCapacity?: number;
  available?: boolean;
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
 * Paginated rooms response
 */
export interface PaginatedRooms {
  rooms: any[];
  meta: PaginationMeta;
}

/**
 * Availability calendar entry
 */
export interface AvailabilityCalendarEntry {
  date: Date;
  available: boolean;
  blocked: boolean;
  blockReason?: string;
  price?: number;
  bookingId?: string;
}

/**
 * Inventory update input
 */
export interface InventoryUpdateInput {
  dates: Date[];
  isAvailable?: boolean;
  isBlocked?: boolean;
  blockReason?: string;
  price?: number;
}

/**
 * Room occupancy report
 */
export interface RoomOccupancyReport {
  roomId: string;
  roomName: string;
  totalNights: number;
  occupiedNights: number;
  blockedNights: number;
  availableNights: number;
  occupancyRate: number;
  revenue: number;
}

/**
 * Room Service
 */
export class RoomService {
  /**
   * Create a new room
   */
  async createRoom(input: CreateRoomInput) {
    const property = await prisma.property.findUnique({
      where: { id: input.propertyId },
    });

    if (!property) {
      throw new Error('Property not found');
    }

    const room = await prisma.room.create({
      data: {
        propertyId: input.propertyId,
        name: input.name,
        type: input.type,
        price: input.price,
        capacity: input.capacity,
        amenities: input.amenities || [],
      },
    });

    return room;
  }

  /**
   * Get room by ID with related data
   */
  async getRoomById(id: string) {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            city: true,
            country: true,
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
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
        inventories: {
          orderBy: { date: 'asc' },
          take: 90,
        },
      },
    });

    return room;
  }

  /**
   * List rooms for a property with filters
   */
  async listRooms(
    propertyId: string,
    filters: RoomFilter
  ): Promise<PaginatedRooms> {
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 100);
    const skip = (page - 1) * limit;
    const sortBy = filters.sortBy || 'name';
    const sortOrder = filters.sortOrder || 'asc';

    const where: Prisma.RoomWhereInput = {
      propertyId,
    };

    if (filters.type) {
      where.type = filters.type as any;
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        (where.price as any).gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        (where.price as any).lte = filters.maxPrice;
      }
    }
    if (filters.minCapacity !== undefined) {
      where.capacity = { gte: filters.minCapacity };
    }
    if (filters.available !== undefined) {
      where.available = filters.available;
    }

    const orderBy: Record<string, any> = {};
    orderBy[sortBy] = sortOrder;

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        skip,
        take: limit,
        include: {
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
        orderBy,
      }),
      prisma.room.count({ where }),
    ]);

    return {
      rooms,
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
   * Update room
   */
  async updateRoom(id: string, data: UpdateRoomInput) {
    const room = await prisma.room.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.type && { type: data.type }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.available !== undefined && { available: data.available }),
        ...(data.amenities && { amenities: data.amenities }),
      },
    });

    return room;
  }

  /**
   * Toggle room availability
   */
  async toggleAvailability(id: string, available: boolean) {
    const room = await prisma.room.update({
      where: { id },
      data: { available },
    });

    return room;
  }

  /**
   * Get 30-day availability calendar for room
   */
  async getRoomAvailability(id: string, month: Date): Promise<AvailabilityCalendarEntry[]> {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        bookings: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            status: true,
          },
        },
        inventories: true,
      },
    });

    if (!room) {
      return [];
    }

    const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
    const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 0);

    const calendar: AvailabilityCalendarEntry[] = [];
    const current = new Date(startDate);

    while (current <= endDate) {
      const dateStr = current.toISOString().split('T')[0];

      // Check inventory for this date
      const inventory = room.inventories.find((inv) => {
        const invDate = new Date(inv.date).toISOString().split('T')[0];
        return invDate === dateStr;
      });

      // Check for bookings on this date
      const booking = room.bookings.find(
        (b) =>
          b.status !== 'CANCELLED' &&
          b.checkIn <= current &&
          b.checkOut > current
      );

      calendar.push({
        date: new Date(current),
        available: !booking && !inventory?.isBlocked && room.available,
        blocked: inventory?.isBlocked || false,
        blockReason: inventory?.blockReason || undefined,
        price: inventory?.price || room.price,
        bookingId: booking?.id,
      });

      current.setDate(current.getDate() + 1);
    }

    return calendar;
  }

  /**
   * Update room inventory for date range
   */
  async updateInventory(id: string, input: InventoryUpdateInput) {
    const room = await prisma.room.findUnique({ where: { id } });
    if (!room) {
      throw new Error('Room not found');
    }

    const updates = await Promise.all(
      input.dates.map((date) =>
        prisma.roomInventory.upsert({
          where: {
            roomId_date: {
              roomId: id,
              date: new Date(date.toISOString().split('T')[0]),
            },
          },
          create: {
            roomId: id,
            date: new Date(date.toISOString().split('T')[0]),
            isAvailable: input.isAvailable !== undefined ? input.isAvailable : true,
            isBlocked: input.isBlocked || false,
            blockReason: input.blockReason,
            price: input.price,
          },
          update: {
            ...(input.isAvailable !== undefined && {
              isAvailable: input.isAvailable,
            }),
            ...(input.isBlocked !== undefined && {
              isBlocked: input.isBlocked,
            }),
            ...(input.blockReason && { blockReason: input.blockReason }),
            ...(input.price !== undefined && { price: input.price }),
          },
        })
      )
    );

    return updates;
  }

  /**
   * Get occupancy report for property rooms
   */
  async getOccupancyReport(
    propertyId: string,
    startDate: Date,
    endDate: Date
  ): Promise<RoomOccupancyReport[]> {
    const rooms = await prisma.room.findMany({
      where: { propertyId },
      include: {
        bookings: {
          where: {
            status: { not: 'CANCELLED' },
            checkIn: { lte: endDate },
            checkOut: { gte: startDate },
          },
          select: {
            checkIn: true,
            checkOut: true,
            totalPrice: true,
          },
        },
        inventories: {
          where: {
            date: {
              gte: new Date(startDate.toISOString().split('T')[0]),
              lte: new Date(endDate.toISOString().split('T')[0]),
            },
          },
        },
      },
    });

    // Calculate days in range
    const totalDays = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return rooms.map((room) => {
      let occupiedNights = 0;
      let revenue = 0;

      room.bookings.forEach((booking) => {
        const checkIn = new Date(
          Math.max(booking.checkIn.getTime(), startDate.getTime())
        );
        const checkOut = new Date(
          Math.min(booking.checkOut.getTime(), endDate.getTime())
        );
        const nights = Math.ceil(
          (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
        );
        occupiedNights += nights;
        revenue += booking.totalPrice;
      });

      const blockedNights = room.inventories.filter(
        (inv) => inv.isBlocked
      ).length;

      return {
        roomId: room.id,
        roomName: room.name,
        totalNights: totalDays,
        occupiedNights,
        blockedNights,
        availableNights: totalDays - occupiedNights - blockedNights,
        occupancyRate:
          totalDays > 0 ? (occupiedNights / totalDays) * 100 : 0,
        revenue,
      };
    });
  }
}

// Export singleton instance
export const roomService = new RoomService();
