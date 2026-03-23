/**
 * Financial tRPC Router
 *
 * Comprehensive financial management endpoints including:
 * - Budget CRUD and utilization tracking
 * - Invoice lifecycle management
 * - Cost center operations
 * - Payment reconciliation
 * - Financial reporting and analytics
 */

import { router, protectedProcedure } from '@/server/trpc';
import { z } from 'zod';
import { financialService } from '@/server/services/financial.service';
import { invoiceService } from '@/server/services/invoice.service';
import { TRPCError } from '@trpc/server';

/**
 * Budget Schemas
 */
const createBudgetSchema = z.object({
  departmentId: z.string().cuid('Invalid department ID'),
  fiscalYear: z.number().int().min(2000).max(2100),
  totalBudget: z.number().positive('Total budget must be positive'),
  allocatedBudget: z.number().positive('Allocated budget must be positive'),
  currency: z.string().length(3).default('USD'),
});

const updateBudgetSchema = z.object({
  totalBudget: z.number().positive().optional(),
  allocatedBudget: z.number().positive().optional(),
  spentBudget: z.number().nonnegative().optional(),
});

const budgetFilterSchema = z.object({
  departmentId: z.string().optional(),
  fiscalYear: z.number().int().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

/**
 * Invoice Schemas
 */
const createInvoiceFromBookingSchema = z.object({
  bookingId: z.string().cuid('Invalid booking ID'),
  daysUntilDue: z.number().int().positive().default(30),
  taxRate: z.number().min(0).max(1).optional(),
  discountAmount: z.number().nonnegative().default(0),
});

const invoiceFilterSchema = z.object({
  status: z.string().optional(),
  bookingId: z.string().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  minAmount: z.number().nonnegative().optional(),
  maxAmount: z.number().nonnegative().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

const updateInvoiceStatusSchema = z.object({
  invoiceId: z.string().cuid(),
  status: z.enum(['DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED']),
});

/**
 * Cost Center Schemas
 */
const createCostCenterSchema = z.object({
  code: z.string().min(1).max(20),
  name: z.string().min(1).max(100),
  department: z.string().min(1).max(100),
  managerId: z.string().cuid().optional(),
});

const updateCostCenterSchema = z.object({
  code: z.string().min(1).max(20).optional(),
  name: z.string().min(1).max(100).optional(),
  department: z.string().min(1).max(100).optional(),
  managerId: z.string().cuid().optional(),
});

const costCenterFilterSchema = z.object({
  department: z.string().optional(),
  isActive: z.boolean().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

/**
 * Report Schemas
 */
const revenueReportSchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

const budgetUtilizationSchema = z.object({
  departmentId: z.string().cuid(),
  fiscalYear: z.number().int(),
});

export const financialRouter = router({
  /**
   * BUDGET PROCEDURES
   */
  budget: router({
    create: protectedProcedure.input(createBudgetSchema).mutation(async ({ input }) => {
      try {
        return await financialService.createBudget(input);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create budget',
        });
      }
    }),

    update: protectedProcedure
      .input(z.object({ budgetId: z.string().cuid(), data: updateBudgetSchema }))
      .mutation(async ({ input }) => {
        try {
          const budget = await financialService.getBudgetById(input.budgetId);
          if (!budget) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Budget not found',
            });
          }
          return await financialService.updateBudget(input.budgetId, input.data);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update budget',
          });
        }
      }),

    getById: protectedProcedure.input(z.object({ budgetId: z.string().cuid() })).query(async ({ input }) => {
      const budget = await financialService.getBudgetById(input.budgetId);
      if (!budget) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Budget not found',
        });
      }
      return budget;
    }),

    getByDepartment: protectedProcedure
      .input(z.object({ departmentId: z.string().cuid(), fiscalYear: z.number().int() }))
      .query(async ({ input }) => {
        const budget = await financialService.getBudgetByDepartmentAndYear(
          input.departmentId,
          input.fiscalYear
        );
        if (!budget) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Budget not found for this department and fiscal year',
          });
        }
        return budget;
      }),

    list: protectedProcedure.input(budgetFilterSchema).query(async ({ input }) => {
      return await financialService.listBudgets(input);
    }),

    utilization: protectedProcedure.input(z.object({ budgetId: z.string().cuid() })).query(async ({ input }) => {
      const utilization = await financialService.calculateRemainingBudget(input.budgetId);
      if (!utilization) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Budget not found',
        });
      }
      return utilization;
    }),
  }),

  /**
   * INVOICE PROCEDURES
   */
  invoice: router({
    create: protectedProcedure.input(createInvoiceFromBookingSchema).mutation(async ({ input }) => {
      try {
        return await invoiceService.createFromBooking(input);
      } catch (error) {
        if (error instanceof Error && error.message.includes('already exists')) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Invoice already exists for this booking',
          });
        }
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create invoice',
        });
      }
    }),

    generateFromBooking: protectedProcedure
      .input(z.object({ bookingId: z.string().cuid() }))
      .mutation(async ({ input }) => {
        try {
          return await invoiceService.createFromBooking({ bookingId: input.bookingId });
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to generate invoice',
          });
        }
      }),

    getById: protectedProcedure.input(z.object({ invoiceId: z.string().cuid() })).query(async ({ input }) => {
      const invoice = await invoiceService.getById(input.invoiceId);
      if (!invoice) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invoice not found',
        });
      }
      return invoice;
    }),

    list: protectedProcedure.input(invoiceFilterSchema).query(async ({ input }) => {
      return await invoiceService.list(input);
    }),

    updateStatus: protectedProcedure.input(updateInvoiceStatusSchema).mutation(async ({ input }) => {
      try {
        return await invoiceService.updateStatus(input.invoiceId, input.status);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update invoice status',
        });
      }
    }),

    markAsPaid: protectedProcedure.input(z.object({ invoiceId: z.string().cuid() })).mutation(async ({ input }) => {
      try {
        return await invoiceService.markAsPaid(input.invoiceId);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to mark invoice as paid',
        });
      }
    }),

    sendReminder: protectedProcedure.input(z.object({ invoiceId: z.string().cuid() })).mutation(async ({ input }) => {
      try {
        return await invoiceService.sendPaymentReminder(input.invoiceId);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to send reminder',
        });
      }
    }),

    getSummary: protectedProcedure
      .input(z.object({ invoiceId: z.string().cuid() }))
      .query(async ({ input }) => {
        try {
          return await invoiceService.getSummary(input.invoiceId);
        } catch (error) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Invoice not found',
          });
        }
      }),
  }),

  /**
   * COST CENTER PROCEDURES
   */
  costCenter: router({
    create: protectedProcedure.input(createCostCenterSchema).mutation(async ({ input }) => {
      try {
        return await financialService.createCostCenter(input);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create cost center',
        });
      }
    }),

    update: protectedProcedure
      .input(z.object({ costCenterId: z.string().cuid(), data: updateCostCenterSchema }))
      .mutation(async ({ input }) => {
        try {
          return await financialService.updateCostCenter(input.costCenterId, input.data);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update cost center',
          });
        }
      }),

    getById: protectedProcedure.input(z.object({ costCenterId: z.string().cuid() })).query(async ({ input }) => {
      const costCenter = await financialService.getCostCenterById(input.costCenterId);
      if (!costCenter) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Cost center not found',
        });
      }
      return costCenter;
    }),

    list: protectedProcedure.input(costCenterFilterSchema).query(async ({ input }) => {
      return await financialService.listCostCenters(input);
    }),
  }),

  /**
   * PAYMENT PROCEDURES
   */
  payment: router({
    reconcile: protectedProcedure.input(z.object({ invoiceId: z.string().cuid() })).mutation(async ({ input }) => {
      try {
        return await financialService.reconcilePayments(input.invoiceId);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to reconcile payments',
        });
      }
    }),

    getOutstandingBalance: protectedProcedure
      .input(z.object({ invoiceId: z.string().cuid() }))
      .query(async ({ input }) => {
        try {
          return await financialService.getOutstandingBalance(input.invoiceId);
        } catch (error) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Invoice not found',
          });
        }
      }),

    refund: protectedProcedure
      .input(
        z.object({
          paymentId: z.string().cuid(),
          amount: z.number().positive(),
          reason: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Refund logic would be implemented here
        throw new TRPCError({
          code: 'NOT_IMPLEMENTED',
          message: 'Refund functionality coming soon',
        });
      }),
  }),

  /**
   * REPORTING PROCEDURES
   */
  reports: router({
    revenueByPeriod: protectedProcedure.input(revenueReportSchema).query(async ({ input }) => {
      try {
        return await financialService.getRevenueByPeriod(input.startDate, input.endDate);
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate revenue report',
        });
      }
    }),

    budgetUtilization: protectedProcedure
      .input(budgetUtilizationSchema)
      .query(async ({ input }) => {
        try {
          const utilization = await financialService.getBudgetUtilization(
            input.departmentId,
            input.fiscalYear
          );
          if (!utilization) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Budget not found',
            });
          }
          return utilization;
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to generate budget utilization report',
          });
        }
      }),

    costAnalysis: protectedProcedure
      .input(z.object({ costCenterId: z.string().cuid() }))
      .query(async ({ input }) => {
        try {
          const analysis = await financialService.getCostAnalysis(input.costCenterId);
          if (!analysis) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Cost center not found',
            });
          }
          return analysis;
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to generate cost analysis',
          });
        }
      }),

    departmentChargebacks: protectedProcedure
      .input(
        z.object({
          departmentId: z.string(),
          startDate: z.coerce.date(),
          endDate: z.coerce.date(),
        })
      )
      .query(async ({ input }) => {
        try {
          return await financialService.getDepartmentChargebacks(
            input.departmentId,
            input.startDate,
            input.endDate
          );
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to generate chargeback report',
          });
        }
      }),
  }),

  /**
   * UTILITY PROCEDURES
   */
  checkOverdueInvoices: protectedProcedure.mutation(async () => {
    try {
      return await invoiceService.checkAndUpdateOverdue();
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to check overdue invoices',
      });
    }
  }),
});
