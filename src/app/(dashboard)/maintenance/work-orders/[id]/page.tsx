'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatusTimeline } from '@/components/maintenance/StatusTimeline';
import { PriorityBadge } from '@/components/maintenance/PriorityBadge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Wrench, AlertCircle, Clock, DollarSign, CheckCircle } from 'lucide-react';
import { WorkOrderStatus } from '@prisma/client';
import Link from 'next/link';

/**
 * Work Order Detail Page
 *
 * Display full work order details with status timeline, cost tracking, and actions
 */
export default function WorkOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workOrderId = params.id as string;
  const [selectedStatus, setSelectedStatus] = useState<WorkOrderStatus>();
  const [error, setError] = useState<string>('');

  // Fetch work order details
  const { data: workOrder, isLoading, refetch } = useQuery({
    queryKey: ['maintenance.workOrder.getById', workOrderId],
    queryFn: () => api.maintenance.workOrder.getById.query({ id: workOrderId }),
  });

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: (status: WorkOrderStatus) =>
      api.maintenance.workOrder.updateStatus.mutate({
        id: workOrderId,
        status,
      }),
    onSuccess: () => {
      setSelectedStatus(undefined);
      setError('');
      refetch();
    },
    onError: (error: any) => {
      setError(error.message || 'Failed to update status');
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-400">
        Loading work order...
      </div>
    );
  }

  if (!workOrder) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-slate-100">Work Order Not Found</h1>
        <Link href="/maintenance/work-orders">
          <Button className="bg-blue-600 hover:bg-blue-700">Back to Work Orders</Button>
        </Link>
      </div>
    );
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const categoryColors: Record<string, string> = {
    PLUMBING: 'bg-cyan-100 text-cyan-800',
    ELECTRICAL: 'bg-yellow-100 text-yellow-800',
    HVAC: 'bg-indigo-100 text-indigo-800',
    CLEANING: 'bg-green-100 text-green-800',
    FURNITURE: 'bg-amber-100 text-amber-800',
    GENERAL: 'bg-gray-100 text-gray-800',
  };

  const statusColors: Record<string, { bg: string; text: string }> = {
    OPEN: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    ASSIGNED: { bg: 'bg-blue-100', text: 'text-blue-800' },
    IN_PROGRESS: { bg: 'bg-purple-100', text: 'text-purple-800' },
    ON_HOLD: { bg: 'bg-gray-100', text: 'text-gray-800' },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800' },
    CANCELLED: { bg: 'bg-red-100', text: 'text-red-800' },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">{workOrder.title}</h1>
          <p className="text-slate-400 mt-2">#{workOrder.id.slice(0, 8)}</p>
        </div>
        <Link href="/maintenance/work-orders">
          <Button variant="outline" className="border-slate-700 hover:bg-slate-800">
            Back
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-medium">Error</p>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-slate-900 border-slate-800 p-4">
              <p className="text-slate-400 text-sm mb-1">Status</p>
              <Badge className={statusColors[workOrder.status].bg + ' ' + statusColors[workOrder.status].text}>
                {workOrder.status.replace(/_/g, ' ')}
              </Badge>
            </Card>

            <Card className="bg-slate-900 border-slate-800 p-4">
              <p className="text-slate-400 text-sm mb-1">Priority</p>
              <PriorityBadge priority={workOrder.priority as any} />
            </Card>

            <Card className="bg-slate-900 border-slate-800 p-4">
              <p className="text-slate-400 text-sm mb-1">Category</p>
              <Badge className={categoryColors[workOrder.category]}>
                {workOrder.category}
              </Badge>
            </Card>

            <Card className="bg-slate-900 border-slate-800 p-4">
              <p className="text-slate-400 text-sm mb-1">Assigned To</p>
              <p className="text-slate-100 font-medium">
                {workOrder.assignedTo?.name || 'Unassigned'}
              </p>
            </Card>
          </div>

          {/* Description */}
          <Card className="bg-slate-900 border-slate-800 p-6">
            <h3 className="text-lg font-semibold text-slate-100 mb-3">Description</h3>
            <p className="text-slate-300 whitespace-pre-wrap">{workOrder.description}</p>
          </Card>

          {/* Timeline */}
          <Card className="bg-slate-900 border-slate-800 p-6">
            <StatusTimeline workOrder={workOrder} />
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Cost Information */}
          <Card className="bg-slate-900 border-slate-800 p-6">
            <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              Cost Tracking
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-slate-400 text-sm">Estimated Cost</p>
                <p className="text-2xl font-bold text-slate-100 mt-1">
                  {workOrder.estimatedCost ? `$${workOrder.estimatedCost.toFixed(2)}` : 'Not set'}
                </p>
              </div>
              {workOrder.actualCost && (
                <div>
                  <p className="text-slate-400 text-sm">Actual Cost</p>
                  <p className="text-2xl font-bold text-slate-100 mt-1">
                    ${workOrder.actualCost.toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Property & Location */}
          <Card className="bg-slate-900 border-slate-800 p-6">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">Location</h3>
            <div className="space-y-3">
              <div>
                <p className="text-slate-400 text-sm">Property</p>
                <p className="text-slate-100 font-medium">{workOrder.property?.name}</p>
              </div>
              {workOrder.room && (
                <div>
                  <p className="text-slate-400 text-sm">Room</p>
                  <p className="text-slate-100 font-medium">{workOrder.room.name}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Timeline Info */}
          <Card className="bg-slate-900 border-slate-800 p-6">
            <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              Timeline
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-slate-400">Created</p>
                <p className="text-slate-300">{formatDate(workOrder.createdAt)}</p>
              </div>
              {workOrder.completedDate && (
                <div>
                  <p className="text-slate-400">Completed</p>
                  <p className="text-slate-300">{formatDate(workOrder.completedDate)}</p>
                </div>
              )}
              {workOrder.scheduledDate && (
                <div>
                  <p className="text-slate-400">Scheduled</p>
                  <p className="text-slate-300">{formatDate(workOrder.scheduledDate)}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Status Update */}
          {workOrder.status !== 'COMPLETED' && workOrder.status !== 'CANCELLED' && (
            <Card className="bg-slate-900 border-slate-800 p-6">
              <h3 className="text-lg font-semibold text-slate-100 mb-4">Update Status</h3>
              <Select
                value={selectedStatus || workOrder.status}
                onValueChange={(value) => setSelectedStatus(value as WorkOrderStatus)}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100 mb-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[workOrder.status, 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED']
                    .filter((s, i, arr) => arr.indexOf(s) === i)
                    .map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button
                onClick={() => {
                  if (selectedStatus && selectedStatus !== workOrder.status) {
                    updateStatusMutation.mutate(selectedStatus);
                  }
                }}
                disabled={!selectedStatus || selectedStatus === workOrder.status || updateStatusMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {updateStatusMutation.isPending ? 'Updating...' : 'Update Status'}
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
