/**
 * Invoice Detail Page
 * Display invoice with line items, tax breakdown, and payment history
 */

'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Send, Check, X, Download } from 'lucide-react';
import { PaymentTimeline } from '@/components/finance/PaymentTimeline';

interface InvoiceDetailPageProps {
  params: { id: string };
}

// Mock data - replace with actual API calls
const mockInvoice = {
  id: '1',
  invoiceNumber: 'INV-2026-00012',
  status: 'PAID',
  createdAt: new Date('2026-02-28'),
  dueDate: new Date('2026-03-30'),
  paidDate: new Date('2026-03-15'),
  booking: {
    id: 'BK-001234',
    guestName: 'John Smith',
    guestEmail: 'john@example.com',
    propertyName: 'Downtown Hotel',
    roomName: 'Suite 1205',
    checkIn: new Date('2026-03-05'),
    checkOut: new Date('2026-03-08'),
  },
  lineItems: [
    {
      description: 'Suite accommodation (3 nights)',
      quantity: 3,
      unitPrice: 350,
      total: 1050,
    },
  ],
  subtotal: 1050,
  taxAmount: 105,
  discountAmount: 0,
  totalAmount: 1155,
  payments: [
    {
      id: 'P-001',
      amount: 1155,
      status: 'COMPLETED',
      date: new Date('2026-03-15'),
      method: 'Credit Card',
      transactionId: 'txn_abc123xyz789',
    },
  ],
};

export default function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  const invoice = mockInvoice;
  const daysOverdue = invoice.status === 'OVERDUE'
    ? Math.floor((new Date().getTime() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const statusColors = {
    DRAFT: 'bg-slate-700 text-slate-200',
    SENT: 'bg-blue-900/40 text-blue-300',
    PARTIALLY_PAID: 'bg-amber-900/40 text-amber-300',
    PAID: 'bg-green-900/40 text-green-300',
    OVERDUE: 'bg-red-900/40 text-red-300',
    CANCELLED: 'bg-slate-600 text-slate-300',
  };

  return (
    <div className="space-y-6">
      {/* Back and Actions */}
      <div className="flex items-center justify-between">
        <a href="/finance/invoices" className="text-green-500 hover:text-green-400 text-sm font-medium cursor-pointer">
          ← Back to Invoices
        </a>
        <div className="flex gap-2">
          {invoice.status === 'DRAFT' && (
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
              <Send className="w-4 h-4" />
              Send Invoice
            </Button>
          )}
          {invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' && (
            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2">
              <Check className="w-4 h-4" />
              Mark Paid
            </Button>
          )}
          {invoice.status !== 'CANCELLED' && invoice.status !== 'PAID' && (
            <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-400 hover:bg-red-900/20 flex items-center gap-2">
              <X className="w-4 h-4" />
              Void
            </Button>
          )}
          <Button size="sm" variant="ghost" className="text-slate-400 hover:text-slate-300 flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Invoice Header */}
      <Card className="bg-slate-800 border-slate-700 p-8">
        <div className="grid grid-cols-2 gap-8 mb-8">
          {/* Left side - Invoice info */}
          <div>
            <p className="text-slate-400 text-sm mb-1">Invoice Number</p>
            <h1 className="text-3xl font-bold text-slate-50 mb-6">{invoice.invoiceNumber}</h1>

            <div className="space-y-4">
              <div>
                <p className="text-slate-400 text-xs">Issued</p>
                <p className="text-slate-50 font-medium">
                  {invoice.createdAt.toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Due Date</p>
                <p className="text-slate-50 font-medium">
                  {invoice.dueDate.toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Right side - Guest and property info */}
          <div>
            <div className="mb-6">
              <p className="text-slate-400 text-xs mb-1">Bill To</p>
              <p className="text-slate-50 font-semibold">{invoice.booking.guestName}</p>
              <p className="text-slate-400 text-sm">{invoice.booking.guestEmail}</p>
            </div>

            <div className="mb-6">
              <p className="text-slate-400 text-xs mb-1">Property</p>
              <p className="text-slate-50 font-semibold">{invoice.booking.propertyName}</p>
              <p className="text-slate-400 text-sm">{invoice.booking.roomName}</p>
            </div>

            <div className="mb-6">
              <p className="text-slate-400 text-xs mb-1">Stay Dates</p>
              <p className="text-slate-50 font-semibold">
                {invoice.booking.checkIn.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} -{' '}
                {invoice.booking.checkOut.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>

            <div>
              <span className={`${statusColors[invoice.status as keyof typeof statusColors]} px-3 py-1.5 rounded-lg text-sm font-semibold`}>
                {invoice.status}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Line Items and Totals */}
      <div className="grid grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-50 mb-6">Line Items</h2>

            <div className="space-y-4">
              <div className="flex justify-between text-sm mb-4 pb-4 border-b border-slate-700">
                <p className="text-slate-400 flex-1">Description</p>
                <p className="text-slate-400 w-24 text-center">Qty</p>
                <p className="text-slate-400 w-32 text-right">Unit Price</p>
                <p className="text-slate-400 w-32 text-right">Total</p>
              </div>

              {invoice.lineItems.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm">
                  <p className="text-slate-50 flex-1">{item.description}</p>
                  <p className="text-slate-300 w-24 text-center">{item.quantity}</p>
                  <p className="text-slate-300 w-32 text-right">${item.unitPrice.toFixed(2)}</p>
                  <p className="text-slate-50 font-semibold w-32 text-right">${item.total.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Tax and Total Summary */}
        <div>
          <Card className="bg-slate-800 border-slate-700 p-6 sticky top-6">
            <h2 className="text-lg font-semibold text-slate-50 mb-6">Summary</h2>

            <div className="space-y-3 mb-6 pb-6 border-b border-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-400">Subtotal</span>
                <span className="text-slate-50">${invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tax (10%)</span>
                <span className="text-slate-50">${invoice.taxAmount.toFixed(2)}</span>
              </div>
              {invoice.discountAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Discount</span>
                  <span className="text-green-500">-${invoice.discountAmount.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between mb-6">
              <span className="text-lg font-semibold text-slate-50">Total</span>
              <span className="text-2xl font-bold text-green-500">${invoice.totalAmount.toFixed(2)}</span>
            </div>

            {invoice.status === 'PAID' && invoice.paidDate && (
              <div className="bg-green-900/20 border border-green-700/40 rounded-lg p-3 text-center">
                <p className="text-green-300 text-xs mb-1">Paid on</p>
                <p className="text-green-200 font-semibold text-sm">
                  {invoice.paidDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Payment Timeline */}
      <Card className="bg-slate-800 border-slate-700 p-6">
        <h2 className="text-lg font-semibold text-slate-50 mb-6">Payment History</h2>
        <PaymentTimeline payments={invoice.payments} invoiceTotal={invoice.totalAmount} />
      </Card>
    </div>
  );
}
