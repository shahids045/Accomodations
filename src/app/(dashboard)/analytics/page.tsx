'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { WidgetCard } from '@/components/analytics/WidgetCard';
import { OccupancyGauge } from '@/components/analytics/OccupancyGauge';
import { TrendChart } from '@/components/analytics/TrendChart';
import { Plus, Settings } from 'lucide-react';

/**
 * Analytics Dashboard
 * Display configurable analytics widgets and KPIs
 */
export default function AnalyticsPage() {
  const [startDate, setStartDate] = useState<string>(
    new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Fetch dashboards
  const { data: dashboards, isLoading } = useQuery({
    queryKey: ['dashboards.list'],
    queryFn: () => api.reporting['dashboard.list'].query(),
  });

  // Get or create default dashboard
  const defaultDashboard = dashboards?.[0];

  const widgets = [
    {
      id: 'occupancy-rate',
      type: 'stat_card',
      title: 'Current Occupancy Rate',
      value: '68%',
      change: '+5% from last week',
      icon: '📊',
    },
    {
      id: 'revenue-trend',
      type: 'line_chart',
      title: 'Revenue Trend',
      dataPoints: [
        { date: 'Jan 1', value: 4000 },
        { date: 'Jan 8', value: 3000 },
        { date: 'Jan 15', value: 5000 },
        { date: 'Jan 22', value: 4500 },
      ],
    },
    {
      id: 'booking-volume',
      type: 'bar_chart',
      title: 'Booking Volume',
      dataPoints: [
        { label: 'Mon', value: 12 },
        { label: 'Tue', value: 15 },
        { label: 'Wed', value: 10 },
        { label: 'Thu', value: 18 },
        { label: 'Fri', value: 22 },
      ],
    },
    {
      id: 'guest-ratings',
      type: 'stat_card',
      title: 'Avg Guest Rating',
      value: '4.5/5',
      change: 'Based on 128 reviews',
      icon: '⭐',
    },
    {
      id: 'maintenance-costs',
      type: 'pie_chart',
      title: 'Maintenance Costs',
      dataPoints: [
        { label: 'Plumbing', value: 35 },
        { label: 'HVAC', value: 28 },
        { label: 'Electrical', value: 20 },
        { label: 'General', value: 17 },
      ],
    },
    {
      id: 'occupancy-gauge',
      type: 'gauge',
      title: 'Room Occupancy',
      value: 68,
      total: 100,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {defaultDashboard?.name || 'Dashboard Overview'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Configure
          </Button>
          <Button size="sm" asChild>
            <a href="/analytics/dashboards">
              <Plus className="w-4 h-4 mr-2" />
              New Dashboard
            </a>
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card className="p-4">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-900"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-900"
            />
          </div>
          <Button>Apply</Button>
        </div>
      </Card>

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Occupancy Rate */}
        <WidgetCard title="Current Occupancy Rate" className="md:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-4xl font-bold">68%</div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">+5% from last week</p>
            </div>
            <div className="text-5xl">📊</div>
          </div>
        </WidgetCard>

        {/* Revenue Trend */}
        <WidgetCard title="Revenue Trend (Last 30 Days)" className="md:col-span-2">
          <div className="h-48">
            <TrendChart
              data={[
                { period: 'Jan 1', value: 4000 },
                { period: 'Jan 8', value: 3500 },
                { period: 'Jan 15', value: 5200 },
                { period: 'Jan 22', value: 4800 },
                { period: 'Jan 29', value: 6100 },
              ]}
              type="line"
            />
          </div>
        </WidgetCard>

        {/* Booking Volume */}
        <WidgetCard title="Weekly Booking Volume" className="md:col-span-2">
          <div className="h-48">
            <TrendChart
              data={[
                { period: 'Mon', value: 12 },
                { period: 'Tue', value: 15 },
                { period: 'Wed', value: 10 },
                { period: 'Thu', value: 18 },
                { period: 'Fri', value: 22 },
              ]}
              type="bar"
            />
          </div>
        </WidgetCard>

        {/* Guest Ratings */}
        <WidgetCard title="Avg Guest Rating" className="md:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-4xl font-bold">4.5</div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Based on 128 reviews</p>
            </div>
            <div className="text-5xl">⭐</div>
          </div>
        </WidgetCard>

        {/* Maintenance Costs Breakdown */}
        <WidgetCard title="Maintenance Costs Breakdown" className="md:col-span-1">
          <div className="space-y-2">
            {[
              { label: 'Plumbing', value: 35, color: 'bg-blue-500' },
              { label: 'HVAC', value: 28, color: 'bg-green-500' },
              { label: 'Electrical', value: 20, color: 'bg-yellow-500' },
              { label: 'General', value: 17, color: 'bg-red-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${item.color}`} />
                <span className="text-sm">{item.label}</span>
                <span className="ml-auto text-sm font-semibold">{item.value}%</span>
              </div>
            ))}
          </div>
        </WidgetCard>

        {/* Occupancy Gauge */}
        <WidgetCard title="Room Occupancy Rate" className="md:col-span-1">
          <div className="flex items-center justify-center h-40">
            <OccupancyGauge value={68} max={100} />
          </div>
        </WidgetCard>
      </div>

      {/* Quick Actions */}
      <Card className="p-4">
        <h3 className="font-semibold mb-3">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <Button variant="outline" asChild className="w-full justify-start">
            <a href="/reports/builder">Generate New Report</a>
          </Button>
          <Button variant="outline" asChild className="w-full justify-start">
            <a href="/analytics/audit-trail">View Audit Trail</a>
          </Button>
          <Button variant="outline" asChild className="w-full justify-start">
            <a href="/analytics/dashboards">Manage Dashboards</a>
          </Button>
        </div>
      </Card>
    </div>
  );
}
