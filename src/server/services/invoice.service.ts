/**
 * Invoice Service Layer
 *
 * Handles invoice-specific operations:
 * - Invoice number generation with proper formatting
 * - Line item calculation from bookings
 * - Tax rules and application
 * - Invoice sending and notifications
 * - Status lifecycle management
 * - Overdue detection and alerts
 */

import { prisma } from '@/lib/prisma';
import { notificationService } from '@/server/services/notification.service';
import type { InvoiceLineItem } from '@/server/services/financial.service';

/**
 * Invoice creation input
 */
export interface CreateInvoiceInput {
  bookingId: string;
  daysUntilDue?: number;
  taxRate?: number;
  discountAmount?: number;
  notes?: string;
}

/**
 * Tax configuration
 */
export interface TaxConfig {
  rate: number;
  description: string;
}

/**
 * Tax rules by region
 */
const TAX_RULES: { [key: string]: TaxConfig } = {
  US: { rate: 0.08, description: 'Sales Tax' },
  CA: { rate: 0.05, description: 'GST' },
  UK: { rate: 0.2, description: 'VAT' },
  EU: { rate: 0.21, description: 'VAT' },
};

export const invoiceService = {
  /**
   * Generate invoice number in format: INV-YYYY-NNNNN
   */
  async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `INV-${year}`;

    const lastInvoice = await prisma.invoice.findFirst({
      where: {
        invoiceNumber: {
          startsWith: prefix,
        },
      },
      orderBy: { invoiceNumber: 'desc' },
    });

    let nextNumber = 1;
    if (lastInvoice) {
      const match = lastInvoice.invoiceNumber.match(/-(\d+)$/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    return `${prefix}-${String(nextNumber).padStart(5, '0')}`;
  },

  /**
   * Calculate line items from booking
   */
  async calculateLineItems(bookingId: string): Promise<{
    items: InvoiceLineItem[];
    subtotal: number;
  }> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        room: true,
        property: true,
      },
    });

    if (!booking) throw new Error('Booking not found');

    const nights = Math.ceil(
      (booking.checkOut.getTime() - booking.checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );

    const roomLineItem: InvoiceLineItem = {
      description: `${booking.room.name} - ${nights} night${nights > 1 ? 's' : ''} (${booking.checkIn.toLocaleDateString()} to ${booking.checkOut.toLocaleDateString()})`,
      quantity: nights,
      unitPrice: booking.room.price,
      total: nights * booking.room.price,
    };

    return {
      items: [roomLineItem],
      subtotal: roomLineItem.total,
    };
  },

  /**
   * Apply tax based on property location
   */
  async calculateTax(subtotal: number, property?: any, customTaxRate?: number): Promise<number> {
    if (customTaxRate !== undefined) {
      return subtotal * customTaxRate;
    }

    // Default to US tax if no property info
    const taxRate = TAX_RULES['US'].rate;
    return subtotal * taxRate;
  },

  /**
   * Get tax configuration
   */
  getTaxConfig(region: string = 'US'): TaxConfig {
    return TAX_RULES[region] || TAX_RULES['US'];
  },

  /**
   * Create invoice from booking with full calculation
   */
  async createFromBooking(input: CreateInvoiceInput) {
    const booking = await prisma.booking.findUnique({
      where: { id: input.bookingId },
      include: {
        room: true,
        property: true,
        user: true,
      },
    });

    if (!booking) throw new Error('Booking not found');

    // Check if invoice already exists
    const existingInvoice = await prisma.invoice.findFirst({
      where: { bookingId: input.bookingId },
    });

    if (existingInvoice) {
      throw new Error('Invoice already exists for this booking');
    }

    // Calculate line items and subtotal
    const { items, subtotal } = await this.calculateLineItems(input.bookingId);

    // Calculate tax
    const taxAmount = await this.calculateTax(subtotal, booking.property, input.taxRate);

    // Apply discount
    const discountAmount = input.discountAmount || 0;

    // Calculate total
    const totalAmount = subtotal + taxAmount - discountAmount;

    // Generate invoice number
    const invoiceNumber = await this.generateInvoiceNumber();

    // Set due date
    const daysUntilDue = input.daysUntilDue || 30;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + daysUntilDue);

    // Create invoice
    const invoice = await prisma.invoice.create({
      data: {
        bookingId: input.bookingId,
        invoiceNumber,
        lineItems: items as any,
        subtotal,
        taxAmount,
        totalAmount,
        dueDate,
        status: 'DRAFT',
      },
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

    return invoice;
  },

  /**
   * Get invoice by ID with full details
   */
  async getById(invoiceId: string) {
    return prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        booking: {
          include: {
            user: true,
            room: true,
            property: true,
            payments: true,
          },
        },
      },
    });
  },

  /**
   * Get invoice by number
   */
  async getByNumber(invoiceNumber: string) {
    return prisma.invoice.findUnique({
      where: { invoiceNumber },
      include: {
        booking: {
          include: {
            user: true,
            room: true,
            property: true,
            payments: true,
          },
        },
      },
    });
  },

  /**
   * List invoices with filters
   */
  async list(filters: {
    status?: string;
    bookingId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    minAmount?: number;
    maxAmount?: number;
    page?: number;
    limit?: number;
  } = {}) {
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 100);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.bookingId) where.bookingId = filters.bookingId;
    if (filters.dateFrom || filters.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = filters.dateFrom;
      if (filters.dateTo) where.createdAt.lte = filters.dateTo;
    }
    if (filters.minAmount !== undefined || filters.maxAmount !== undefined) {
      where.totalAmount = {};
      if (filters.minAmount !== undefined) where.totalAmount.gte = filters.minAmount;
      if (filters.maxAmount !== undefined) where.totalAmount.lte = filters.maxAmount;
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          booking: {
            include: {
              user: true,
              room: true,
              property: true,
            },
          },
        },
      }),
      prisma.invoice.count({ where }),
    ]);

    return {
      invoices,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: page < Math.ceil(total / limit),
      },
    };
  },

  /**
   * Update invoice status
   */
  async updateStatus(invoiceId: string, newStatus: string, notes?: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) throw new Error('Invoice not found');

    const data: any = { status: newStatus };

    // Set paid date if marking as paid
    if (newStatus === 'PAID' && !invoice.paidDate) {
      data.paidDate = new Date();
    }

    const updated = await prisma.invoice.update({
      where: { id: invoiceId },
      data,
      include: {
        booking: {
          include: {
            user: true,
          },
        },
      },
    });

    // Notify relevant parties based on status change
    if (newStatus === 'SENT' && invoice.booking) {
      await this.sendInvoiceNotification(invoiceId);
    }

    return updated;
  },

  /**
   * Send invoice notification
   */
  async sendInvoiceNotification(invoiceId: string) {
    const invoice = await this.getById(invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    // Create notification
    await notificationService.create({
      userId: invoice.booking.user.id,
      type: 'PAYMENT_RECEIVED', // Could be more specific, e.g., INVOICE_SENT
      title: `Invoice ${invoice.invoiceNumber} is ready`,
      message: `Your invoice for $${invoice.totalAmount.toFixed(2)} is due on ${invoice.dueDate.toLocaleDateString()}`,
      actionUrl: `/finance/invoices/${invoiceId}`,
      metadata: {
        invoiceId,
        invoiceNumber: invoice.invoiceNumber,
      },
    });
  },

  /**
   * Send payment reminder for overdue invoice
   */
  async sendPaymentReminder(invoiceId: string) {
    const invoice = await this.getById(invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    const daysOverdue = Math.floor(
      (new Date().getTime() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    await notificationService.create({
      userId: invoice.booking.user.id,
      type: 'REMINDER',
      title: `Payment reminder: Invoice ${invoice.invoiceNumber}`,
      message: `Invoice ${invoice.invoiceNumber} is ${daysOverdue} days overdue. Amount due: $${invoice.totalAmount.toFixed(2)}`,
      actionUrl: `/finance/invoices/${invoiceId}`,
      metadata: {
        invoiceId,
        invoiceNumber: invoice.invoiceNumber,
        daysOverdue,
      },
    });

    return { sent: true, daysOverdue };
  },

  /**
   * Mark invoice as paid
   */
  async markAsPaid(invoiceId: string) {
    return this.updateStatus(invoiceId, 'PAID');
  },

  /**
   * Mark invoice as partially paid
   */
  async markAsPartiallyPaid(invoiceId: string) {
    return this.updateStatus(invoiceId, 'PARTIALLY_PAID');
  },

  /**
   * Void/cancel invoice
   */
  async void(invoiceId: string) {
    return this.updateStatus(invoiceId, 'CANCELLED');
  },

  /**
   * Check and update overdue invoices
   */
  async checkAndUpdateOverdue() {
    const now = new Date();

    // Find invoices that are past due
    const overdueInvoices = await prisma.invoice.findMany({
      where: {
        dueDate: { lt: now },
        status: { in: ['SENT', 'PARTIALLY_PAID'] },
      },
      include: {
        booking: {
          include: {
            user: true,
          },
        },
      },
    });

    // Update statuses and send notifications
    for (const invoice of overdueInvoices) {
      await this.updateStatus(invoice.id, 'OVERDUE');

      // Send overdue notification
      await notificationService.create({
        userId: invoice.booking.user.id,
        type: 'REMINDER',
        title: `Invoice ${invoice.invoiceNumber} is overdue`,
        message: `Your invoice ${invoice.invoiceNumber} for $${invoice.totalAmount.toFixed(2)} is now overdue.`,
        actionUrl: `/finance/invoices/${invoice.id}`,
        metadata: {
          invoiceId: invoice.id,
          isOverdue: true,
        },
      });
    }

    return overdueInvoices;
  },

  /**
   * Get invoice summary for reporting
   */
  async getSummary(invoiceId: string) {
    const invoice = await this.getById(invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    const totalPaid = invoice.booking.payments
      .filter(p => p.status === 'COMPLETED' || p.status === 'PENDING')
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      status: invoice.status,
      subtotal: invoice.subtotal,
      taxAmount: invoice.taxAmount,
      totalAmount: invoice.totalAmount,
      totalPaid,
      outstanding: Math.max(0, invoice.totalAmount - totalPaid),
      dueDate: invoice.dueDate,
      paidDate: invoice.paidDate,
      createdAt: invoice.createdAt,
      booking: {
        id: invoice.booking.id,
        guest: invoice.booking.user.name,
        property: invoice.booking.property.name,
        room: invoice.booking.room.name,
        checkIn: invoice.booking.checkIn,
        checkOut: invoice.booking.checkOut,
      },
    };
  },
};
