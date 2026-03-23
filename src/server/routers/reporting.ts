/**
 * Reporting Router
 *
 * tRPC router for reporting, analytics, and audit functionality including:
 * - Report generation and management
 * - Dashboard CRUD and sharing
 * - Audit trail logging and querying
 */

import { router, publicProcedure, staffProcedure, adminProcedure } from '@/server/trpc';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import {
  reportingService,
  ReportType,
  type GenerateReportInput,
  type ScheduleReportInput,
} from '@/server/services/reporting.service';
import {
  dashboardService,
  WidgetType,
  WidgetDataSource,
  type CreateDashboardInput,
  type UpdateDashboardInput,
} from '@/server/services/dashboard.service';
import {
  auditService,
  AuditAction,
  AuditEntityType,
  type CreateAuditLogInput,
  type AuditLogFilter,
} from '@/server/services/audit.service';

/**
 * Validation schemas
 */
const reportFormatSchema = z.enum(['PDF', 'EXCEL', 'CSV']);
const reportTypeSchema = z.enum(['OCCUPANCY', 'REVENUE', 'BOOKINGS', 'MAINTENANCE', 'GUEST_SATISFACTION']);
const groupingPeriodSchema = z.enum(['DAILY', 'WEEKLY', 'MONTHLY']);

const generateReportSchema = z.object({
  type: reportTypeSchema,
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  propertyIds: z.string().array().optional(),
  format: reportFormatSchema,
  groupingPeriod: groupingPeriodSchema.optional(),
});

const scheduleReportSchema = z.object({
  name: z.string().min(1),
  type: reportTypeSchema,
  parameters: z.record(z.any()),
  cronExpression: z.string(),
  format: reportFormatSchema,
});

const dashboardCreateSchema = z.object({
  name: z.string().min(1),
  layout: z.object({ columns: z.number(), gap: z.number() }).optional(),
  widgets: z.any().optional(),
});

const dashboardUpdateSchema = z.object({
  id: z.string(),
  name: z.string().min(1).optional(),
  layout: z.object({ columns: z.number(), gap: z.number() }).optional(),
  widgets: z.any().optional(),
});

const widgetSchema = z.object({
  type: z.enum(['stat_card', 'bar_chart', 'line_chart', 'pie_chart', 'table', 'heatmap']),
  dataSource: z.enum(['OCCUPANCY', 'REVENUE', 'BOOKINGS', 'MAINTENANCE_COSTS', 'GUEST_RATINGS', 'WORK_ORDERS']),
  title: z.string(),
  position: z.object({ x: z.number(), y: z.number() }),
  size: z.object({ width: z.number(), height: z.number() }),
  parameters: z.record(z.any()).optional(),
});

const auditLogSchema = z.object({
  action: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  previousValue: z.record(z.any()).optional(),
  newValue: z.record(z.any()).optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
});

const auditFilterSchema = z.object({
  userId: z.string().optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  action: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  limit: z.number().default(100),
  offset: z.number().default(0),
});

export const reportingRouter = router({
  // ============================================================================
  // Report Operations
  // ============================================================================

  /**
   * Generate a report
   */
  'report.generate': staffProcedure
    .input(generateReportSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const reportData = await reportingService.generateReport({
          type: input.type as ReportType,
          startDate: input.startDate,
          endDate: input.endDate,
          propertyIds: input.propertyIds,
          format: input.format as any,
          groupingPeriod: input.groupingPeriod as any,
          userId: ctx.user.id,
        });

        // Save report
        const report = await reportingService.saveReport({
          name: `${input.type} Report - ${new Date().toLocaleDateString()}`,
          type: input.type as ReportType,
          userId: ctx.user.id,
          parameters: {
            type: input.type,
            startDate: input.startDate.toISOString(),
            endDate: input.endDate.toISOString(),
            propertyIds: input.propertyIds,
            groupingPeriod: input.groupingPeriod,
          },
          format: input.format as any,
          data: reportData,
        });

        // Log audit event
        await auditService.logAudit({
          userId: ctx.user.id,
          action: AuditAction.EXPORT,
          entityType: AuditEntityType.REPORT,
          entityId: report.id,
          newValue: { type: input.type, format: input.format },
          ipAddress: ctx.ipAddress,
          userAgent: ctx.userAgent,
        });

        return report;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate report',
          cause: error,
        });
      }
    }),

  /**
   * Get report by ID
   */
  'report.getById': staffProcedure
    .input(z.string())
    .query(async ({ input, ctx }) => {
      const report = await reportingService.getReportById(input);

      if (!report) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Report not found',
        });
      }

      // Log audit event
      await auditService.logAudit({
        userId: ctx.user.id,
        action: AuditAction.READ,
        entityType: AuditEntityType.REPORT,
        entityId: input,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
      });

      return report;
    }),

  /**
   * List reports
   */
  'report.list': staffProcedure
    .input(z.object({
      type: reportTypeSchema.optional(),
      limit: z.number().default(20),
      offset: z.number().default(0),
    }))
    .query(async ({ input, ctx }) => {
      return reportingService.listReports(ctx.user.id, {
        type: input.type as ReportType | undefined,
        limit: input.limit,
        offset: input.offset,
      });
    }),

  /**
   * Delete report
   */
  'report.delete': staffProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      const report = await reportingService.getReportById(input);

      if (!report || report.generatedById !== ctx.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Unauthorized',
        });
      }

      // Log audit event
      await auditService.logAudit({
        userId: ctx.user.id,
        action: AuditAction.DELETE,
        entityType: AuditEntityType.REPORT,
        entityId: input,
        previousValue: report,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
      });

      return reportingService.deleteReport(input);
    }),

  /**
   * Schedule report
   */
  'report.schedule': staffProcedure
    .input(scheduleReportSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        return await reportingService.scheduleReport({
          name: input.name,
          type: input.type as ReportType,
          parameters: input.parameters,
          cronExpression: input.cronExpression,
          format: input.format as any,
          userId: ctx.user.id,
        });
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to schedule report',
          cause: error,
        });
      }
    }),

  // ============================================================================
  // Dashboard Operations
  // ============================================================================

  /**
   * Create dashboard
   */
  'dashboard.create': staffProcedure
    .input(dashboardCreateSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const dashboard = await dashboardService.createDashboard({
          name: input.name,
          ownerId: ctx.user.id,
          layout: input.layout,
          widgets: input.widgets,
        });

        // Log audit event
        await auditService.logAudit({
          userId: ctx.user.id,
          action: AuditAction.CREATE,
          entityType: AuditEntityType.DASHBOARD,
          entityId: dashboard.id,
          newValue: { name: dashboard.name },
          ipAddress: ctx.ipAddress,
          userAgent: ctx.userAgent,
        });

        return dashboard;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create dashboard',
          cause: error,
        });
      }
    }),

  /**
   * Get dashboard by ID
   */
  'dashboard.getById': staffProcedure
    .input(z.string())
    .query(async ({ input, ctx }) => {
      const dashboard = await dashboardService.getDashboardById(input, ctx.user.id);

      if (!dashboard) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Dashboard not found',
        });
      }

      return dashboard;
    }),

  /**
   * List dashboards
   */
  'dashboard.list': staffProcedure
    .query(async ({ ctx }) => {
      return dashboardService.listDashboards(ctx.user.id);
    }),

  /**
   * Update dashboard
   */
  'dashboard.update': staffProcedure
    .input(dashboardUpdateSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const updated = await dashboardService.updateDashboard(
          {
            id: input.id,
            name: input.name,
            layout: input.layout,
            widgets: input.widgets,
          },
          ctx.user.id
        );

        // Log audit event
        await auditService.logAudit({
          userId: ctx.user.id,
          action: AuditAction.UPDATE,
          entityType: AuditEntityType.DASHBOARD,
          entityId: input.id,
          newValue: { name: updated.name },
          ipAddress: ctx.ipAddress,
          userAgent: ctx.userAgent,
        });

        return updated;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update dashboard',
          cause: error,
        });
      }
    }),

  /**
   * Delete dashboard
   */
  'dashboard.delete': staffProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      try {
        await dashboardService.deleteDashboard(input, ctx.user.id);

        // Log audit event
        await auditService.logAudit({
          userId: ctx.user.id,
          action: AuditAction.DELETE,
          entityType: AuditEntityType.DASHBOARD,
          entityId: input,
          ipAddress: ctx.ipAddress,
          userAgent: ctx.userAgent,
        });

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete dashboard',
          cause: error,
        });
      }
    }),

  /**
   * Share dashboard with user
   */
  'dashboard.share': staffProcedure
    .input(z.object({ dashboardId: z.string(), userId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        return await dashboardService.shareDashboard(input.dashboardId, input.userId, ctx.user.id);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to share dashboard',
          cause: error,
        });
      }
    }),

  /**
   * Get prebuilt dashboards
   */
  'dashboard.getPrebuilt': staffProcedure
    .query(async () => {
      return dashboardService.getPrebuiltDashboards();
    }),

  /**
   * Create dashboard from template
   */
  'dashboard.createFromTemplate': staffProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      try {
        return await dashboardService.createFromTemplate(input, ctx.user.id);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create dashboard from template',
          cause: error,
        });
      }
    }),

  /**
   * Add widget to dashboard
   */
  'dashboard.addWidget': staffProcedure
    .input(z.object({ dashboardId: z.string(), widget: widgetSchema }))
    .mutation(async ({ input, ctx }) => {
      try {
        return await dashboardService.addWidget(input.dashboardId, input.widget, ctx.user.id);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to add widget',
          cause: error,
        });
      }
    }),

  /**
   * Remove widget from dashboard
   */
  'dashboard.removeWidget': staffProcedure
    .input(z.object({ dashboardId: z.string(), widgetId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        return await dashboardService.removeWidget(input.dashboardId, input.widgetId, ctx.user.id);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to remove widget',
          cause: error,
        });
      }
    }),

  // ============================================================================
  // Audit Operations
  // ============================================================================

  /**
   * Get audit logs for entity
   */
  'audit.getByEntity': adminProcedure
    .input(z.object({ entityType: z.string(), entityId: z.string(), limit: z.number().default(100) }))
    .query(async ({ input }) => {
      return auditService.getByEntity(input.entityType as AuditEntityType, input.entityId, input.limit);
    }),

  /**
   * Get audit logs for user
   */
  'audit.getByUser': adminProcedure
    .input(z.object({ userId: z.string(), limit: z.number().default(100) }))
    .query(async ({ input }) => {
      return auditService.getByUser(input.userId, input.limit);
    }),

  /**
   * List audit logs with filters
   */
  'audit.list': adminProcedure
    .input(auditFilterSchema)
    .query(async ({ input }) => {
      return auditService.list({
        userId: input.userId,
        entityType: input.entityType as AuditEntityType | undefined,
        entityId: input.entityId,
        action: input.action as AuditAction | undefined,
        startDate: input.startDate,
        endDate: input.endDate,
        limit: input.limit,
        offset: input.offset,
      });
    }),

  /**
   * Get audit log by ID
   */
  'audit.getById': adminProcedure
    .input(z.string())
    .query(async ({ input }) => {
      const log = await auditService.getById(input);
      if (!log) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Audit log not found',
        });
      }
      return log;
    }),

  /**
   * Export audit logs
   */
  'audit.export': adminProcedure
    .input(z.object({
      filters: auditFilterSchema.optional(),
      format: z.enum(['csv', 'json']).default('csv'),
    }))
    .query(async ({ input }) => {
      return auditService.export(input.filters || {}, input.format);
    }),

  /**
   * Get audit statistics
   */
  'audit.statistics': adminProcedure
    .input(z.object({ startDate: z.coerce.date().optional(), endDate: z.coerce.date().optional() }))
    .query(async ({ input }) => {
      return auditService.getStatistics(input.startDate, input.endDate);
    }),

  /**
   * Search audit logs
   */
  'audit.search': adminProcedure
    .input(z.object({
      query: z.string(),
      filters: auditFilterSchema.optional(),
      limit: z.number().default(100),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return auditService.search(input.query, input.filters, input.limit, input.offset);
    }),
});
