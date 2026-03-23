'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle, Activity, Users } from 'lucide-react';

interface HealthMetric {
  label: string;
  value: string | number;
  unit?: string;
  status?: 'healthy' | 'warning' | 'critical';
}

interface SystemHealthCardProps {
  title: string;
  dbStatus: 'healthy' | 'degraded' | 'down';
  memoryPercentage: number;
  uptime: number;
  activeUsers: number;
  activeSessions: number;
  timestamp: Date;
}

/**
 * System Health Card Component
 *
 * Displays system health indicators with:
 * - Database status indicator
 * - Memory usage progress bar
 * - Uptime display
 * - Active users and sessions count
 */
export const SystemHealthCard: React.FC<SystemHealthCardProps> = ({
  title,
  dbStatus,
  memoryPercentage,
  uptime,
  activeUsers,
  activeSessions,
  timestamp,
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'degraded':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'down':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy':
        return <Badge variant="default">Healthy</Badge>;
      case 'degraded':
        return <Badge variant="secondary">Degraded</Badge>;
      case 'down':
        return <Badge variant="destructive">Down</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getMemoryStatus = () => {
    if (memoryPercentage < 70) return 'healthy';
    if (memoryPercentage < 85) return 'warning';
    return 'critical';
  };

  const getMemoryBadgeVariant = () => {
    const status = getMemoryStatus();
    if (status === 'healthy') return 'default';
    if (status === 'warning') return 'secondary';
    return 'destructive';
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const metrics: HealthMetric[] = [
    {
      label: 'Database',
      value: dbStatus.toUpperCase(),
      status: dbStatus as 'healthy' | 'warning' | 'critical',
    },
    {
      label: 'Memory Usage',
      value: memoryPercentage,
      unit: '%',
      status: getMemoryStatus() as 'healthy' | 'warning' | 'critical',
    },
    {
      label: 'System Uptime',
      value: formatUptime(uptime),
    },
    {
      label: 'Active Users',
      value: activeUsers,
    },
    {
      label: 'Active Sessions',
      value: activeSessions,
    },
  ];

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Last updated: {timestamp.toLocaleTimeString()}
          </p>
        </div>

        {/* Database Status */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getStatusIcon(dbStatus)}
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Database
              </span>
            </div>
            {getStatusBadge(dbStatus)}
          </div>
        </div>

        {/* Memory Usage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Memory Usage
            </span>
            <Badge variant={getMemoryBadgeVariant()}>
              {memoryPercentage}%
            </Badge>
          </div>
          <Progress value={memoryPercentage} className="h-2" />
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
              System Uptime
            </p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-2">
              {formatUptime(uptime)}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
              Active Users
            </p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-2">
              {activeUsers}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
              Active Sessions
            </p>
            <p className="text-xl font-bold text-gray-900 dark:text-white mt-2">
              {activeSessions}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
              System Status
            </p>
            <div className="mt-2">
              {getStatusBadge(dbStatus)}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
