/**
 * Status Timeline Component
 *
 * Vertical timeline showing work order status transitions
 */

import { Check, Clock, AlertCircle, X } from 'lucide-react';
import type { WorkOrder } from '@prisma/client';

interface StatusTimelineProps {
  workOrder: WorkOrder;
}

interface TimelineStep {
  status: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  completed: boolean;
  date?: Date;
}

const statusConfig: Record<string, { icon: React.ReactNode; color: string }> = {
  OPEN: {
    icon: <AlertCircle className="h-5 w-5" />,
    color: 'text-yellow-500',
  },
  ASSIGNED: {
    icon: <Clock className="h-5 w-5" />,
    color: 'text-blue-500',
  },
  IN_PROGRESS: {
    icon: <Clock className="h-5 w-5" />,
    color: 'text-purple-500',
  },
  ON_HOLD: {
    icon: <AlertCircle className="h-5 w-5" />,
    color: 'text-gray-500',
  },
  COMPLETED: {
    icon: <Check className="h-5 w-5" />,
    color: 'text-green-500',
  },
  CANCELLED: {
    icon: <X className="h-5 w-5" />,
    color: 'text-red-500',
  },
};

export function StatusTimeline({ workOrder }: StatusTimelineProps) {
  const possibleStatuses: string[] = [
    'OPEN',
    'ASSIGNED',
    'IN_PROGRESS',
    'COMPLETED',
  ];

  const currentStatusIndex = possibleStatuses.indexOf(workOrder.status);

  const steps: TimelineStep[] = possibleStatuses.map((status, index) => {
    const config = statusConfig[status] || { icon: null, color: 'text-gray-500' };
    const isCompleted = index < currentStatusIndex;
    const isCurrent = index === currentStatusIndex;
    const isAlternativeEnd = workOrder.status === 'CANCELLED' || workOrder.status === 'ON_HOLD';

    return {
      status,
      label: status.replace(/_/g, ' '),
      icon: config.icon,
      color: config.color,
      completed: isCompleted || (isCurrent && isAlternativeEnd),
      date: index === 0 ? workOrder.createdAt : (index === currentStatusIndex && workOrder.completedDate ? workOrder.completedDate : undefined),
    };
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="py-6">
      <h3 className="text-sm font-semibold text-slate-100 mb-6">Status Timeline</h3>

      <div className="relative space-y-6">
        {steps.map((step, index) => {
          const isCompleted = step.completed;
          const isCurrent = step.status === workOrder.status;

          return (
            <div key={step.status} className="flex gap-4">
              {/* Timeline Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={`
                    h-10 w-10 rounded-full border-2 flex items-center justify-center
                    transition-all
                    ${isCompleted
                      ? 'bg-green-500 border-green-600'
                      : isCurrent
                        ? `bg-slate-800 border-slate-600 ${step.color}`
                        : 'bg-slate-900 border-slate-700'
                    }
                  `}
                >
                  <div className={`${isCompleted || isCurrent ? 'text-white' : 'text-slate-600'}`}>
                    {step.icon}
                  </div>
                </div>

                {/* Timeline Line */}
                {index < steps.length - 1 && (
                  <div
                    className={`h-12 w-1 mt-2 ${
                      isCompleted ? 'bg-green-500' : 'bg-slate-700'
                    }`}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pt-1">
                <div className="flex items-baseline gap-2">
                  <h4 className={`font-medium ${isCompleted ? 'text-slate-100' : isCurrent ? 'text-slate-100' : 'text-slate-500'}`}>
                    {step.label}
                  </h4>
                  {isCurrent && !isCompleted && (
                    <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400">
                      Current
                    </span>
                  )}
                </div>

                {step.date && (
                  <p className="text-xs text-slate-500 mt-1">
                    {formatDate(step.date)}
                  </p>
                )}
              </div>
            </div>
          );
        })}

        {/* Alternative Statuses */}
        {(workOrder.status === 'ON_HOLD' || workOrder.status === 'CANCELLED') && (
          <div className="ml-5 mt-4 text-xs text-slate-400 italic">
            Status: {workOrder.status === 'ON_HOLD' ? 'On Hold' : 'Cancelled'}
          </div>
        )}
      </div>
    </div>
  );
}
