/**
 * Work Order Service Layer
 *
 * Handles all business logic for work order management including:
 * - Work order creation with auto-assignment
 * - Status transitions with validation
 * - Priority escalation for overdue orders
 * - Cost tracking and statistics
 * - Filtering and analytics
 */

import { prisma } from '@/lib/prisma';
import type { Prisma, WorkOrder, WorkOrderStatus } from '@prisma/client';
import { WorkOrderStatus as StatusEnum, WorkOrderPriority, WorkOrderCategory } from '@prisma/client';

/**
 * Work order creation input
 */
export interface CreateWorkOrderInput {
  propertyId: string;
  roomId?: string;
  reportedById: string;
  title: string;
  description: string;
  category: WorkOrderCategory;
  priority?: WorkOrderPriority;
  estimatedCost?: number;
}

/**
 * Work order update input
 */
export interface UpdateWorkOrderInput {
  title?: string;
  description?: string;
  priority?: WorkOrderPriority;
  estimatedCost?: number;
  actualCost?: number;
  scheduledDate?: Date;
}

/**
 * Status transition update
 */
export interface UpdateStatusInput {
  status: WorkOrderStatus;
  completedDate?: Date;
}

/**
 * Work order assignment input
 */
export interface AssignmentInput {
  assignedToId: string;
}

/**
 * Work order filter options
 */
export interface WorkOrderFilter {
  status?: WorkOrderStatus;
  priority?: WorkOrderPriority;
  category?: WorkOrderCategory;
  propertyId?: string;
  assignedToId?: string;
  reportedById?: string;
  createdAfter?: Date;
  createdBefore?: Date;
  page?: number;
  limit?: number;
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
 * Work order statistics
 */
export interface WorkOrderStats {
  totalOpen: number;
  totalByStatus: Record<string, number>;
  totalByPriority: Record<string, number>;
  totalByCategory: Record<string, number>;
  averageResolutionTime: number; // days
  criticalCount: number;
  overdueCount: number;
}

/**
 * Work Order Service
 */
export class WorkOrderService {
  /**
   * Create a new work order with optional auto-assignment
   */
  async createWorkOrder(input: CreateWorkOrderInput): Promise<WorkOrder> {
    const workOrder = await prisma.workOrder.create({
      data: {
        propertyId: input.propertyId,
        roomId: input.roomId,
        reportedById: input.reportedById,
        title: input.title,
        description: input.description,
        category: input.category,
        priority: input.priority || WorkOrderPriority.MEDIUM,
        estimatedCost: input.estimatedCost,
        status: StatusEnum.OPEN,
      },
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
    });

    return workOrder as WorkOrder;
  }

  /**
   * Get work order by ID with full details
   */
  async getById(id: string): Promise<WorkOrder | null> {
    return prisma.workOrder.findUnique({
      where: { id },
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
    });
  }

  /**
   * Update work order details
   */
  async updateWorkOrder(id: string, input: UpdateWorkOrderInput): Promise<WorkOrder> {
    return prisma.workOrder.update({
      where: { id },
      data: input,
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
    });
  }

  /**
   * Update work order status with validation
   * Validates status transitions: OPEN → ASSIGNED → IN_PROGRESS → COMPLETED
   */
  async updateStatus(id: string, input: UpdateStatusInput): Promise<WorkOrder> {
    const workOrder = await this.getById(id);
    if (!workOrder) {
      throw new Error('Work order not found');
    }

    // Validate status transition
    const validTransitions: Record<WorkOrderStatus, WorkOrderStatus[]> = {
      [StatusEnum.OPEN]: [StatusEnum.ASSIGNED, StatusEnum.CANCELLED],
      [StatusEnum.ASSIGNED]: [StatusEnum.IN_PROGRESS, StatusEnum.ON_HOLD, StatusEnum.CANCELLED],
      [StatusEnum.IN_PROGRESS]: [StatusEnum.COMPLETED, StatusEnum.ON_HOLD, StatusEnum.CANCELLED],
      [StatusEnum.ON_HOLD]: [StatusEnum.IN_PROGRESS, StatusEnum.CANCELLED],
      [StatusEnum.COMPLETED]: [],
      [StatusEnum.CANCELLED]: [],
    };

    if (!validTransitions[workOrder.status as WorkOrderStatus].includes(input.status)) {
      throw new Error(
        `Invalid status transition from ${workOrder.status} to ${input.status}`,
      );
    }

    return prisma.workOrder.update({
      where: { id },
      data: {
        status: input.status,
        completedDate: input.status === StatusEnum.COMPLETED ? input.completedDate || new Date() : null,
      },
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
    });
  }

  /**
   * Assign work order to a staff member
   */
  async assignWorkOrder(id: string, input: AssignmentInput): Promise<WorkOrder> {
    const workOrder = await this.getById(id);
    if (!workOrder) {
      throw new Error('Work order not found');
    }

    // Update status to ASSIGNED if currently OPEN
    const newStatus = workOrder.status === StatusEnum.OPEN ? StatusEnum.ASSIGNED : workOrder.status;

    return prisma.workOrder.update({
      where: { id },
      data: {
        assignedToId: input.assignedToId,
        status: newStatus,
      },
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
    });
  }

  /**
   * Reassign work order to a different staff member
   */
  async reassignWorkOrder(id: string, input: AssignmentInput): Promise<WorkOrder> {
    const workOrder = await this.getById(id);
    if (!workOrder) {
      throw new Error('Work order not found');
    }

    return prisma.workOrder.update({
      where: { id },
      data: {
        assignedToId: input.assignedToId,
      },
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
    });
  }

  /**
   * Add photo to work order
   */
  async addPhoto(id: string, photoUrl: string): Promise<WorkOrder> {
    const workOrder = await this.getById(id);
    if (!workOrder) {
      throw new Error('Work order not found');
    }

    const updatedPhotos = [...(workOrder.photos || []), photoUrl];

    return prisma.workOrder.update({
      where: { id },
      data: {
        photos: updatedPhotos,
      },
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
    });
  }

  /**
   * List work orders with filtering and pagination
   */
  async listWorkOrders(filter: WorkOrderFilter) {
    const {
      status,
      priority,
      category,
      propertyId,
      assignedToId,
      reportedById,
      createdAfter,
      createdBefore,
      page = 1,
      limit = 20,
    } = filter;

    const where: Prisma.WorkOrderWhereInput = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;
    if (propertyId) where.propertyId = propertyId;
    if (assignedToId) where.assignedToId = assignedToId;
    if (reportedById) where.reportedById = reportedById;

    if (createdAfter || createdBefore) {
      where.createdAt = {};
      if (createdAfter) (where.createdAt as any).gte = createdAfter;
      if (createdBefore) (where.createdAt as any).lte = createdBefore;
    }

    const [workOrders, total] = await Promise.all([
      prisma.workOrder.findMany({
        where,
        include: {
          property: true,
          room: true,
          reportedBy: true,
          assignedTo: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.workOrder.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      workOrders,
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
   * Get overdue work orders
   */
  async getOverdueWorkOrders(propertyId?: string) {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const where: Prisma.WorkOrderWhereInput = {
      status: {
        in: [StatusEnum.OPEN, StatusEnum.ASSIGNED, StatusEnum.IN_PROGRESS],
      },
      createdAt: {
        lte: oneWeekAgo,
      },
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    return prisma.workOrder.findMany({
      where,
      include: {
        property: true,
        room: true,
        reportedBy: true,
        assignedTo: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Auto-escalate priority for overdue work orders
   */
  async escalateOverdueOrders(): Promise<number> {
    const overdueOrders = await this.getOverdueWorkOrders();
    let escalatedCount = 0;

    for (const order of overdueOrders) {
      const currentPriority = order.priority;
      let newPriority = currentPriority;

      // Escalate priority based on age
      const ageInDays = Math.floor(
        (new Date().getTime() - order.createdAt.getTime()) / (24 * 60 * 60 * 1000),
      );

      if (ageInDays > 14 && currentPriority !== WorkOrderPriority.CRITICAL) {
        newPriority = WorkOrderPriority.CRITICAL;
      } else if (ageInDays > 7 && currentPriority === WorkOrderPriority.LOW) {
        newPriority = WorkOrderPriority.MEDIUM;
      } else if (ageInDays > 10 && currentPriority === WorkOrderPriority.MEDIUM) {
        newPriority = WorkOrderPriority.HIGH;
      }

      if (newPriority !== currentPriority) {
        await this.updateWorkOrder(order.id, { priority: newPriority });
        escalatedCount++;
      }
    }

    return escalatedCount;
  }

  /**
   * Get work order statistics
   */
  async getStatistics(propertyId?: string): Promise<WorkOrderStats> {
    const where: Prisma.WorkOrderWhereInput = {};
    if (propertyId) {
      where.propertyId = propertyId;
    }

    const allOrders = await prisma.workOrder.findMany({ where });

    // Count by status
    const byStatus: Record<string, number> = {};
    const byPriority: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    let totalCompleted = 0;
    let totalResolutionDays = 0;

    for (const order of allOrders) {
      // Status count
      byStatus[order.status] = (byStatus[order.status] || 0) + 1;

      // Priority count
      byPriority[order.priority] = (byPriority[order.priority] || 0) + 1;

      // Category count
      byCategory[order.category] = (byCategory[order.category] || 0) + 1;

      // Resolution time for completed orders
      if (order.status === StatusEnum.COMPLETED && order.completedDate && order.createdAt) {
        totalCompleted++;
        const resolutionDays = Math.floor(
          (order.completedDate.getTime() - order.createdAt.getTime()) / (24 * 60 * 60 * 1000),
        );
        totalResolutionDays += resolutionDays;
      }
    }

    // Get overdue count
    const overdueOrders = await this.getOverdueWorkOrders(propertyId);

    return {
      totalOpen: byStatus[StatusEnum.OPEN] || 0,
      totalByStatus: byStatus,
      totalByPriority: byPriority,
      totalByCategory: byCategory,
      averageResolutionTime: totalCompleted > 0 ? Math.round(totalResolutionDays / totalCompleted) : 0,
      criticalCount: byPriority[WorkOrderPriority.CRITICAL] || 0,
      overdueCount: overdueOrders.length,
    };
  }
}

// Export singleton instance
export const workOrderService = new WorkOrderService();
