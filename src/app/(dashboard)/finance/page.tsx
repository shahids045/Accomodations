/**
 * Financial Dashboard
 * Main financial overview with key metrics and recent data
 */

import { Card } from '@/components/ui/card';
import { DollarSign, FileText, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  subtext?: string;
  href?: string;
}

function StatsCard({ label, value, icon, subtext, href }: StatsCardProps) {
  const content = (
    <Card className="bg-slate-800 border-slate-700 p-6 hover:border-green-500 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm font-medium mb-2">{label}</p>
          <p className="text-3xl font-bold text-slate-50 mb-1">{value}</p>
          {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
        </div>
        <div className="text-green-500/40">{icon}</div>
      </div>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block cursor-pointer">
        {content}
      </Link>
    );
  }
  return content;
}

export default function FinanceDashboard() {
  // Mock data - replace with actual data from API
  const totalRevenue = 125400;
  const thisMonthRevenue = 12800;
  const outstandingBalance = 8950;
  const overdueBudgets = 2;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-50 mb-2">Financial Management</h1>
        <p className="text-slate-400">Monitor revenue, budgets, invoices, and payments</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total Revenue"
          value={`$${(totalRevenue / 1000).toFixed(1)}k`}
          icon={<TrendingUp className="w-8 h-8" />}
          subtext="All time"
          href="/finance/reports"
        />
        <StatsCard
          label="This Month"
          value={`$${thisMonthRevenue.toLocaleString()}`}
          icon={<DollarSign className="w-8 h-8" />}
          subtext="YTD compared"
          href="/finance/reports"
        />
        <StatsCard
          label="Outstanding"
          value={`$${outstandingBalance.toLocaleString()}`}
          icon={<AlertCircle className="w-8 h-8" />}
          subtext="Unpaid invoices"
          href="/finance/invoices"
        />
        <StatsCard
          label="Invoices"
          value="24"
          icon={<FileText className="w-8 h-8" />}
          subtext="This month"
          href="/finance/invoices"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Budget Utilization */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-slate-50 mb-6">Budget Utilization</h2>
            <div className="space-y-4">
              {/* Department 1 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 font-medium">Operations</span>
                  <span className="text-sm text-slate-400">$45,200 / $50,000</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-green-600 to-green-500 h-3 rounded-full" style={{ width: '90.4%' }} />
                </div>
              </div>

              {/* Department 2 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 font-medium">Marketing</span>
                  <span className="text-sm text-slate-400">$31,500 / $35,000</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-amber-600 to-amber-500 h-3 rounded-full" style={{ width: '90%' }} />
                </div>
              </div>

              {/* Department 3 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 font-medium">IT</span>
                  <span className="text-sm text-slate-400">$28,900 / $30,000</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-red-600 to-red-500 h-3 rounded-full" style={{ width: '96.3%' }} />
                </div>
              </div>

              {/* Department 4 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 font-medium">HR</span>
                  <span className="text-sm text-slate-400">$12,400 / $25,000</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-green-600 to-green-500 h-3 rounded-full" style={{ width: '49.6%' }} />
                </div>
              </div>
            </div>

            <Link
              href="/finance/budgets"
              className="mt-6 inline-block text-green-500 hover:text-green-400 text-sm font-medium transition-colors cursor-pointer"
            >
              View All Budgets →
            </Link>
          </Card>
        </div>

        {/* Payment Status Breakdown */}
        <div>
          <Card className="bg-slate-800 border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-slate-50 mb-6">Invoice Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Draft</span>
                <span className="bg-slate-700 text-slate-50 px-3 py-1 rounded-full text-sm font-medium">3</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Sent</span>
                <span className="bg-blue-900/40 text-blue-300 px-3 py-1 rounded-full text-sm font-medium">8</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Partially Paid</span>
                <span className="bg-amber-900/40 text-amber-300 px-3 py-1 rounded-full text-sm font-medium">5</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Paid</span>
                <span className="bg-green-900/40 text-green-300 px-3 py-1 rounded-full text-sm font-medium">18</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Overdue</span>
                <span className="bg-red-900/40 text-red-300 px-3 py-1 rounded-full text-sm font-medium">2</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Cancelled</span>
                <span className="bg-slate-600 text-slate-300 px-3 py-1 rounded-full text-sm font-medium">1</span>
              </div>
            </div>

            <Link
              href="/finance/invoices"
              className="mt-6 inline-block text-green-500 hover:text-green-400 text-sm font-medium transition-colors cursor-pointer"
            >
              View Invoices →
            </Link>
          </Card>
        </div>
      </div>

      {/* Recent Invoices */}
      <Card className="bg-slate-800 border-slate-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-50">Recent Invoices</h2>
          <Link
            href="/finance/invoices"
            className="text-green-500 hover:text-green-400 text-sm font-medium transition-colors cursor-pointer"
          >
            View All →
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 font-semibold text-slate-400">Invoice #</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-400">Guest</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-400">Amount</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-400">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-400">Due Date</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-700/50 hover:bg-slate-700/30">
                <td className="py-3 px-4 text-slate-50">INV-2026-00012</td>
                <td className="py-3 px-4 text-slate-300">John Smith</td>
                <td className="py-3 px-4 text-slate-300">$1,250.00</td>
                <td className="py-3 px-4">
                  <span className="bg-green-900/40 text-green-300 px-2 py-1 rounded text-xs font-medium">PAID</span>
                </td>
                <td className="py-3 px-4 text-slate-400">2026-03-15</td>
              </tr>
              <tr className="border-b border-slate-700/50 hover:bg-slate-700/30">
                <td className="py-3 px-4 text-slate-50">INV-2026-00011</td>
                <td className="py-3 px-4 text-slate-300">Sarah Johnson</td>
                <td className="py-3 px-4 text-slate-300">$850.00</td>
                <td className="py-3 px-4">
                  <span className="bg-blue-900/40 text-blue-300 px-2 py-1 rounded text-xs font-medium">SENT</span>
                </td>
                <td className="py-3 px-4 text-slate-400">2026-04-10</td>
              </tr>
              <tr className="border-b border-slate-700/50 hover:bg-slate-700/30">
                <td className="py-3 px-4 text-slate-50">INV-2026-00010</td>
                <td className="py-3 px-4 text-slate-300">Michael Chen</td>
                <td className="py-3 px-4 text-slate-300">$2,100.00</td>
                <td className="py-3 px-4">
                  <span className="bg-amber-900/40 text-amber-300 px-2 py-1 rounded text-xs font-medium">PARTIALLY_PAID</span>
                </td>
                <td className="py-3 px-4 text-slate-400">2026-03-20</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
