'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { WorkOrderCard } from '@/components/maintenance/WorkOrderCard';
import { PriorityBadge } from '@/components/maintenance/PriorityBadge';
import { AlertTriangle, Wrench, ListChecks, Clock } from 'lucide-react';
import Link from 'next/link';

/**
 * Maintenance Dashboard
 *
 * Overview of maintenance operations with key statistics and recent work orders
 */
export default function MaintenancePage() {
  const [selectedProperty] = useState<string>();

  // Fetch statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['maintenance.workOrder.stats', selectedProperty],
    queryFn: () =>
      api.maintenance.workOrder.stats.query({
        propertyId: selectedProperty,
      }),
  });

  // Fetch recent work orders
  const { data: workOrders, isLoading: woLoading } = useQuery({
    queryKey: ['maintenance.workOrder.list', selectedProperty],
    queryFn: () =>
      api.maintenance.workOrder.list.query({
        propertyId: selectedProperty,
        limit: 5,
        page: 1,
      }),
  });

  // Fetch overdue work orders
  const { data: overdueOrders } = useQuery({
    queryKey: ['maintenance.workOrder.overdue', selectedProperty],
    queryFn: () =>
      api.maintenance.workOrder.overdue.query({
        propertyId: selectedProperty,
      }),
  });

  const isLoading = statsLoading || woLoading;

  const priorityBreakdown = stats
    ? Object.entries(stats.totalByPriority || {}).map(([priority, count]) => ({
      priority,
      count: count as number,
    }))
    : [];

  const categoryBreakdown = stats
    ? Object.entries(stats.totalByCategory || {}).map(([category, count]) => ({
      category,
      count: count as number,
    }))
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Maintenance & Facilities</h1>
          <p className="text-slate-400 mt-2">Manage work orders, schedules, and assets</p>
        </div>
        <Link href="/maintenance/work-orders/new">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Wrench className="h-4 w-4 mr-2" />
            New Work Order
          </Button>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Open Orders */}
        <Card className="bg-slate-900 border-slate-800 p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">Open Orders</p>
              <p className="text-3xl font-bold text-slate-100 mt-2">{stats?.totalOpen || 0}</p>
            </div>
            <Wrench className="h-8 w-8 text-blue-500" />
          </div>
        </Card>

        {/* Critical Priority */}
        <Card className="bg-slate-900 border-slate-800 p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">Critical Priority</p>
              <p className="text-3xl font-bold text-slate-100 mt-2">{stats?.criticalCount || 0}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
        </Card>

        {/* Overdue */}
        <Card className="bg-slate-900 border-slate-800 p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">Overdue</p>
              <p className="text-3xl font-bold text-slate-100 mt-2">{overdueOrders?.length || 0}</p>
            </div>
            <Clock className="h-8 w-8 text-orange-500" />
          </div>
        </Card>

        {/* Avg Resolution Time */}
        <Card className="bg-slate-900 border-slate-800 p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">Avg Resolution</p>
              <p className="text-3xl font-bold text-slate-100 mt-2">
                {stats?.averageResolutionTime || 0}
                <span className="text-sm font-normal text-slate-400 ml-1">days</span>
              </p>
            </div>
            <ListChecks className="h-8 w-8 text-green-500" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Breakdown */}
        <Card className="bg-slate-900 border-slate-800 p-6">
          <h3 className="text-lg font-semibold text-slate-100 mb-4">By Priority</h3>
          <div className="space-y-3">
            {priorityBreakdown.length > 0 ? (
              priorityBreakdown.map((item) => (
                <div key={item.priority} className="flex items-center justify-between">
                  <PriorityBadge
                    priority={item.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'}
                    size="sm"
                    showIcon={false}
                  />
                  <span className="text-slate-400 text-sm">{item.count}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-sm">No data available</p>
            )}
          </div>
        </Card>

        {/* Category Breakdown */}
        <Card className="bg-slate-900 border-slate-800 p-6 col-span-2">
          <h3 className="text-lg font-semibold text-slate-100 mb-4">By Category</h3>
          <div className="grid grid-cols-2 gap-4">
            {categoryBreakdown.length > 0 ? (
              categoryBreakdown.map((item) => (
                <div key={item.category} className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm">{item.category}</span>
                  <span className="text-slate-100 font-medium">{item.count}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-sm col-span-2">No data available</p>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Work Orders */}
      <Card className="bg-slate-900 border-slate-800 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-slate-100">Recent Work Orders</h2>
          <Link href="/maintenance/work-orders">
            <Button variant="outline" className="border-slate-700 hover:bg-slate-800">
              View All
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-slate-400">Loading work orders...</div>
        ) : workOrders?.workOrders && workOrders.workOrders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workOrders.workOrders.map((wo) => (
              <Link key={wo.id} href={`/maintenance/work-orders/${wo.id}`}>
                <WorkOrderCard workOrder={wo} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400">No work orders yet</div>
        )}
      </Card>
    </div>
  );
}
