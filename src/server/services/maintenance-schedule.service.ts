/**
 * Maintenance Schedule Service Layer
 *
 * Handles all business logic for recurring maintenance tasks including:
 * - Schedule creation with frequency-based calculations
 * - Next due date calculations
 * - Task completion tracking
 * - Overdue task identification
 * - Calendar view data
 */

import { prisma } from '@/lib/prisma';
import type { Prisma, MaintenanceSchedule } from '@prisma/client';
import { MaintenanceFrequency } from '@prisma/client';

/**
 * Maintenance schedule creation input
 */
export interface CreateMaintenanceScheduleInput {
  propertyId: string;
  roomId?: string;
  taskName: string;
  frequency: MaintenanceFrequency;
  assignedTeam?: string;
}

/**
 * Maintenance schedule update input
 */
export interface UpdateMaintenanceScheduleInput {
  taskName?: string;
  frequency?: MaintenanceFrequency;
  assignedTeam?: string;
  nextDue?: Date;
  isActive?: boolean;
}

/**
 * Maintenance schedule filter options
 */
export interface MaintenanceScheduleFilter {
  propertyId?: string;
  roomId?: string;
  isActive?: boolean;
  frequency?: MaintenanceFrequency;
  overdueOnly?: boolean;
  page?: number;
  limit?: number;
}

/**
 * Calendar view task
 */
export interface CalendarTask {
  id: string;
  taskName: string;
  dueDate: Date;
  frequency: MaintenanceFrequency;
  isOverdue: boolean;
  lastCompleted?: Date | null;
}

/**
 * Calendar month view data
 */
export interface CalendarMonthView {
  year: number;
  month: number;
  tasks: CalendarTask[];
  daysWithTasks: Set<number>;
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
 * Maintenance Schedule Service
 */
export class MaintenanceScheduleService {
  /**
   * Calculate next due date based on frequency
   */
  private calculateNextDueDate(baseDate: Date, frequency: MaintenanceFrequency): Date {
    const nextDate = new Date(baseDate);

    switch (frequency) {
      case MaintenanceFrequency.DAILY:
        nextDate.setDate(nextDate.getDate() + 1);
        break;
      case MaintenanceFrequency.WEEKLY:
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case MaintenanceFrequency.MONTHLY:
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case MaintenanceFrequency.QUARTERLY:
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case MaintenanceFrequency.ANNUAL:
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
      default:
        throw new Error(`Unknown frequency: ${frequency}`);
    }

    return nextDate;
  }

  /**
   * Create a new maintenance schedule
   */
  async createSchedule(input: CreateMaintenanceScheduleInput): Promise<MaintenanceSchedule> {
    const now = new Date();
    const nextDue = this.calculateNextDueDate(now, input.frequency);

    return prisma.maintenanceSchedule.create({
      data: {
        propertyId: input.propertyId,
        roomId: input.roomId,
        taskName: input.taskName,
        frequency: input.frequency,
        assignedTeam: input.assignedTeam,
        nextDue,
        isActive: true,
      },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Get schedule by ID
   */
  async getById(id: string): Promise<MaintenanceSchedule | null> {
    return prisma.maintenanceSchedule.findUnique({
      where: { id },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Update maintenance schedule
   */
  async updateSchedule(id: string, input: UpdateMaintenanceScheduleInput): Promise<MaintenanceSchedule> {
    return prisma.maintenanceSchedule.update({
      where: { id },
      data: input,
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Mark schedule as completed and calculate next due date
   */
  async markCompleted(id: string): Promise<MaintenanceSchedule> {
    const schedule = await this.getById(id);
    if (!schedule) {
      throw new Error('Maintenance schedule not found');
    }

    if (!schedule.isActive) {
      throw new Error('Cannot complete inactive schedule');
    }

    const nextDue = this.calculateNextDueDate(new Date(), schedule.frequency);

    return prisma.maintenanceSchedule.update({
      where: { id },
      data: {
        lastCompleted: new Date(),
        nextDue,
      },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Get overdue schedules
   */
  async getOverdueSchedules(propertyId?: string): Promise<MaintenanceSchedule[]> {
    const now = new Date();

    const where: Prisma.MaintenanceScheduleWhereInput = {
      isActive: true,
      nextDue: {
        lt: now,
      },
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    return prisma.maintenanceSchedule.findMany({
      where,
      include: {
        property: true,
        room: true,
      },
      orderBy: { nextDue: 'asc' },
    });
  }

  /**
   * Get upcoming schedules (next 30 days)
   */
  async getUpcomingSchedules(propertyId?: string, days: number = 30): Promise<MaintenanceSchedule[]> {
    const now = new Date();
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const where: Prisma.MaintenanceScheduleWhereInput = {
      isActive: true,
      nextDue: {
        gte: now,
        lte: futureDate,
      },
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    return prisma.maintenanceSchedule.findMany({
      where,
      include: {
        property: true,
        room: true,
      },
      orderBy: { nextDue: 'asc' },
    });
  }

  /**
   * List maintenance schedules with filtering and pagination
   */
  async listSchedules(filter: MaintenanceScheduleFilter) {
    const {
      propertyId,
      roomId,
      isActive = true,
      frequency,
      overdueOnly = false,
      page = 1,
      limit = 20,
    } = filter;

    const where: Prisma.MaintenanceScheduleWhereInput = {
      isActive,
    };

    if (propertyId) where.propertyId = propertyId;
    if (roomId) where.roomId = roomId;
    if (frequency) where.frequency = frequency;

    if (overdueOnly) {
      where.nextDue = {
        lt: new Date(),
      };
    }

    const [schedules, total] = await Promise.all([
      prisma.maintenanceSchedule.findMany({
        where,
        include: {
          property: true,
          room: true,
        },
        orderBy: { nextDue: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.maintenanceSchedule.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      schedules,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  /**
   * Get calendar view data for a property and month
   */
  async getCalendarView(
    propertyId: string,
    year: number,
    month: number,
  ): Promise<CalendarMonthView> {
    const schedules = await prisma.maintenanceSchedule.findMany({
      where: {
        propertyId,
        isActive: true,
      },
      include: {
        property: true,
        room: true,
      },
    });

    const tasks: CalendarTask[] = [];
    const daysWithTasks = new Set<number>();
    const now = new Date();

    for (const schedule of schedules) {
      const dueDate = new Date(schedule.nextDue);

      // Check if task falls within the requested month
      if (dueDate.getFullYear() === year && dueDate.getMonth() === month) {
        const isOverdue = dueDate < now && schedule.isActive;

        tasks.push({
          id: schedule.id,
          taskName: schedule.taskName,
          dueDate,
          frequency: schedule.frequency,
          isOverdue,
          lastCompleted: schedule.lastCompleted,
        });

        daysWithTasks.add(dueDate.getDate());
      }
    }

    return {
      year,
      month,
      tasks,
      daysWithTasks,
    };
  }

  /**
   * Get statistics for property
   */
  async getStatistics(propertyId: string) {
    const [total, active, overdue, upcoming] = await Promise.all([
      prisma.maintenanceSchedule.count({
        where: { propertyId },
      }),
      prisma.maintenanceSchedule.count({
        where: { propertyId, isActive: true },
      }),
      prisma.maintenanceSchedule.count({
        where: {
          propertyId,
          isActive: true,
          nextDue: { lt: new Date() },
        },
      }),
      prisma.maintenanceSchedule.count({
        where: {
          propertyId,
          isActive: true,
          nextDue: {
            gte: new Date(),
            lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    return {
      total,
      active,
      overdue,
      upcoming,
    };
  }

  /**
   * Disable a maintenance schedule
   */
  async disableSchedule(id: string): Promise<MaintenanceSchedule> {
    return prisma.maintenanceSchedule.update({
      where: { id },
      data: { isActive: false },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Enable a maintenance schedule
   */
  async enableSchedule(id: string): Promise<MaintenanceSchedule> {
    const schedule = await this.getById(id);
    if (!schedule) {
      throw new Error('Maintenance schedule not found');
    }

    // Recalculate nextDue if it's in the past
    let nextDue = schedule.nextDue;
    if (nextDue < new Date()) {
      nextDue = this.calculateNextDueDate(new Date(), schedule.frequency);
    }

    return prisma.maintenanceSchedule.update({
      where: { id },
      data: {
        isActive: true,
        nextDue,
      },
      include: {
        property: true,
        room: true,
      },
    });
  }
}

// Export singleton instance
export const maintenanceScheduleService = new MaintenanceScheduleService();
