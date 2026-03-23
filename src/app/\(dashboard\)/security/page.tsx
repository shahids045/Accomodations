'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import StatsCard from '@/components/dashboard/stats-card';
import { AlertCircle, Lock, ShieldAlert, Zap } from 'lucide-react';
import Link from 'next/link';

/**
 * Security Dashboard Page
 * Overview of access events, incidents, and security metrics
 */
export default function SecurityDashboardPage() {
  const [propertyFilter, setPropertyFilter] = useState<string | undefined>();

  const { data: analytics } = useQuery({
    queryKey: ['security.access.analytics', propertyFilter],
    queryFn: () =>
      api.security.access.analytics.query({
        propertyId: propertyFilter,
      }),
  });

  const { data: incidentStats } = useQuery({
    queryKey: ['security.incident.stats', propertyFilter],
    queryFn: () =>
      api.security.incident.stats.query({
        propertyId: propertyFilter,
      }),
  });

  const { data: incidents } = useQuery({
    queryKey: ['security.incident.list', propertyFilter],
    queryFn: () =>
      api.security.incident.list.query({
        propertyId: propertyFilter,
        status: 'OPEN',
        page: 1,
        limit: 5,
      }),
  });

  const stats = [
    {
      title: 'Access Events (24h)',
      value: analytics?.totalAccessEvents.toString() || '0',
      icon: Zap,
      trend: { value: 12.5, direction: 'up' as const },
    },
    {
      title: 'Unauthorized Attempts',
      value: analytics?.unauthorizedAttempts.toString() || '0',
      icon: AlertCircle,
      trend: { value: 2.1, direction: 'down' as const },
    },
    {
      title: 'Active Incidents',
      value: incidentStats?.byStatus['OPEN']?.toString() || '0',
      icon: ShieldAlert,
      trend: { value: 1.5, direction: 'up' as const },
    },
    {
      title: 'Avg Resolution',
      value: `${incidentStats?.averageResolutionTime || 0}h`,
      icon: Lock,
      trend: { value: 5.2, direction: 'down' as const },
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Security & Access Control</h1>
        <p className="text-slate-400">Monitor access events and security incidents</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            trend={stat.trend}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Incidents */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-xl font-semibold">Recent Incidents</h2>
          </CardHeader>
          <CardBody>
            {incidents?.items && incidents.items.length > 0 ? (
              <div className="space-y-3">
                {incidents.items.map((incident: any) => (
                  <div
                    key={incident.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-800 hover:bg-slate-700 cursor-pointer transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-medium text-white">{incident.type}</h3>
                      <p className="text-sm text-slate-400">{incident.property?.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          incident.severity === 'CRITICAL'
                            ? 'destructive'
                            : incident.severity === 'HIGH'
                            ? 'warning'
                            : 'secondary'
                        }
                      >
                        {incident.severity}
                      </Badge>
                      <Badge
                        variant={
                          incident.status === 'OPEN'
                            ? 'warning'
                            : incident.status === 'INVESTIGATING'
                            ? 'secondary'
                            : 'success'
                        }
                      >
                        {incident.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-center py-8">No incidents reported</p>
            )}
            <Link
              href="/security/incidents"
              className="text-green-500 hover:text-green-400 text-sm font-medium mt-4 inline-block"
            >
              View all incidents →
            </Link>
          </CardBody>
        </Card>

        {/* Incident Statistics */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Incident Stats</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm text-slate-400 mb-2">By Severity</h3>
                {incidentStats?.bySeverity && Object.entries(incidentStats.bySeverity).length > 0 ? (
                  <div className="space-y-2">
                    {Object.entries(incidentStats.bySeverity).map(([severity, count]: any) => (
                      <div key={severity} className="flex justify-between items-center">
                        <span className="text-sm text-slate-300">{severity}</span>
                        <span className="font-semibold text-white">{count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm">No data</p>
                )}
              </div>

              <div>
                <h3 className="text-sm text-slate-400 mb-2">By Type</h3>
                {incidentStats?.byType && Object.entries(incidentStats.byType).length > 0 ? (
                  <div className="space-y-2">
                    {Object.entries(incidentStats.byType)
                      .slice(0, 3)
                      .map(([type, count]: any) => (
                        <div key={type} className="flex justify-between items-center">
                          <span className="text-sm text-slate-300">{type}</span>
                          <span className="font-semibold text-white">{count}</span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm">No data</p>
                )}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Peak Hours Heatmap */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Peak Access Hours</h2>
        </CardHeader>
        <CardBody>
          <div className="flex gap-1">
            {Array.from({ length: 24 }).map((_, hour) => {
              const peakHour = analytics?.peakHours.find((p: any) => p.hour === hour);
              const maxCount = Math.max(
                ...(analytics?.peakHours.map((p: any) => p.count) || [1])
              );
              const intensity = peakHour ? peakHour.count / maxCount : 0;

              return (
                <div key={hour} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full h-12 rounded bg-slate-700 hover:bg-slate-600 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: `rgba(34, 197, 94, ${Math.max(0.2, intensity)})`,
                    }}
                    title={`${hour}:00 - ${peakHour?.count || 0} events`}
                  />
                  <span className="text-xs text-slate-400">{hour}</span>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>

      {/* Access Methods */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Access Methods Distribution</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {analytics?.accessMethods &&
              Object.entries(analytics.accessMethods).map(([method, count]: any) => (
                <div key={method} className="text-center">
                  <div className="text-2xl font-bold text-green-500">{count}</div>
                  <div className="text-sm text-slate-400">{method}</div>
                </div>
              ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
