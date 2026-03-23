/**
 * Audit Service Layer
 *
 * Handles all business logic for audit logging including:
 * - Audit event logging
 * - Audit trail querying and filtering
 * - Audit log diffing (before/after value comparison)
 * - Audit log export
 */

import { prisma } from '@/lib/prisma';

/**
 * Audit event action types
 */
export enum AuditAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  CANCEL = 'CANCEL',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
}

/**
 * Entity types for audit logging
 */
export enum AuditEntityType {
  PROPERTY = 'PROPERTY',
  BOOKING = 'BOOKING',
  PAYMENT = 'PAYMENT',
  WORKORDER = 'WORKORDER',
  USER = 'USER',
  EMPLOYEE = 'EMPLOYEE',
  REPORT = 'REPORT',
  DASHBOARD = 'DASHBOARD',
  ACCESSLOG = 'ACCESSLOG',
  SECURITYINCIDENT = 'SECURITYINCIDENT',
  ROOM = 'ROOM',
  REVIEW = 'REVIEW',
  MAINTENANCE_SCHEDULE = 'MAINTENANCE_SCHEDULE',
  COMPLIANCE_CHECK = 'COMPLIANCE_CHECK',
}

/**
 * Audit log creation input
 */
export interface CreateAuditLogInput {
  userId: string;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string;
  previousValue?: Record<string, any>;
  newValue?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Audit log filter options
 */
export interface AuditLogFilter {
  userId?: string;
  entityType?: AuditEntityType;
  entityId?: string;
  action?: AuditAction;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

/**
 * Audit log with diff information
 */
export interface AuditLogWithDiff {
  id: string;
  userId: string;
  user?: {
    id: string;
    name: string | null;
    email: string | null;
  };
  action: string;
  entityType: string;
  entityId: string;
  previousValue: Record<string, any> | null;
  newValue: Record<string, any> | null;
  changes?: ChangedField[];
  ipAddress: string | null;
  userAgent: string | null;
  timestamp: Date;
  createdAt: Date;
}

/**
 * Changed field information
 */
export interface ChangedField {
  fieldName: string;
  oldValue: any;
  newValue: any;
}

/**
 * Audit Service
 */
export class AuditService {
  /**
   * Log an audit event
   */
  async logAudit(input: CreateAuditLogInput) {
    return prisma.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        previousValue: input.previousValue,
        newValue: input.newValue,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Get audit logs for an entity
   */
  async getByEntity(entityType: AuditEntityType, entityId: string, limit = 100, offset = 0) {
    const logs = await prisma.auditLog.findMany({
      where: {
        entityType,
        entityId,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset,
    });

    return logs.map((log) => this.enrichWithDiff(log));
  }

  /**
   * Get audit logs for a user
   */
  async getByUser(userId: string, limit = 100, offset = 0) {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset,
    });

    return logs.map((log) => this.enrichWithDiff(log));
  }

  /**
   * List audit logs with filters
   */
  async list(filters: AuditLogFilter) {
    const where: any = {};

    if (filters.userId) where.userId = filters.userId;
    if (filters.entityType) where.entityType = filters.entityType;
    if (filters.entityId) where.entityId = filters.entityId;
    if (filters.action) where.action = filters.action;

    if (filters.startDate || filters.endDate) {
      where.timestamp = {};
      if (filters.startDate) where.timestamp.gte = filters.startDate;
      if (filters.endDate) where.timestamp.lte = filters.endDate;
    }

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { timestamp: 'desc' },
      take: filters.limit || 100,
      skip: filters.offset || 0,
    });

    return logs.map((log) => this.enrichWithDiff(log));
  }

  /**
   * Get audit log by ID
   */
  async getById(id: string) {
    const log = await prisma.auditLog.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return log ? this.enrichWithDiff(log) : null;
  }

  /**
   * Enrich audit log with diff information
   */
  private enrichWithDiff(log: any): AuditLogWithDiff {
    const changes = this.calculateDiff(log.previousValue, log.newValue);

    return {
      ...log,
      changes,
    };
  }

  /**
   * Calculate differences between old and new values
   */
  private calculateDiff(
    oldValue: Record<string, any> | null | undefined,
    newValue: Record<string, any> | null | undefined
  ): ChangedField[] {
    const changes: ChangedField[] = [];

    if (!oldValue && !newValue) return changes;

    const allKeys = new Set([
      ...Object.keys(oldValue || {}),
      ...Object.keys(newValue || {}),
    ]);

    for (const key of allKeys) {
      const oldVal = oldValue?.[key];
      const newVal = newValue?.[key];

      if (oldVal !== newVal) {
        changes.push({
          fieldName: key,
          oldValue: oldVal,
          newValue: newVal,
        });
      }
    }

    return changes;
  }

  /**
   * Export audit logs
   */
  async export(filters: AuditLogFilter, format: 'csv' | 'json' = 'csv') {
    const logs = await this.list({
      ...filters,
      limit: 10000, // Max export limit
    });

    if (format === 'json') {
      return JSON.stringify(logs, null, 2);
    }

    // CSV format
    const headers = [
      'Timestamp',
      'User',
      'Email',
      'Action',
      'Entity Type',
      'Entity ID',
      'IP Address',
      'User Agent',
      'Changes',
    ];

    const rows = logs.map((log) => [
      new Date(log.timestamp).toISOString(),
      log.user?.name || 'Unknown',
      log.user?.email || '',
      log.action,
      log.entityType,
      log.entityId,
      log.ipAddress || '',
      log.userAgent || '',
      log.changes
        ?.map((c) => `${c.fieldName}: ${JSON.stringify(c.oldValue)} -> ${JSON.stringify(c.newValue)}`)
        .join('; ') || '',
    ]);

    const csv = [headers, ...rows].map((row) =>
      row.map((cell) => (typeof cell === 'string' ? `"${cell.replace(/"/g, '""')}"` : cell)).join(',')
    ).join('\n');

    return csv;
  }

  /**
   * Count audit logs by entity
   */
  async countByEntity(entityType: AuditEntityType, entityId: string) {
    return prisma.auditLog.count({
      where: {
        entityType,
        entityId,
      },
    });
  }

  /**
   * Get audit statistics
   */
  async getStatistics(startDate?: Date, endDate?: Date) {
    const where: any = {};

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = startDate;
      if (endDate) where.timestamp.lte = endDate;
    }

    const totalLogs = await prisma.auditLog.count({ where });

    const logsByAction = await prisma.auditLog.groupBy({
      by: ['action'],
      where,
      _count: true,
    });

    const logsByEntity = await prisma.auditLog.groupBy({
      by: ['entityType'],
      where,
      _count: true,
    });

    const logsByUser = await prisma.auditLog.groupBy({
      by: ['userId'],
      where,
      _count: true,
      orderBy: { _count: { timestamp: 'desc' } },
      take: 10,
    });

    return {
      totalLogs,
      byAction: logsByAction.map((item) => ({
        action: item.action,
        count: item._count,
      })),
      byEntity: logsByEntity.map((item) => ({
        entityType: item.entityType,
        count: item._count,
      })),
      topUsers: logsByUser.map((item) => ({
        userId: item.userId,
        count: item._count,
      })),
    };
  }

  /**
   * Create comparison object for audit trail display
   */
  getComparison(log: AuditLogWithDiff) {
    return {
      timestamp: log.timestamp,
      user: log.user?.name || 'Unknown',
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      changes: log.changes || [],
    };
  }

  /**
   * Delete old audit logs (for data retention policies)
   */
  async deleteOldLogs(beforeDate: Date) {
    return prisma.auditLog.deleteMany({
      where: {
        timestamp: {
          lt: beforeDate,
        },
      },
    });
  }

  /**
   * Search audit logs by query
   */
  async search(
    query: string,
    filters?: AuditLogFilter,
    limit = 100,
    offset = 0
  ) {
    // Simple text search across user names and actions
    const where: any = {
      OR: [
        { action: { contains: query, mode: 'insensitive' } },
        { entityId: { contains: query, mode: 'insensitive' } },
        { user: { name: { contains: query, mode: 'insensitive' } } },
      ],
    };

    if (filters?.userId) where.userId = filters.userId;
    if (filters?.entityType) where.entityType = filters.entityType;

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset,
    });

    return logs.map((log) => this.enrichWithDiff(log));
  }
}

export const auditService = new AuditService();
