/**
 * Integration Dashboard Page
 *
 * Main hub for viewing and managing all integrations with:
 * - Overview statistics
 * - Active integrations grid
 * - Recent sync activity
 * - Quick actions
 */

'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Activity,
  Network,
  TrendingUp,
  Clock,
  Plus,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  activeIntegrations: number;
  syncSuccessRate: number;
  webhooksActive: number;
  lastSyncTime?: Date;
}

export default function IntegrationDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    activeIntegrations: 0,
    syncSuccessRate: 0,
    webhooksActive: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Mock data - in real app, fetch from API
    setStats({
      activeIntegrations: 6,
      syncSuccessRate: 98.5,
      webhooksActive: 3,
      lastSyncTime: new Date(Date.now() - 5 * 60000), // 5 minutes ago
    });
    setIsLoading(false);
  }, []);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Integration Hub"
        description="Manage system integrations, sync data, and monitor webhooks"
        icon={Network}
      />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Integrations */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Active Integrations
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.activeIntegrations}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        {/* Sync Success Rate */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Sync Success Rate
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.syncSuccessRate}%
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        {/* Active Webhooks */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Active Webhooks
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.webhooksActive}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <AlertCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>

        {/* Last Sync */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Last Sync
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.lastSyncTime
                  ? new Date(stats.lastSyncTime).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })
                  : 'Never'}
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/integrations/connectors">
          <Button className="w-full gap-2 h-auto p-4 text-left justify-start">
            <Plus className="w-5 h-5" />
            <div>
              <div className="font-medium">Add Integration</div>
              <div className="text-xs text-gray-400">Setup new connector</div>
            </div>
          </Button>
        </Link>

        <Link href="/integrations/logs">
          <Button variant="outline" className="w-full gap-2 h-auto p-4 text-left justify-start">
            <RefreshCw className="w-5 h-5" />
            <div>
              <div className="font-medium">Sync Logs</div>
              <div className="text-xs text-gray-400">View recent syncs</div>
            </div>
          </Button>
        </Link>

        <Link href="/integrations/webhooks">
          <Button variant="outline" className="w-full gap-2 h-auto p-4 text-left justify-start">
            <AlertCircle className="w-5 h-5" />
            <div>
              <div className="font-medium">Webhooks</div>
              <div className="text-xs text-gray-400">Manage endpoints</div>
            </div>
          </Button>
        </Link>
      </div>

      {/* Integration Summary Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Integration Status
          </h2>
          <Link href="/integrations/connectors">
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </div>

        <Card className="p-6">
          <div className="space-y-4">
            {isLoading ? (
              <p className="text-gray-600 dark:text-gray-400">
                Loading integrations...
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { type: 'HCM', provider: 'Workday', status: 'Healthy' },
                  { type: 'Payroll', provider: 'ADP', status: 'Healthy' },
                  {
                    type: 'Calendar',
                    provider: 'Google Calendar',
                    status: 'Degraded',
                  },
                  { type: 'Chat', provider: 'Slack', status: 'Healthy' },
                ].map((integration, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {integration.type}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {integration.provider}
                      </p>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        integration.status === 'Healthy'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                      }`}
                    >
                      {integration.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Recent Activity
        </h2>
        <Card className="p-6">
          <div className="space-y-3">
            {[
              {
                action: 'Sync completed',
                integration: 'Workday HCM',
                time: '5 minutes ago',
              },
              {
                action: 'Connection test passed',
                integration: 'Google Calendar',
                time: '15 minutes ago',
              },
              {
                action: 'Webhook delivered',
                integration: 'Slack',
                time: '1 hour ago',
              },
            ].map((activity, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700 last:border-0"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {activity.action}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {activity.integration}
                  </p>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {activity.time}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
