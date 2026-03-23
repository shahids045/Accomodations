/**
 * Dashboard Service Layer
 *
 * Handles all business logic for dashboard management including:
 * - Dashboard CRUD operations (personal + shared)
 * - Widget configuration and management
 * - Pre-built dashboard templates
 * - Sharing and access control
 */

import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

/**
 * Widget type enumeration
 */
export enum WidgetType {
  STAT_CARD = 'stat_card',
  BAR_CHART = 'bar_chart',
  LINE_CHART = 'line_chart',
  PIE_CHART = 'pie_chart',
  TABLE = 'table',
  HEATMAP = 'heatmap',
}

/**
 * Widget data source
 */
export enum WidgetDataSource {
  OCCUPANCY = 'OCCUPANCY',
  REVENUE = 'REVENUE',
  BOOKINGS = 'BOOKINGS',
  MAINTENANCE_COSTS = 'MAINTENANCE_COSTS',
  GUEST_RATINGS = 'GUEST_RATINGS',
  WORK_ORDERS = 'WORK_ORDERS',
}

/**
 * Widget configuration
 */
export interface WidgetConfig {
  id?: string;
  type: WidgetType;
  dataSource: WidgetDataSource;
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  parameters?: Record<string, any>;
}

/**
 * Dashboard layout
 */
export interface DashboardLayout {
  columns: number;
  gap: number;
}

/**
 * Dashboard creation input
 */
export interface CreateDashboardInput {
  name: string;
  ownerId: string;
  layout?: DashboardLayout;
  widgets?: WidgetConfig[];
  isShared?: boolean;
  sharedWith?: string[];
}

/**
 * Dashboard update input
 */
export interface UpdateDashboardInput {
  id: string;
  name?: string;
  layout?: DashboardLayout;
  widgets?: WidgetConfig[];
  isShared?: boolean;
  sharedWith?: string[];
}

/**
 * Pre-built dashboard template
 */
export interface DashboardTemplate {
  name: string;
  description: string;
  layout: DashboardLayout;
  widgets: WidgetConfig[];
}

/**
 * Dashboard Service
 */
export class DashboardService {
  /**
   * Create new dashboard
   */
  async createDashboard(input: CreateDashboardInput) {
    const layout = input.layout || { columns: 3, gap: 16 };

    return prisma.dashboard.create({
      data: {
        name: input.name,
        ownerId: input.ownerId,
        layout,
        widgets: input.widgets || [],
        isShared: input.isShared || false,
        sharedWith: input.sharedWith || [],
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Get dashboard by ID
   */
  async getDashboardById(id: string, userId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!dashboard) return null;

    // Check access permission
    if (dashboard.ownerId !== userId && !dashboard.sharedWith.includes(userId)) {
      return null;
    }

    return dashboard;
  }

  /**
   * List dashboards for user (owned + shared)
   */
  async listDashboards(userId: string) {
    const dashboards = await prisma.dashboard.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { sharedWith: { hasSome: [userId] } },
        ],
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return dashboards;
  }

  /**
   * Update dashboard
   */
  async updateDashboard(input: UpdateDashboardInput, userId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id: input.id },
    });

    if (!dashboard) {
      throw new Error('Dashboard not found');
    }

    if (dashboard.ownerId !== userId) {
      throw new Error('Unauthorized');
    }

    return prisma.dashboard.update({
      where: { id: input.id },
      data: {
        name: input.name,
        layout: input.layout,
        widgets: input.widgets,
        isShared: input.isShared,
        sharedWith: input.sharedWith,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Delete dashboard
   */
  async deleteDashboard(id: string, userId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id },
    });

    if (!dashboard) {
      throw new Error('Dashboard not found');
    }

    if (dashboard.ownerId !== userId) {
      throw new Error('Unauthorized');
    }

    return prisma.dashboard.delete({
      where: { id },
    });
  }

  /**
   * Share dashboard with user
   */
  async shareDashboard(id: string, userId: string, ownerUserId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id },
    });

    if (!dashboard) {
      throw new Error('Dashboard not found');
    }

    if (dashboard.ownerId !== ownerUserId) {
      throw new Error('Unauthorized');
    }

    const sharedWith = [...new Set([...dashboard.sharedWith, userId])];

    return prisma.dashboard.update({
      where: { id },
      data: {
        isShared: true,
        sharedWith,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Unshare dashboard with user
   */
  async unshareDashboard(id: string, userId: string, ownerUserId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id },
    });

    if (!dashboard) {
      throw new Error('Dashboard not found');
    }

    if (dashboard.ownerId !== ownerUserId) {
      throw new Error('Unauthorized');
    }

    const sharedWith = dashboard.sharedWith.filter((uid) => uid !== userId);

    return prisma.dashboard.update({
      where: { id },
      data: {
        isShared: sharedWith.length > 0,
        sharedWith,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Get pre-built dashboards
   */
  getPrebuiltDashboards(): Record<string, DashboardTemplate> {
    return {
      executiveOverview: {
        name: 'Executive Overview',
        description: 'High-level business metrics and KPIs',
        layout: { columns: 3, gap: 16 },
        widgets: [
          {
            type: WidgetType.STAT_CARD,
            dataSource: WidgetDataSource.OCCUPANCY,
            title: 'Occupancy Rate',
            position: { x: 0, y: 0 },
            size: { width: 1, height: 1 },
            parameters: { metric: 'current' },
          },
          {
            type: WidgetType.STAT_CARD,
            dataSource: WidgetDataSource.REVENUE,
            title: 'Total Revenue',
            position: { x: 1, y: 0 },
            size: { width: 1, height: 1 },
            parameters: { period: 'month' },
          },
          {
            type: WidgetType.STAT_CARD,
            dataSource: WidgetDataSource.BOOKINGS,
            title: 'Booking Count',
            position: { x: 2, y: 0 },
            size: { width: 1, height: 1 },
            parameters: { period: 'month' },
          },
          {
            type: WidgetType.LINE_CHART,
            dataSource: WidgetDataSource.REVENUE,
            title: 'Revenue Trend',
            position: { x: 0, y: 1 },
            size: { width: 2, height: 2 },
            parameters: { period: 'month' },
          },
          {
            type: WidgetType.BAR_CHART,
            dataSource: WidgetDataSource.BOOKINGS,
            title: 'Booking Volume',
            position: { x: 2, y: 1 },
            size: { width: 1, height: 2 },
            parameters: { period: 'week' },
          },
        ],
      },
      propertyManager: {
        name: 'Property Manager',
        description: 'Property-specific operations and metrics',
        layout: { columns: 3, gap: 16 },
        widgets: [
          {
            type: WidgetType.STAT_CARD,
            dataSource: WidgetDataSource.OCCUPANCY,
            title: 'Current Occupancy',
            position: { x: 0, y: 0 },
            size: { width: 1, height: 1 },
          },
          {
            type: WidgetType.TABLE,
            dataSource: WidgetDataSource.BOOKINGS,
            title: 'Upcoming Check-ins',
            position: { x: 1, y: 0 },
            size: { width: 2, height: 2 },
          },
          {
            type: WidgetType.BAR_CHART,
            dataSource: WidgetDataSource.WORK_ORDERS,
            title: 'Maintenance Tasks',
            position: { x: 0, y: 1 },
            size: { width: 1, height: 2 },
          },
          {
            type: WidgetType.PIE_CHART,
            dataSource: WidgetDataSource.GUEST_RATINGS,
            title: 'Guest Satisfaction',
            position: { x: 0, y: 3 },
            size: { width: 1, height: 1 },
          },
        ],
      },
      finance: {
        name: 'Finance',
        description: 'Financial metrics and reporting',
        layout: { columns: 3, gap: 16 },
        widgets: [
          {
            type: WidgetType.STAT_CARD,
            dataSource: WidgetDataSource.REVENUE,
            title: 'YTD Revenue',
            position: { x: 0, y: 0 },
            size: { width: 1, height: 1 },
            parameters: { period: 'year' },
          },
          {
            type: WidgetType.STAT_CARD,
            dataSource: WidgetDataSource.MAINTENANCE_COSTS,
            title: 'Maintenance Costs',
            position: { x: 1, y: 0 },
            size: { width: 1, height: 1 },
            parameters: { period: 'month' },
          },
          {
            type: WidgetType.LINE_CHART,
            dataSource: WidgetDataSource.REVENUE,
            title: 'Revenue vs Costs',
            position: { x: 0, y: 1 },
            size: { width: 3, height: 2 },
          },
        ],
      },
      operations: {
        name: 'Operations',
        description: 'Operational metrics and status',
        layout: { columns: 3, gap: 16 },
        widgets: [
          {
            type: WidgetType.HEATMAP,
            dataSource: WidgetDataSource.OCCUPANCY,
            title: 'Occupancy Heatmap',
            position: { x: 0, y: 0 },
            size: { width: 3, height: 2 },
          },
          {
            type: WidgetType.TABLE,
            dataSource: WidgetDataSource.WORK_ORDERS,
            title: 'Open Work Orders',
            position: { x: 0, y: 2 },
            size: { width: 3, height: 2 },
          },
        ],
      },
    };
  }

  /**
   * Create dashboard from template
   */
  async createFromTemplate(templateName: string, userId: string) {
    const templates = this.getPrebuiltDashboards();
    const template = templates[templateName];

    if (!template) {
      throw new Error('Template not found');
    }

    return this.createDashboard({
      name: template.name,
      ownerId: userId,
      layout: template.layout,
      widgets: template.widgets,
    });
  }

  /**
   * Add widget to dashboard
   */
  async addWidget(dashboardId: string, widget: WidgetConfig, userId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id: dashboardId },
    });

    if (!dashboard) {
      throw new Error('Dashboard not found');
    }

    if (dashboard.ownerId !== userId) {
      throw new Error('Unauthorized');
    }

    const widgets = [...(dashboard.widgets as any[]), widget];

    return prisma.dashboard.update({
      where: { id: dashboardId },
      data: { widgets },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Update widget in dashboard
   */
  async updateWidget(dashboardId: string, widgetId: string, updates: Partial<WidgetConfig>, userId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id: dashboardId },
    });

    if (!dashboard) {
      throw new Error('Dashboard not found');
    }

    if (dashboard.ownerId !== userId) {
      throw new Error('Unauthorized');
    }

    const widgets = (dashboard.widgets as any[]).map((w) =>
      (w.id || w.title) === (widgetId || widgetId) ? { ...w, ...updates } : w
    );

    return prisma.dashboard.update({
      where: { id: dashboardId },
      data: { widgets },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Remove widget from dashboard
   */
  async removeWidget(dashboardId: string, widgetId: string, userId: string) {
    const dashboard = await prisma.dashboard.findUnique({
      where: { id: dashboardId },
    });

    if (!dashboard) {
      throw new Error('Dashboard not found');
    }

    if (dashboard.ownerId !== userId) {
      throw new Error('Unauthorized');
    }

    const widgets = (dashboard.widgets as any[]).filter((w) => (w.id || w.title) !== widgetId);

    return prisma.dashboard.update({
      where: { id: dashboardId },
      data: { widgets },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }
}

export const dashboardService = new DashboardService();
