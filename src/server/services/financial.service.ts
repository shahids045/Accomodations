/**
 * Financial Service Layer
 *
 * Handles all business logic for financial management including:
 * - Budget creation and management by department/fiscal year
 * - Invoice generation and lifecycle management
 * - Cost center operations and expense allocation
 * - Payment reconciliation and outstanding balance calculations
 * - Financial reporting and analytics
 * - Department charge-back calculations
 */

import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

/**
 * Budget creation input
 */
export interface CreateBudgetInput {
  departmentId: string;
  fiscalYear: number;
  totalBudget: number;
  allocatedBudget: number;
  currency?: string;
}

/**
 * Budget update input
 */
export interface UpdateBudgetInput {
  totalBudget?: number;
  allocatedBudget?: number;
  spentBudget?: number;
}

/**
 * Invoice line item
 */
export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

/**
 * Create invoice from booking input
 */
export interface CreateInvoiceFromBookingInput {
  bookingId: string;
  daysUntilDue?: number;
  taxRate?: number;
  discountAmount?: number;
}

/**
 * Invoice list filter
 */
export interface InvoiceFilter {
  status?: string;
  bookingId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  page?: number;
  limit?: number;
}

/**
 * Cost center creation input
 */
export interface CreateCostCenterInput {
  code: string;
  name: string;
  department: string;
  managerId?: string;
}

/**
 * Payment reconciliation result
 */
export interface ReconciliationResult {
  invoiceId: string;
  matchedPayments: string[];
  remainingBalance: number;
  isReconciled: boolean;
}

/**
 * Financial report data
 */
export interface RevenueData {
  period: string;
  revenue: number;
  bookings: number;
  averageValue: number;
}

/**
 * Budget utilization report
 */
export interface BudgetUtilizationData {
  departmentId: string;
  department: string;
  totalBudget: number;
  spent: number;
  allocated: number;
  remaining: number;
  utilization: number;
  percentageUsed: number;
}

/**
 * Cost analysis report
 */
export interface CostAnalysisData {
  costCenterId: string;
  costCenter: string;
  department: string;
  totalExpenses: number;
  averageExpense: number;
  transactionCount: number;
}

export const financialService = {
  /**
   * BUDGET MANAGEMENT
   */

  async createBudget(input: CreateBudgetInput) {
    return prisma.budget.create({
      data: {
        departmentId: input.departmentId,
        fiscalYear: input.fiscalYear,
        totalBudget: input.totalBudget,
        allocatedBudget: input.allocatedBudget,
        currency: input.currency || 'USD',
      },
    });
  },

  async updateBudget(budgetId: string, input: UpdateBudgetInput) {
    return prisma.budget.update({
      where: { id: budgetId },
      data: input,
    });
  },

  async getBudgetById(budgetId: string) {
    return prisma.budget.findUnique({
      where: { id: budgetId },
    });
  },

  async getBudgetByDepartmentAndYear(departmentId: string, fiscalYear: number) {
    return prisma.budget.findUnique({
      where: {
        departmentId_fiscalYear: {
          departmentId,
          fiscalYear,
        },
      },
    });
  },

  async listBudgets(
    filters: { departmentId?: string; fiscalYear?: number; page?: number; limit?: number } = {}
  ) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.BudgetWhereInput = {};
    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.fiscalYear) where.fiscalYear = filters.fiscalYear;

    const [budgets, total] = await Promise.all([
      prisma.budget.findMany({
        where,
        skip,
        take: limit,
        orderBy: { fiscalYear: 'desc' },
      }),
      prisma.budget.count({ where }),
    ]);

    return {
      budgets,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  async calculateRemainingBudget(budgetId: string) {
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId },
    });

    if (!budget) return null;

    return {
      remaining: budget.allocatedBudget - budget.spentBudget,
      percentageUsed: (budget.spentBudget / budget.allocatedBudget) * 100,
    };
  },

  /**
   * INVOICE MANAGEMENT
   */

  async createInvoiceFromBooking(input: CreateInvoiceFromBookingInput) {
    const booking = await prisma.booking.findUnique({
      where: { id: input.bookingId },
      include: { room: true },
    });

    if (!booking) throw new Error('Booking not found');

    const lineItems: InvoiceLineItem[] = [
      {
        description: `Room accommodation (${Math.ceil(
          (booking.checkOut.getTime() - booking.checkIn.getTime()) / (1000 * 60 * 60 * 24)
        )} nights)`,
        quantity: 1,
        unitPrice: booking.totalPrice,
        total: booking.totalPrice,
      },
    ];

    const subtotal = booking.totalPrice;
    const taxRate = input.taxRate || 0.1; // 10% default tax
    const taxAmount = subtotal * taxRate;
    const discountAmount = input.discountAmount || 0;
    const totalAmount = subtotal + taxAmount - discountAmount;

    const daysUntilDue = input.daysUntilDue || 30;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + daysUntilDue);

    const invoiceNumber = await this.generateInvoiceNumber();

    return prisma.invoice.create({
      data: {
        bookingId: input.bookingId,
        invoiceNumber,
        lineItems: lineItems as any,
        subtotal,
        taxAmount,
        totalAmount,
        dueDate,
        status: 'DRAFT',
      },
    });
  },

  async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const lastInvoice = await prisma.invoice.findFirst({
      where: {
        invoiceNumber: {
          startsWith: `INV-${year}`,
        },
      },
      orderBy: { invoiceNumber: 'desc' },
    });

    let nextNumber = 1;
    if (lastInvoice) {
      const lastNum = parseInt(lastInvoice.invoiceNumber.split('-')[2] || '0');
      nextNumber = lastNum + 1;
    }

    return `INV-${year}-${String(nextNumber).padStart(5, '0')}`;
  },

  async getInvoiceById(invoiceId: string) {
    return prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        booking: {
          include: {
            user: true,
            room: true,
            property: true,
          },
        },
      },
    });
  },

  async listInvoices(filters: InvoiceFilter = {}) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.InvoiceWhereInput = {};
    if (filters.status) where.status = filters.status;
    if (filters.bookingId) where.bookingId = filters.bookingId;
    if (filters.dateFrom || filters.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt!.gte = filters.dateFrom;
      if (filters.dateTo) where.createdAt!.lte = filters.dateTo;
    }
    if (filters.minAmount || filters.maxAmount) {
      where.totalAmount = {};
      if (filters.minAmount) where.totalAmount!.gte = filters.minAmount;
      if (filters.maxAmount) where.totalAmount!.lte = filters.maxAmount;
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          booking: { include: { user: true } },
        },
      }),
      prisma.invoice.count({ where }),
    ]);

    return {
      invoices,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  async updateInvoiceStatus(invoiceId: string, status: string) {
    const now = new Date();
    const data: any = { status };

    if (status === 'PAID') {
      data.paidDate = now;
    }

    return prisma.invoice.update({
      where: { id: invoiceId },
      data,
    });
  },

  async markInvoicePartiallyPaid(invoiceId: string, paidAmount: number) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) throw new Error('Invoice not found');

    const remaining = invoice.totalAmount - paidAmount;
    const status = remaining <= 0 ? 'PAID' : 'PARTIALLY_PAID';

    return prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status,
        paidDate: remaining <= 0 ? new Date() : invoice.paidDate,
      },
    });
  },

  async detectOverdueInvoices() {
    const now = new Date();
    const overdueInvoices = await prisma.invoice.findMany({
      where: {
        dueDate: { lt: now },
        status: { in: ['SENT', 'PARTIALLY_PAID'] },
      },
    });

    // Update status to OVERDUE
    for (const invoice of overdueInvoices) {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: 'OVERDUE' },
      });
    }

    return overdueInvoices;
  },

  /**
   * COST CENTER MANAGEMENT
   */

  async createCostCenter(input: CreateCostCenterInput) {
    return prisma.costCenter.create({
      data: input,
    });
  },

  async updateCostCenter(costCenterId: string, input: Partial<CreateCostCenterInput>) {
    return prisma.costCenter.update({
      where: { id: costCenterId },
      data: input,
    });
  },

  async getCostCenterById(costCenterId: string) {
    return prisma.costCenter.findUnique({
      where: { id: costCenterId },
      include: { manager: true },
    });
  },

  async getCostCenterByCode(code: string) {
    return prisma.costCenter.findUnique({
      where: { code },
      include: { manager: true },
    });
  },

  async listCostCenters(filters: { department?: string; isActive?: boolean; page?: number; limit?: number } = {}) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.CostCenterWhereInput = {};
    if (filters.department) where.department = filters.department;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const [costCenters, total] = await Promise.all([
      prisma.costCenter.findMany({
        where,
        skip,
        take: limit,
        orderBy: { code: 'asc' },
        include: { manager: true },
      }),
      prisma.costCenter.count({ where }),
    ]);

    return {
      costCenters,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * PAYMENT RECONCILIATION
   */

  async reconcilePayments(invoiceId: string): Promise<ReconciliationResult> {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { booking: true },
    });

    if (!invoice) throw new Error('Invoice not found');

    // Get all payments for the booking
    const payments = await prisma.payment.findMany({
      where: { bookingId: invoice.bookingId },
    });

    const matchedPayments = payments
      .filter(p => p.status === 'COMPLETED' || p.status === 'PENDING')
      .map(p => p.id);

    const totalPaid = payments
      .filter(p => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + p.amount, 0);

    const remainingBalance = invoice.totalAmount - totalPaid;
    const isReconciled = remainingBalance <= 0;

    return {
      invoiceId,
      matchedPayments,
      remainingBalance: Math.max(0, remainingBalance),
      isReconciled,
    };
  },

  async getOutstandingBalance(invoiceId: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        booking: {
          include: {
            payments: true,
          },
        },
      },
    });

    if (!invoice) throw new Error('Invoice not found');

    const totalPaid = invoice.booking.payments
      .filter(p => p.status === 'COMPLETED' || p.status === 'PENDING')
      .reduce((sum, p) => sum + (p.amount - (p.refundAmount || 0)), 0);

    return {
      invoiceTotal: invoice.totalAmount,
      totalPaid,
      outstanding: Math.max(0, invoice.totalAmount - totalPaid),
    };
  },

  /**
   * FINANCIAL REPORTS
   */

  async getRevenueByPeriod(startDate: Date, endDate: Date): Promise<RevenueData[]> {
    const invoices = await prisma.invoice.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: { in: ['PAID', 'PARTIALLY_PAID'] },
      },
      include: {
        booking: true,
      },
    });

    const grouped: { [key: string]: { revenue: number; bookings: number; values: number[] } } = {};

    for (const invoice of invoices) {
      const period = invoice.createdAt.toISOString().split('T')[0]; // YYYY-MM-DD

      if (!grouped[period]) {
        grouped[period] = { revenue: 0, bookings: 0, values: [] };
      }

      grouped[period].revenue += invoice.totalAmount;
      grouped[period].bookings += 1;
      grouped[period].values.push(invoice.totalAmount);
    }

    return Object.entries(grouped).map(([period, data]) => ({
      period,
      revenue: data.revenue,
      bookings: data.bookings,
      averageValue: data.values.length > 0 ? data.revenue / data.values.length : 0,
    }));
  },

  async getBudgetUtilization(departmentId: string, fiscalYear: number): Promise<BudgetUtilizationData | null> {
    const budget = await prisma.budget.findUnique({
      where: {
        departmentId_fiscalYear: {
          departmentId,
          fiscalYear,
        },
      },
    });

    if (!budget) return null;

    return {
      departmentId,
      department: budget.departmentId,
      totalBudget: budget.totalBudget,
      spent: budget.spentBudget,
      allocated: budget.allocatedBudget,
      remaining: budget.allocatedBudget - budget.spentBudget,
      utilization: (budget.spentBudget / budget.allocatedBudget) * 100,
      percentageUsed: (budget.spentBudget / budget.totalBudget) * 100,
    };
  },

  async getCostAnalysis(costCenterId: string): Promise<CostAnalysisData | null> {
    const costCenter = await prisma.costCenter.findUnique({
      where: { id: costCenterId },
    });

    if (!costCenter) return null;

    // In a real scenario, this would aggregate payment data
    // For now, returning a structured response
    return {
      costCenterId,
      costCenter: costCenter.name,
      department: costCenter.department,
      totalExpenses: 0,
      averageExpense: 0,
      transactionCount: 0,
    };
  },

  async getDepartmentChargebacks(departmentId: string, startDate: Date, endDate: Date) {
    const bookings = await prisma.booking.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        user: {
          employeeProfile: {
            department: departmentId,
          },
        },
      },
      include: {
        payments: true,
        invoice: true,
        user: {
          include: {
            employeeProfile: true,
          },
        },
      },
    });

    const chargebacks = bookings.map(booking => ({
      bookingId: booking.id,
      employee: booking.user.name || 'Unknown',
      department: booking.user.employeeProfile?.department,
      amount: booking.totalPrice,
      invoiceNumber: booking.invoice?.invoiceNumber,
      date: booking.createdAt,
    }));

    return {
      department: departmentId,
      period: { startDate, endDate },
      chargebacks,
      totalAmount: chargebacks.reduce((sum, c) => sum + c.amount, 0),
      count: chargebacks.length,
    };
  },
};
