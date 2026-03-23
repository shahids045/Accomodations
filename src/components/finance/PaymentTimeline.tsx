'use client';

/**
 * Payment Timeline Component
 * Timeline visualization of payments for a booking/invoice
 */

import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface Payment {
  id: string;
  amount: number;
  status: string;
  date: Date | string;
  method?: string;
  transactionId?: string;
}

interface PaymentTimelineProps {
  payments: Payment[];
  invoiceTotal: number;
}

export function PaymentTimeline({ payments, invoiceTotal }: PaymentTimelineProps) {
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'PENDING':
        return <Clock className="w-5 h-5 text-amber-500" />;
      case 'FAILED':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const remaining = Math.max(0, invoiceTotal - totalPaid);

  return (
    <div className="space-y-4">
      {/* Payment Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
          <p className="text-xs text-slate-400 mb-1">Total Paid</p>
          <p className="text-lg font-semibold text-green-500">${totalPaid.toFixed(2)}</p>
        </div>
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
          <p className="text-xs text-slate-400 mb-1">Invoice Total</p>
          <p className="text-lg font-semibold text-slate-50">${invoiceTotal.toFixed(2)}</p>
        </div>
        <div className={`rounded-lg p-3 border ${remaining > 0 ? 'bg-red-900/20 border-red-700' : 'bg-green-900/20 border-green-700'}`}>
          <p className="text-xs text-slate-400 mb-1">Outstanding</p>
          <p className={`text-lg font-semibold ${remaining > 0 ? 'text-red-500' : 'text-green-500'}`}>
            ${remaining.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Timeline */}
      {payments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-400">No payments recorded yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((payment, index) => (
            <div key={payment.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                {getStatusIcon(payment.status)}
                {index < payments.length - 1 && (
                  <div className="w-0.5 h-12 bg-slate-700 my-2" />
                )}
              </div>
              <div className="flex-1 pb-3">
                <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-slate-50">${payment.amount.toFixed(2)}</p>
                      <p className="text-xs text-slate-400">
                        {formatDate(payment.date)}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      payment.status === 'COMPLETED'
                        ? 'bg-green-900 text-green-200'
                        : payment.status === 'PENDING'
                          ? 'bg-amber-900 text-amber-200'
                          : 'bg-red-900 text-red-200'
                    }`}>
                      {payment.status}
                    </span>
                  </div>
                  {payment.method && (
                    <p className="text-xs text-slate-400">Method: {payment.method}</p>
                  )}
                  {payment.transactionId && (
                    <p className="text-xs text-slate-500 truncate">ID: {payment.transactionId}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
