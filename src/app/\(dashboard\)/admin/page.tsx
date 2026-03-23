'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SystemHealthCard } from '@/components/admin/SystemHealthCard';
import { AlertCircle, BarChart3, Users, Lock, Flag } from 'lucide-react';
import Link from 'next/link';

/**
 * Admin Dashboard Page
 *
 * Main administrative dashboard showing:
 * - System health status
 * - Quick statistics
 * - Alerts and warnings
 * - Navigation to admin sections
 */
export default function AdminDashboard() {
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch health metrics
  const { data: healthData, isLoading: healthLoading } = useQuery({
    queryKey: ['admin.health.getMetrics'],
    queryFn: () => api.admin.health.getMetrics.query(),
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const health = healthData?.health;
  const stats = healthData?.stats;

  // Navigation items
  const adminSections = [
    {
      title: 'Users',
      description: 'Manage users and permissions',
      icon: Users,
      href: '/admin/users',
      color: 'bg-blue-100 dark:bg-blue-900',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Roles & Permissions',
      description: 'Configure roles and access control',
      icon: Lock,
      href: '/admin/roles',
      color: 'bg-purple-100 dark:bg-purple-900',
      iconColor: 'text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Feature Flags',
      description: 'Control feature rollout and testing',
      icon: Flag,
      href: '/admin/feature-flags',
      color: 'bg-green-100 dark:bg-green-900',
      iconColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'System Settings',
      description: 'Configure system parameters',
      icon: BarChart3,
      href: '/admin/settings',
      color: 'bg-orange-100 dark:bg-orange-900',
      iconColor: 'text-orange-600 dark:text-orange-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            System Administration
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage system configuration, users, and security settings
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant={autoRefresh ? 'default' : 'outline'}
            onClick={() => setAutoRefresh(!autoRefresh)}
            size="sm"
          >
            {autoRefresh ? 'Auto-refreshing' : 'Auto-refresh off'}
          </Button>
        </div>
      </div>

      {/* System Health */}
      {health && (
        <SystemHealthCard
          title="System Health"
          dbStatus={health.dbStatus}
          memoryPercentage={health.memoryPercentage}
          uptime={health.uptime}
          activeUsers={health.activeUsers}
          activeSessions={health.activeSessions}
          timestamp={health.timestamp}
        />
      )}

      {/* Quick Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Users
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {stats.totalUsers}
            </p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Active Sessions
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {stats.activeSessions}
            </p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Feature Flags
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {stats.featureFlags}
            </p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Roles
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {stats.roles}
            </p>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Configurations
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {stats.configs}
            </p>
          </Card>
        </div>
      )}

      {/* Admin Sections */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Administration Sections
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminSections.map((section) => {
            const Icon = section.icon;
            return (
              <Link key={section.href} href={section.href}>
                <Card className="p-6 h-full hover:shadow-lg transition-shadow cursor-pointer">
                  <div className={`${section.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${section.iconColor}`} />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {section.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    {section.description}
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* System Alerts */}
      <Card className="p-6 border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/10">
        <div className="flex items-start space-x-4">
          <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-yellow-900 dark:text-yellow-300">
              System Alerts
            </h3>
            <ul className="mt-2 space-y-2 text-sm text-yellow-800 dark:text-yellow-200">
              <li>• Perform regular backups (Last backup: 24 hours ago)</li>
              <li>• Review and rotate API keys quarterly</li>
              <li>• Monitor disk space usage</li>
              <li>• Update security certificates before expiration</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
