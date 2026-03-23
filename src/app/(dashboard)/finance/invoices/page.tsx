/**
 * Invoice List Page
 * DataTable with filters and bulk actions
 */

'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Download, Send } from 'lucide-react';
import Link from 'next/link';

interface Invoice {
  id: string;
  invoiceNumber: string;
  bookingRef: string;
  guestName: string;
  amount: number;
  status: 'DRAFT' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  dueDate: string;
  createdAt: string;
}

const mockInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2026-00012',
    bookingRef: 'BK-001234',
    guestName: 'John Smith',
    amount: 1250,
    status: 'PAID',
    dueDate: '2026-03-15',
    createdAt: '2026-02-28',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2026-00011',
    bookingRef: 'BK-001233',
    guestName: 'Sarah Johnson',
    amount: 850,
    status: 'SENT',
    dueDate: '2026-04-10',
    createdAt: '2026-03-12',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2026-00010',
    bookingRef: 'BK-001232',
    guestName: 'Michael Chen',
    amount: 2100,
    status: 'PARTIALLY_PAID',
    dueDate: '2026-03-20',
    createdAt: '2026-03-05',
  },
  {
    id: '4',
    invoiceNumber: 'INV-2026-00009',
    bookingRef: 'BK-001231',
    guestName: 'Emma Davis',
    amount: 950,
    status: 'OVERDUE',
    dueDate: '2026-02-28',
    createdAt: '2026-02-15',
  },
];

const statusColors = {
  DRAFT: 'bg-slate-700 text-slate-200',
  SENT: 'bg-blue-900/40 text-blue-300',
  PARTIALLY_PAID: 'bg-amber-900/40 text-amber-300',
  PAID: 'bg-green-900/40 text-green-300',
  OVERDUE: 'bg-red-900/40 text-red-300',
  CANCELLED: 'bg-slate-600 text-slate-300',
};

export default function InvoicesPage() {
  const [invoices] = useState<Invoice[]>(mockInvoices);
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredInvoices = invoices.filter(inv => {
    const matchesStatus = !filterStatus || inv.status === filterStatus;
    const matchesSearch =
      !searchQuery ||
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.bookingRef.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const toggleInvoice = (id: string) => {
    setSelectedInvoices(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setSelectedInvoices(
      selectedInvoices.length === filteredInvoices.length
        ? []
        : filteredInvoices.map(i => i.id)
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-50 mb-2">Invoices</h1>
          <p className="text-slate-400">Manage and track all invoices</p>
        </div>
        <Button asChild className="bg-green-600 hover:bg-green-700 text-white">
          <Link href="/finance/invoices/new" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Invoice
          </Link>
        </Button>
      </div>

      {/* Filters and Search */}
      <Card className="bg-slate-800 border-slate-700 p-4">
        <div className="flex flex-col gap-4">
          <div className="flex gap-3">
            <Input
              placeholder="Search by invoice #, guest, or booking ref..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-slate-700 border-slate-600 text-slate-50 placeholder:text-slate-500"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilterStatus('')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                filterStatus === ''
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              All
            </button>
            {['DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED'].map(
              status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    filterStatus === status
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedInvoices.length > 0 && (
        <Card className="bg-blue-900/20 border-blue-700/40 p-4 flex items-center justify-between">
          <p className="text-blue-300">{selectedInvoices.length} selected</p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/30"
            >
              <Send className="w-4 h-4 mr-1" />
              Send Reminder
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/30"
            >
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
          </div>
        </Card>
      )}

      {/* Invoices Table */}
      <Card className="bg-slate-800 border-slate-700 p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left py-3 px-4 font-semibold text-slate-400 w-8">
                <input
                  type="checkbox"
                  checked={selectedInvoices.length === filteredInvoices.length}
                  onChange={toggleAll}
                  className="rounded cursor-pointer"
                />
              </th>
              <th className="text-left py-3 px-4 font-semibold text-slate-400">Invoice #</th>
              <th className="text-left py-3 px-4 font-semibold text-slate-400">Booking Ref</th>
              <th className="text-left py-3 px-4 font-semibold text-slate-400">Guest</th>
              <th className="text-right py-3 px-4 font-semibold text-slate-400">Amount</th>
              <th className="text-left py-3 px-4 font-semibold text-slate-400">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-slate-400">Due Date</th>
              <th className="text-left py-3 px-4 font-semibold text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map(invoice => (
              <tr
                key={invoice.id}
                className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
              >
                <td className="py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedInvoices.includes(invoice.id)}
                    onChange={() => toggleInvoice(invoice.id)}
                    className="rounded cursor-pointer"
                  />
                </td>
                <td className="py-3 px-4 text-slate-50 font-medium cursor-pointer hover:text-green-500">
                  <Link href={`/finance/invoices/${invoice.id}`}>
                    {invoice.invoiceNumber}
                  </Link>
                </td>
                <td className="py-3 px-4 text-slate-400">{invoice.bookingRef}</td>
                <td className="py-3 px-4 text-slate-300">{invoice.guestName}</td>
                <td className="py-3 px-4 text-slate-50 font-semibold text-right">
                  ${invoice.amount.toFixed(2)}
                </td>
                <td className="py-3 px-4">
                  <span className={`${statusColors[invoice.status]} px-2 py-1 rounded text-xs font-medium`}>
                    {invoice.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-slate-400 text-sm">
                  {new Date(invoice.dueDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: '2-digit',
                  })}
                </td>
                <td className="py-3 px-4">
                  <Link
                    href={`/finance/invoices/${invoice.id}`}
                    className="text-green-500 hover:text-green-400 font-medium text-xs cursor-pointer transition-colors"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredInvoices.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-400">No invoices found</p>
          </div>
        )}
      </Card>
    </div>
  );
}
