/**
 * Financial Reports Page
 * Report type selector, date range picker, and report display
 */

'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, BarChart3 } from 'lucide-react';
import { RevenueChart } from '@/components/finance/RevenueChart';

type ReportType = 'revenue' | 'occupancy' | 'budget' | 'reconciliation';

const mockRevenueData = [
  { period: '2026-01-01', revenue: 8500, bookings: 5 },
  { period: '2026-01-08', revenue: 12300, bookings: 7 },
  { period: '2026-01-15', revenue: 10200, bookings: 6 },
  { period: '2026-01-22', revenue: 14100, bookings: 8 },
  { period: '2026-01-29', revenue: 9800, bookings: 5 },
  { period: '2026-02-05', revenue: 11600, bookings: 7 },
  { period: '2026-02-12', revenue: 13400, bookings: 8 },
  { period: '2026-02-19', revenue: 10900, bookings: 6 },
];

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>('revenue');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-02-28');
  const [generatedReport, setGeneratedReport] = useState(true);

  const handleGenerateReport = () => {
    setGeneratedReport(true);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-50 mb-2">Financial Reports</h1>
        <p className="text-slate-400">Generate and view financial analytics</p>
      </div>

      {/* Report Controls */}
      <Card className="bg-slate-800 border-slate-700 p-6">
        <h2 className="text-lg font-semibold text-slate-50 mb-6">Report Configuration</h2>

        <div className="space-y-6">
          {/* Report Type Selector */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Report Type</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { value: 'revenue' as ReportType, label: 'Revenue' },
                { value: 'occupancy' as ReportType, label: 'Occupancy Cost' },
                { value: 'budget' as ReportType, label: 'Budget Analysis' },
                { value: 'reconciliation' as ReportType, label: 'Reconciliation' },
              ].map(type => (
                <button
                  key={type.value}
                  onClick={() => setReportType(type.value)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors cursor-pointer ${
                    reportType === type.value
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Date Range</label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 mb-2 block">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-slate-50"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-2 block">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleGenerateReport}
              className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
            >
              <BarChart3 className="w-4 h-4" />
              Generate Report
            </Button>
            <Button
              variant="ghost"
              className="text-slate-400 hover:text-slate-300 hover:bg-slate-700 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export as PDF
            </Button>
          </div>
        </div>
      </Card>

      {/* Report Display */}
      {generatedReport && (
        <Card className="bg-slate-800 border-slate-700 p-6">
          {reportType === 'revenue' && (
            <div>
              <h2 className="text-2xl font-bold text-slate-50 mb-2">Revenue Report</h2>
              <p className="text-slate-400 text-sm mb-6">
                Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
              </p>
              <RevenueChart data={mockRevenueData} title="Weekly Revenue Trends" />
            </div>
          )}

          {reportType === 'occupancy' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-50 mb-2">Occupancy Cost Analysis</h2>
                <p className="text-slate-400 text-sm">
                  Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <p className="text-slate-400 text-sm mb-2">Total Room Nights</p>
                  <p className="text-2xl font-bold text-slate-50">847</p>
                </Card>
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <p className="text-slate-400 text-sm mb-2">Average Occupancy Cost</p>
                  <p className="text-2xl font-bold text-slate-50">$142.30</p>
                </Card>
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <p className="text-slate-400 text-sm mb-2">Total Cost</p>
                  <p className="text-2xl font-bold text-slate-50">$120,528</p>
                </Card>
              </div>

              <div className="bg-slate-700/30 rounded-lg p-4 text-slate-300 text-sm space-y-2">
                <p>Cost breakdown by property type:</p>
                <ul className="space-y-1 ml-4">
                  <li>• Hotels: 45% of total</li>
                  <li>• Apartments: 35% of total</li>
                  <li>• Villas: 20% of total</li>
                </ul>
              </div>
            </div>
          )}

          {reportType === 'budget' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-50 mb-2">Budget Utilization Report</h2>
                <p className="text-slate-400 text-sm">
                  Fiscal Year 2026
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { dept: 'Operations', allocated: 50000, spent: 45200 },
                  { dept: 'Marketing', allocated: 35000, spent: 31500 },
                  { dept: 'IT', allocated: 30000, spent: 28900 },
                  { dept: 'HR', allocated: 25000, spent: 12400 },
                ].map(item => (
                  <div key={item.dept}>
                    <div className="flex justify-between mb-2">
                      <span className="text-slate-50 font-medium">{item.dept}</span>
                      <span className="text-slate-400 text-sm">
                        ${item.spent.toLocaleString()} / ${item.allocated.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-green-600 to-green-500 h-3 rounded-full"
                        style={{ width: `${(item.spent / item.allocated) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reportType === 'reconciliation' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-50 mb-2">Payment Reconciliation Report</h2>
                <p className="text-slate-400 text-sm">
                  Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <p className="text-slate-400 text-xs mb-2">Total Invoiced</p>
                  <p className="text-2xl font-bold text-slate-50">$125,400</p>
                </Card>
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <p className="text-slate-400 text-xs mb-2">Paid</p>
                  <p className="text-2xl font-bold text-green-400">$118,200</p>
                </Card>
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <p className="text-slate-400 text-xs mb-2">Outstanding</p>
                  <p className="text-2xl font-bold text-amber-400">$5,800</p>
                </Card>
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <p className="text-slate-400 text-xs mb-2">Overdue</p>
                  <p className="text-2xl font-bold text-red-400">$1,400</p>
                </Card>
              </div>

              <div className="bg-slate-700/30 rounded-lg p-4 text-slate-300 text-sm">
                <p className="font-semibold mb-2">Reconciliation Summary</p>
                <ul className="space-y-1 text-xs">
                  <li>✓ Fully reconciled invoices: 18</li>
                  <li>• Partially reconciled: 5</li>
                  <li>! Unreconciled: 3</li>
                </ul>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
