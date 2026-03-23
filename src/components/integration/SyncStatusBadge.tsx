/**
 * Sync Status Badge Component
 *
 * Displays sync status with loading animation for in-progress syncs
 */

'use client';

import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle, XCircle, Loader2 } from 'lucide-react';

interface SyncStatusBadgeProps {
  status: 'SUCCESS' | 'FAILURE' | 'PARTIAL' | 'PENDING' | 'IN_PROGRESS';
  recordsProcessed?: number;
  recordsFailed?: number;
  duration?: number;
}

export function SyncStatusBadge({
  status,
  recordsProcessed,
  recordsFailed,
  duration,
}: SyncStatusBadgeProps) {
  const statusConfig = {
    SUCCESS: {
      icon: CheckCircle2,
      label: 'Success',
      variant: 'success' as const,
      color: 'text-green-600',
    },
    FAILURE: {
      icon: XCircle,
      label: 'Failed',
      variant: 'destructive' as const,
      color: 'text-red-600',
    },
    PARTIAL: {
      icon: AlertCircle,
      label: 'Partial',
      variant: 'warning' as const,
      color: 'text-yellow-600',
    },
    PENDING: {
      icon: Loader2,
      label: 'Pending',
      variant: 'secondary' as const,
      color: 'text-gray-600',
    },
    IN_PROGRESS: {
      icon: Loader2,
      label: 'Syncing',
      variant: 'secondary' as const,
      color: 'text-blue-600',
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="space-y-2">
      <Badge variant={config.variant} className="gap-2">
        {status === 'IN_PROGRESS' ? (
          <Icon className="w-4 h-4 animate-spin" />
        ) : (
          <Icon className={`w-4 h-4 ${config.color}`} />
        )}
        {config.label}
      </Badge>

      {recordsProcessed !== undefined && (
        <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <div>Records: {recordsProcessed}</div>
          {recordsFailed !== undefined && recordsFailed > 0 && (
            <div className="text-red-600 dark:text-red-400">
              Failed: {recordsFailed}
            </div>
          )}
          {duration !== undefined && (
            <div>Duration: {(duration / 1000).toFixed(2)}s</div>
          )}
        </div>
      )}
    </div>
  );
}
