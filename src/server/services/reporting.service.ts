/**
 * Reporting Service Layer
 *
 * Handles all business logic for report generation including:
 * - Report generation (occupancy, revenue, bookings, maintenance, guest satisfaction)
 * - Report scheduling (metadata/cron storage)
 * - Report CRUD operations
 * - Data aggregation and trend analysis
 */

import { prisma } from '@/lib/prisma';
import type { Prisma, ReportFormat } from '@prisma/client';
import { startOfDay, endOfDay, startOfMonth, endOfMonth, subDays, subMonths, format, eachDayOfInterval, eachWeekOfInterval } from 'date-fns';

/**
 * Report type enumeration
 */
export enum ReportType {
  OCCUPANCY = 'OCCUPANCY',
  REVENUE = 'REVENUE',
  BOOKINGS = 'BOOKINGS',
  MAINTENANCE = 'MAINTENANCE',
  GUEST_SATISFACTION = 'GUEST_SATISFACTION',
}

/**
 * Grouping period for aggregation
 */
export type GroupingPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY';

/**
 * Report generation input
 */
export interface GenerateReportInput {
  type: ReportType;
  startDate: Date;
  endDate: Date;
  propertyIds?: string[];
  format: ReportFormat;
  groupingPeriod?: GroupingPeriod;
  userId: string;
}

/**
 * Report parameters stored in database
 */
export interface ReportParameters {
  type: ReportType;
  startDate: string;
  endDate: string;
  propertyIds?: string[];
  groupingPeriod?: GroupingPeriod;
  [key: string]: any;
}

/**
 * Report scheduling input
 */
export interface ScheduleReportInput {
  name: string;
  type: ReportType;
  parameters: ReportParameters;
  cronExpression: string;
  format: ReportFormat;
  userId: string;
}

/**
 * Occupancy data point
 */
export interface OccupancyDataPoint {
  period: string;
  occupancyRate: number;
  totalRooms: number;
  occupiedRooms: number;
}

/**
 * Revenue data point
 */
export interface RevenueDataPoint {
  period: string;
  amount: number;
  bookingCount: number;
  averagePrice: number;
}

/**
 * Booking trend data
 */
export interface BookingTrendDataPoint {
  period: string;
  bookingCount: number;
  cancelledCount: number;
  confirmedCount: number;
}

/**
 * Maintenance cost data
 */
export interface MaintenanceCostDataPoint {
  period: string;
  totalCost: number;
  count: number;
  averageCost: number;
}

/**
 * Guest satisfaction data
 */
export interface GuestSatisfactionDataPoint {
  period: string;
  averageRating: number;
  reviewCount: number;
}

/**
 * Report data structure
 */
export interface ReportData {
  type: ReportType;
  generatedAt: Date;
  periodStart: Date;
  periodEnd: Date;
  summary: Record<string, any>;
  data: any[];
  propertyCount: number;
  bookingCount: number;
}

/**
 * Data aggregation result
 */
export interface AggregationResult<T> {
  period: string;
  data: T;
}

/**
 * Reporting Service
 */
export class ReportingService {
  /**
   * Generate a report
   */
  async generateReport(input: GenerateReportInput): Promise<ReportData> {
    const propertyIds = input.propertyIds || (await this.getUserProperties(input.userId));
    const groupingPeriod = input.groupingPeriod || 'DAILY';

    let reportData: ReportData;

    switch (input.type) {
      case ReportType.OCCUPANCY:
        reportData = await this.generateOccupancyReport(
          input.startDate,
          input.endDate,
          propertyIds,
          groupingPeriod
        );
        break;
      case ReportType.REVENUE:
        reportData = await this.generateRevenueReport(
          input.startDate,
          input.endDate,
          propertyIds,
          groupingPeriod
        );
        break;
      case ReportType.BOOKINGS:
        reportData = await this.generateBookingsReport(
          input.startDate,
          input.endDate,
          propertyIds,
          groupingPeriod
        );
        break;
      case ReportType.MAINTENANCE:
        reportData = await this.generateMaintenanceReport(
          input.startDate,
          input.endDate,
          propertyIds,
          groupingPeriod
        );
        break;
      case ReportType.GUEST_SATISFACTION:
        reportData = await this.generateGuestSatisfactionReport(
          input.startDate,
          input.endDate,
          propertyIds,
          groupingPeriod
        );
        break;
      default:
        throw new Error(`Unknown report type: ${input.type}`);
    }

    return reportData;
  }

  /**
   * Generate occupancy report
   */
  private async generateOccupancyReport(
    startDate: Date,
    endDate: Date,
    propertyIds: string[],
    groupingPeriod: GroupingPeriod
  ): Promise<ReportData> {
    const periods = this.getPeriods(startDate, endDate, groupingPeriod);

    const data: OccupancyDataPoint[] = [];

    for (const period of periods) {
      const bookings = await prisma.booking.findMany({
        where: {
          propertyId: { in: propertyIds },
          checkIn: { gte: period.start },
          checkOut: { lte: period.end },
          status: { in: ['CHECKED_IN', 'CONFIRMED'] },
        },
        include: {
          room: true,
        },
      });

      const rooms = await prisma.room.findMany({
        where: { propertyId: { in: propertyIds } },
      });

      const occupiedRooms = new Set(bookings.map((b) => b.roomId)).size;
      const totalRooms = rooms.length || 1;
      const occupancyRate = (occupiedRooms / totalRooms) * 100;

      data.push({
        period: period.label,
        occupancyRate: Math.round(occupancyRate * 100) / 100,
        totalRooms,
        occupiedRooms,
      });
    }

    const avgOccupancy = data.reduce((sum, d) => sum + d.occupancyRate, 0) / data.length;

    return {
      type: ReportType.OCCUPANCY,
      generatedAt: new Date(),
      periodStart: startDate,
      periodEnd: endDate,
      summary: {
        averageOccupancyRate: Math.round(avgOccupancy * 100) / 100,
        highestOccupancy: Math.max(...data.map((d) => d.occupancyRate)),
        lowestOccupancy: Math.min(...data.map((d) => d.occupancyRate)),
      },
      data,
      propertyCount: propertyIds.length,
      bookingCount: data.reduce((sum, d) => sum + d.occupiedRooms, 0),
    };
  }

  /**
   * Generate revenue report
   */
  private async generateRevenueReport(
    startDate: Date,
    endDate: Date,
    propertyIds: string[],
    groupingPeriod: GroupingPeriod
  ): Promise<ReportData> {
    const periods = this.getPeriods(startDate, endDate, groupingPeriod);

    const data: RevenueDataPoint[] = [];
    let totalRevenue = 0;

    for (const period of periods) {
      const bookings = await prisma.booking.findMany({
        where: {
          propertyId: { in: propertyIds },
          createdAt: { gte: period.start, lte: period.end },
          status: { in: ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT'] },
        },
      });

      const amount = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
      const averagePrice = bookings.length > 0 ? amount / bookings.length : 0;

      data.push({
        period: period.label,
        amount: Math.round(amount * 100) / 100,
        bookingCount: bookings.length,
        averagePrice: Math.round(averagePrice * 100) / 100,
      });

      totalRevenue += amount;
    }

    const avgRevenue = totalRevenue / data.length;

    return {
      type: ReportType.REVENUE,
      generatedAt: new Date(),
      periodStart: startDate,
      periodEnd: endDate,
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        averageRevenue: Math.round(avgRevenue * 100) / 100,
        highestRevenue: Math.max(...data.map((d) => d.amount)),
        lowestRevenue: Math.min(...data.map((d) => d.amount)),
      },
      data,
      propertyCount: propertyIds.length,
      bookingCount: data.reduce((sum, d) => sum + d.bookingCount, 0),
    };
  }

  /**
   * Generate bookings report
   */
  private async generateBookingsReport(
    startDate: Date,
    endDate: Date,
    propertyIds: string[],
    groupingPeriod: GroupingPeriod
  ): Promise<ReportData> {
    const periods = this.getPeriods(startDate, endDate, groupingPeriod);

    const data: BookingTrendDataPoint[] = [];

    for (const period of periods) {
      const bookings = await prisma.booking.findMany({
        where: {
          propertyId: { in: propertyIds },
          createdAt: { gte: period.start, lte: period.end },
        },
      });

      const confirmed = bookings.filter((b) => b.status === 'CONFIRMED').length;
      const cancelled = bookings.filter((b) => b.status === 'CANCELLED').length;

      data.push({
        period: period.label,
        bookingCount: bookings.length,
        cancelledCount: cancelled,
        confirmedCount: confirmed,
      });
    }

    const totalBookings = data.reduce((sum, d) => sum + d.bookingCount, 0);
    const totalCancelled = data.reduce((sum, d) => sum + d.cancelledCount, 0);
    const cancellationRate = totalBookings > 0 ? (totalCancelled / totalBookings) * 100 : 0;

    return {
      type: ReportType.BOOKINGS,
      generatedAt: new Date(),
      periodStart: startDate,
      periodEnd: endDate,
      summary: {
        totalBookings,
        totalCancelled,
        cancellationRate: Math.round(cancellationRate * 100) / 100,
        averageBookingsPerPeriod: Math.round(totalBookings / data.length),
      },
      data,
      propertyCount: propertyIds.length,
      bookingCount: totalBookings,
    };
  }

  /**
   * Generate maintenance costs report
   */
  private async generateMaintenanceReport(
    startDate: Date,
    endDate: Date,
    propertyIds: string[],
    groupingPeriod: GroupingPeriod
  ): Promise<ReportData> {
    const periods = this.getPeriods(startDate, endDate, groupingPeriod);

    const data: MaintenanceCostDataPoint[] = [];
    let totalCost = 0;

    for (const period of periods) {
      const workOrders = await prisma.workOrder.findMany({
        where: {
          propertyId: { in: propertyIds },
          completedDate: { gte: period.start, lte: period.end },
          status: 'COMPLETED',
        },
      });

      const cost = workOrders.reduce((sum, wo) => sum + (wo.actualCost || 0), 0);
      const averageCost = workOrders.length > 0 ? cost / workOrders.length : 0;

      data.push({
        period: period.label,
        totalCost: Math.round(cost * 100) / 100,
        count: workOrders.length,
        averageCost: Math.round(averageCost * 100) / 100,
      });

      totalCost += cost;
    }

    const avgCost = totalCost / data.length;

    return {
      type: ReportType.MAINTENANCE,
      generatedAt: new Date(),
      periodStart: startDate,
      periodEnd: endDate,
      summary: {
        totalCost: Math.round(totalCost * 100) / 100,
        averageCost: Math.round(avgCost * 100) / 100,
        highestCost: Math.max(...data.map((d) => d.totalCost)),
        lowestCost: Math.min(...data.map((d) => d.totalCost)),
      },
      data,
      propertyCount: propertyIds.length,
      bookingCount: data.reduce((sum, d) => sum + d.count, 0),
    };
  }

  /**
   * Generate guest satisfaction report
   */
  private async generateGuestSatisfactionReport(
    startDate: Date,
    endDate: Date,
    propertyIds: string[],
    groupingPeriod: GroupingPeriod
  ): Promise<ReportData> {
    const periods = this.getPeriods(startDate, endDate, groupingPeriod);

    const data: GuestSatisfactionDataPoint[] = [];

    for (const period of periods) {
      const reviews = await prisma.review.findMany({
        where: {
          propertyId: { in: propertyIds },
          createdAt: { gte: period.start, lte: period.end },
        },
      });

      const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

      data.push({
        period: period.label,
        averageRating: Math.round(avgRating * 100) / 100,
        reviewCount: reviews.length,
      });
    }

    const overallAvg = data.reduce((sum, d) => sum + d.averageRating, 0) / data.length;

    return {
      type: ReportType.GUEST_SATISFACTION,
      generatedAt: new Date(),
      periodStart: startDate,
      periodEnd: endDate,
      summary: {
        overallRating: Math.round(overallAvg * 100) / 100,
        highestRating: Math.max(...data.map((d) => d.averageRating)),
        lowestRating: Math.min(...data.map((d) => d.averageRating)),
        totalReviews: data.reduce((sum, d) => sum + d.reviewCount, 0),
      },
      data,
      propertyCount: propertyIds.length,
      bookingCount: data.reduce((sum, d) => sum + d.reviewCount, 0),
    };
  }

  /**
   * Save report to database
   */
  async saveReport(input: {
    name: string;
    type: ReportType;
    userId: string;
    parameters: ReportParameters;
    format: ReportFormat;
    data?: any;
    fileUrl?: string;
  }) {
    return prisma.report.create({
      data: {
        name: input.name,
        type: input.type,
        generatedById: input.userId,
        parameters: input.parameters,
        outputFormat: input.format,
        fileUrl: input.fileUrl,
      },
    });
  }

  /**
   * Get report by ID
   */
  async getReportById(id: string) {
    return prisma.report.findUnique({
      where: { id },
      include: {
        generatedBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * List reports for user
   */
  async listReports(userId: string, filters?: { type?: ReportType; limit?: number; offset?: number }) {
    return prisma.report.findMany({
      where: {
        generatedById: userId,
        type: filters?.type,
      },
      include: {
        generatedBy: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: filters?.limit,
      skip: filters?.offset,
    });
  }

  /**
   * Delete report
   */
  async deleteReport(id: string) {
    return prisma.report.delete({
      where: { id },
    });
  }

  /**
   * Schedule report (store metadata, actual scheduling is handled by external job queue)
   */
  async scheduleReport(input: ScheduleReportInput) {
    // Store schedule metadata - actual cron execution handled by job queue service
    return prisma.report.create({
      data: {
        name: input.name,
        type: input.type,
        generatedById: input.userId,
        parameters: {
          ...input.parameters,
          cronExpression: input.cronExpression,
          isScheduled: true,
        },
        outputFormat: input.format,
      },
    });
  }

  /**
   * Get periods for grouping
   */
  private getPeriods(
    startDate: Date,
    endDate: Date,
    groupingPeriod: GroupingPeriod
  ): Array<{ start: Date; end: Date; label: string }> {
    const periods: Array<{ start: Date; end: Date; label: string }> = [];

    if (groupingPeriod === 'DAILY') {
      const days = eachDayOfInterval({ start: startDate, end: endDate });
      for (const day of days) {
        periods.push({
          start: startOfDay(day),
          end: endOfDay(day),
          label: format(day, 'MMM dd, yyyy'),
        });
      }
    } else if (groupingPeriod === 'WEEKLY') {
      const weeks = eachWeekOfInterval(
        { start: startDate, end: endDate },
        { weekStartsOn: 1 }
      );
      for (const week of weeks) {
        const weekEnd = new Date(week);
        weekEnd.setDate(weekEnd.getDate() + 6);
        periods.push({
          start: week,
          end: endOfDay(weekEnd),
          label: `Week of ${format(week, 'MMM dd')}`,
        });
      }
    } else if (groupingPeriod === 'MONTHLY') {
      let current = new Date(startDate);
      while (current <= endDate) {
        periods.push({
          start: startOfMonth(current),
          end: endOfMonth(current),
          label: format(current, 'MMMM yyyy'),
        });
        current.setMonth(current.getMonth() + 1);
      }
    }

    return periods;
  }

  /**
   * Get properties for user
   */
  private async getUserProperties(userId: string): Promise<string[]> {
    const properties = await prisma.property.findMany({
      where: { ownerId: userId },
      select: { id: true },
    });
    return properties.map((p) => p.id);
  }

  /**
   * Calculate trend
   */
  calculateTrend(data: Array<{ value: number }>): number {
    if (data.length < 2) return 0;
    const first = data[0].value;
    const last = data[data.length - 1].value;
    return ((last - first) / first) * 100;
  }

  /**
   * Calculate percentage change
   */
  calculatePercentageChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) return 0;
    return ((newValue - oldValue) / oldValue) * 100;
  }
}

export const reportingService = new ReportingService();
