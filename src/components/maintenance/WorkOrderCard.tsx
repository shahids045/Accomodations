/**
 * Work Order Card Component
 *
 * Compact card displaying work order summary with priority color indicator
 */

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, AlertCircle, Clock } from 'lucide-react';
import type { WorkOrder } from '@prisma/client';

interface WorkOrderCardProps {
  workOrder: WorkOrder & {
    property?: { id: string; name: string };
    room?: { id: string; name: string } | null;
    assignedTo?: { id: string; name: string | null } | null;
  };
  onClick?: () => void;
}

const priorityColors: Record<string, { bg: string; border: string; text: string }> = {
  LOW: { bg: 'bg-slate-100', border: 'border-l-slate-500', text: 'text-slate-700' },
  MEDIUM: { bg: 'bg-blue-100', border: 'border-l-blue-500', text: 'text-blue-700' },
  HIGH: { bg: 'bg-orange-100', border: 'border-l-orange-500', text: 'text-orange-700' },
  CRITICAL: { bg: 'bg-red-100', border: 'border-l-red-500', text: 'text-red-700' },
};

const statusColors: Record<string, { bg: string; text: string }> = {
  OPEN: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  ASSIGNED: { bg: 'bg-blue-100', text: 'text-blue-800' },
  IN_PROGRESS: { bg: 'bg-purple-100', text: 'text-purple-800' },
  ON_HOLD: { bg: 'bg-gray-100', text: 'text-gray-800' },
  COMPLETED: { bg: 'bg-green-100', text: 'text-green-800' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800' },
};

const categoryColors: Record<string, string> = {
  PLUMBING: 'bg-cyan-100 text-cyan-800',
  ELECTRICAL: 'bg-yellow-100 text-yellow-800',
  HVAC: 'bg-indigo-100 text-indigo-800',
  CLEANING: 'bg-green-100 text-green-800',
  FURNITURE: 'bg-amber-100 text-amber-800',
  GENERAL: 'bg-gray-100 text-gray-800',
};

export function WorkOrderCard({ workOrder, onClick }: WorkOrderCardProps) {
  const priorityStyle = priorityColors[workOrder.priority] || priorityColors.MEDIUM;
  const statusStyle = statusColors[workOrder.status] || statusColors.OPEN;
  const categoryStyle = categoryColors[workOrder.category] || categoryColors.GENERAL;

  const isOverdue =
    workOrder.status !== 'COMPLETED' &&
    workOrder.status !== 'CANCELLED' &&
    new Date(workOrder.createdAt) < new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  return (
    <Card
      className={`border-l-4 ${priorityStyle.border} ${priorityStyle.bg} cursor-pointer transition-all hover:shadow-md`}
      onClick={onClick}
    >
      <div className="p-4">
        {/* Header with ID and Status */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-start gap-2 flex-1">
            <h3 className="font-semibold text-sm text-slate-900 line-clamp-2">{workOrder.title}</h3>
            {isOverdue && <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />}
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
        </div>

        {/* Property and Room */}
        <div className="text-xs text-slate-600 mb-3">
          <p>{workOrder.property?.name}</p>
          {workOrder.room && <p className="text-slate-500">{workOrder.room.name}</p>}
        </div>

        {/* Category and Status Badges */}
        <div className="flex gap-2 mb-3 flex-wrap">
          <Badge className={`${categoryStyle} text-xs`}>{workOrder.category}</Badge>
          <Badge className={`${statusStyle.bg} ${statusStyle.text} text-xs`}>{workOrder.status}</Badge>
        </div>

        {/* Footer: Assignee and Cost */}
        <div className="flex items-center justify-between text-xs text-slate-600">
          <div>
            {workOrder.assignedTo ? (
              <span className="text-slate-700 font-medium">{workOrder.assignedTo.name || 'Unassigned'}</span>
            ) : (
              <span className="text-slate-500 italic">Not assigned</span>
            )}
          </div>
          {workOrder.estimatedCost && (
            <div className="text-slate-700 font-medium">${workOrder.estimatedCost.toFixed(2)}</div>
          )}
        </div>
      </div>
    </Card>
  );
}
