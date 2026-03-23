'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Link from 'next/link';
import { ChevronRight, Plus } from 'lucide-react';
import { WorkOrderStatus, WorkOrderPriority, WorkOrderCategory } from '@prisma/client';

/**
 * Work Order List Page
 *
 * Display all work orders with filtering and quick actions
 */
export default function WorkOrdersPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [filters, setFilters] = useState({
    status: undefined as WorkOrderStatus | undefined,
    priority: undefined as WorkOrderPriority | undefined,
    category: undefined as WorkOrderCategory | undefined,
  });

  const { data: workOrders, isLoading } = useQuery({
    queryKey: ['maintenance.workOrder.list', page, limit, filters],
    queryFn: () =>
      api.maintenance.workOrder.list.query({
        page,
        limit,
        status: filters.status,
        priority: filters.priority,
        category: filters.category,
      }),
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const priorityColor: Record<WorkOrderPriority, { bg: string; text: string }> = {
    [WorkOrderPriority.LOW]: { bg: 'bg-slate-100', text: 'text-slate-800' },
    [WorkOrderPriority.MEDIUM]: { bg: 'bg-blue-100', text: 'text-blue-800' },
    [WorkOrderPriority.HIGH]: { bg: 'bg-orange-100', text: 'text-orange-800' },
    [WorkOrderPriority.CRITICAL]: { bg: 'bg-red-100', text: 'text-red-800' },
  };

  const statusColor: Record<WorkOrderStatus, { bg: string; text: string }> = {
    [WorkOrderStatus.OPEN]: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    [WorkOrderStatus.ASSIGNED]: { bg: 'bg-blue-100', text: 'text-blue-800' },
    [WorkOrderStatus.IN_PROGRESS]: { bg: 'bg-purple-100', text: 'text-purple-800' },
    [WorkOrderStatus.ON_HOLD]: { bg: 'bg-gray-100', text: 'text-gray-800' },
    [WorkOrderStatus.COMPLETED]: { bg: 'bg-green-100', text: 'text-green-800' },
    [WorkOrderStatus.CANCELLED]: { bg: 'bg-red-100', text: 'text-red-800' },
  };

  const categoryColor: Record<WorkOrderCategory, string> = {
    [WorkOrderCategory.PLUMBING]: 'bg-cyan-100 text-cyan-800',
    [WorkOrderCategory.ELECTRICAL]: 'bg-yellow-100 text-yellow-800',
    [WorkOrderCategory.HVAC]: 'bg-indigo-100 text-indigo-800',
    [WorkOrderCategory.CLEANING]: 'bg-green-100 text-green-800',
    [WorkOrderCategory.FURNITURE]: 'bg-amber-100 text-amber-800',
    [WorkOrderCategory.GENERAL]: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Work Orders</h1>
          <p className="text-slate-400 mt-2">Manage maintenance and repair requests</p>
        </div>
        <Link href="/maintenance/work-orders/new">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Work Order
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900 border-slate-800 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Select
            value={filters.status || ''}
            onValueChange={(value) =>
              setFilters({ ...filters, status: value ? (value as WorkOrderStatus) : undefined })
            }
          >
            <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              {Object.values(WorkOrderStatus).map((status) => (
                <SelectItem key={status} value={status}>
                  {status.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.priority || ''}
            onValueChange={(value) =>
              setFilters({ ...filters, priority: value ? (value as WorkOrderPriority) : undefined })
            }
          >
            <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Filter by priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Priority</SelectItem>
              {Object.values(WorkOrderPriority).map((priority) => (
                <SelectItem key={priority} value={priority}>
                  {priority}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.category || ''}
            onValueChange={(value) =>
              setFilters({ ...filters, category: value ? (value as WorkOrderCategory) : undefined })
            }
          >
            <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Category</SelectItem>
              {Object.values(WorkOrderCategory).map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => setFilters({ status: undefined, priority: undefined, category: undefined })}
            className="border-slate-700 hover:bg-slate-800"
          >
            Clear Filters
          </Button>
        </div>
      </Card>

      {/* Work Orders Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400">Loading work orders...</div>
        ) : workOrders?.workOrders && workOrders.workOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700 hover:bg-slate-800">
                  <TableHead className="text-slate-300">ID</TableHead>
                  <TableHead className="text-slate-300">Title</TableHead>
                  <TableHead className="text-slate-300">Property</TableHead>
                  <TableHead className="text-slate-300">Category</TableHead>
                  <TableHead className="text-slate-300">Priority</TableHead>
                  <TableHead className="text-slate-300">Status</TableHead>
                  <TableHead className="text-slate-300">Assignee</TableHead>
                  <TableHead className="text-slate-300">Created</TableHead>
                  <TableHead className="text-slate-300"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workOrders.workOrders.map((workOrder: any) => (
                  <TableRow key={workOrder.id} className="border-slate-700 hover:bg-slate-800">
                    <TableCell className="text-slate-300 font-mono text-xs">
                      {workOrder.id.slice(0, 8)}...
                    </TableCell>
                    <TableCell className="text-slate-100 font-medium">
                      {workOrder.title}
                    </TableCell>
                    <TableCell className="text-slate-400">{workOrder.property?.name}</TableCell>
                    <TableCell>
                      <Badge className={categoryColor[workOrder.category]}>
                        {workOrder.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={priorityColor[workOrder.priority].bg + ' ' + priorityColor[workOrder.priority].text}>
                        {workOrder.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColor[workOrder.status].bg + ' ' + statusColor[workOrder.status].text}>
                        {workOrder.status.replace(/_/g, ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-400">
                      {workOrder.assignedTo?.name || 'Unassigned'}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      {formatDate(workOrder.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Link href={`/maintenance/work-orders/${workOrder.id}`}>
                        <ChevronRight className="h-4 w-4 text-slate-500 hover:text-slate-300" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400">No work orders found</div>
        )}

        {/* Pagination */}
        {workOrders && (
          <div className="flex justify-between items-center p-4 border-t border-slate-700">
            <p className="text-sm text-slate-400">
              Page {workOrders.meta.page} of {workOrders.meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="border-slate-700 hover:bg-slate-800"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={!workOrders.meta.hasMore}
                onClick={() => setPage(page + 1)}
                className="border-slate-700 hover:bg-slate-800"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
