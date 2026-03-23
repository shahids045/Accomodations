'use client';

/**
 * Invoice Card Component
 * Compact invoice display card for list views
 */

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FileText, Eye } from 'lucide-react';
import Link from 'next/link';

interface InvoiceCardProps {
  id: string;
  invoiceNumber: string;
  bookingRef: string;
  guestName: string;
  amount: number;
  status: 'DRAFT' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  dueDate: Date | string;
  createdAt: Date | string;
}

const statusColors = {
  DRAFT: 'bg-slate-600 text-slate-50',
  SENT: 'bg-blue-600 text-slate-50',
  PARTIALLY_PAID: 'bg-amber-600 text-slate-50',
  PAID: 'bg-green-600 text-slate-50',
  OVERDUE: 'bg-red-600 text-slate-50',
  CANCELLED: 'bg-slate-700 text-slate-50',
};

export function InvoiceCard({
  id,
  invoiceNumber,
  bookingRef,
  guestName,
  amount,
  status,
  dueDate,
  createdAt,
}: InvoiceCardProps) {
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
  };

  const isOverdue =
    status !== 'PAID' && status !== 'CANCELLED' && new Date(dueDate) < new Date();

  return (
    <Card className="bg-slate-800 border-slate-700 p-4 hover:border-green-500 transition-colors cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-green-500" />
          <div>
            <p className="font-semibold text-slate-50">{invoiceNumber}</p>
            <p className="text-xs text-slate-400">{bookingRef}</p>
          </div>
        </div>
        <Badge className={statusColors[status]}>{status}</Badge>
      </div>

      <div className="space-y-2 mb-4 text-sm">
        <p className="text-slate-300">
          <span className="text-slate-400">Guest:</span> {guestName}
        </p>
        <p className="text-slate-300">
          <span className="text-slate-400">Amount:</span> ${amount.toFixed(2)}
        </p>
        <p className={`text-sm ${isOverdue ? 'text-red-400' : 'text-slate-400'}`}>
          <span className={isOverdue ? 'font-semibold' : ''}>
            Due: {formatDate(dueDate)}
            {isOverdue && ' (OVERDUE)'}
          </span>
        </p>
      </div>

      <Button asChild size="sm" variant="ghost" className="text-green-500 hover:text-green-400 hover:bg-slate-700 w-full">
        <Link href={`/finance/invoices/${id}`} className="flex items-center justify-center gap-2">
          <Eye className="w-4 h-4" />
          View Invoice
        </Link>
      </Button>
    </Card>
  );
}
