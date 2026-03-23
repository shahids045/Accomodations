/**
 * Connector Card Component
 *
 * Displays integration connector information with health indicators
 */

'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  Zap,
  Settings,
} from 'lucide-react';

interface ConnectorCardProps {
  id: string;
  name: string;
  type: string;
  provider: string;
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  lastSync?: Date;
  successRate: number;
  isActive: boolean;
  onConfigure?: () => void;
  onSync?: () => void;
}

export function ConnectorCard({
  id,
  name,
  type,
  provider,
  status,
  lastSync,
  successRate,
  isActive,
  onConfigure,
  onSync,
}: ConnectorCardProps) {
  const statusConfig = {
    HEALTHY: {
      icon: CheckCircle2,
      color: 'text-green-500',
      bg: 'bg-green-50',
      label: 'Healthy',
    },
    DEGRADED: {
      icon: AlertCircle,
      color: 'text-yellow-500',
      bg: 'bg-yellow-50',
      label: 'Degraded',
    },
    UNHEALTHY: {
      icon: XCircle,
      color: 'text-red-500',
      bg: 'bg-red-50',
      label: 'Unhealthy',
    },
  };

  const config = statusConfig[status];
  const StatusIcon = config.icon;

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
              {name}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {provider}
            </p>
          </div>
          <Badge variant="outline" className="ml-2">
            {type}
          </Badge>
        </div>

        {/* Status */}
        <div className={`flex items-center gap-2 p-3 rounded-lg ${config.bg}`}>
          <StatusIcon className={`w-5 h-5 ${config.color}`} />
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {config.label}
          </span>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
              Success Rate
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
              {successRate.toFixed(1)}%
            </p>
          </div>
          {lastSync && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                Last Sync
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                {new Date(lastSync).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className="flex items-center justify-between">
          <Badge
            variant={isActive ? 'success' : 'secondary'}
            className="gap-1"
          >
            {isActive ? (
              <>
                <Zap className="w-3 h-3" />
                Active
              </>
            ) : (
              <>
                <Clock className="w-3 h-3" />
                Inactive
              </>
            )}
          </Badge>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 gap-2"
            onClick={onConfigure}
          >
            <Settings className="w-4 h-4" />
            Configure
          </Button>
          <Button
            size="sm"
            variant="default"
            className="flex-1 gap-2"
            onClick={onSync}
          >
            <Zap className="w-4 h-4" />
            Sync Now
          </Button>
        </div>
      </div>
    </Card>
  );
}
