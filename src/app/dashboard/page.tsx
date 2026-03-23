'use client';

import StatsCard from '@/components/dashboard/stats-card';
import { BarChart3, Users, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';

export default function DashboardPage() {
  const stats = [
    {
      title: 'Total Revenue',
      value: '$12,450',
      icon: TrendingUp,
      trend: { value: 12.5, direction: 'up' as const },
    },
    {
      title: 'Active Bookings',
      value: '24',
      icon: Calendar,
      trend: { value: 8.2, direction: 'up' as const },
    },
    {
      title: 'Total Guests',
      value: '156',
      icon: Users,
      trend: { value: 5.1, direction: 'up' as const },
    },
    {
      title: 'Occupancy Rate',
      value: '78%',
      icon: BarChart3,
      trend: { value: 3.4, direction: 'down' as const },
    },
  ];

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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

      {/* Recent Activity */}
      <Card>
        <CardBody>
          <h2 className="text-xl font-bold mb-4">Recent Bookings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <p className="font-semibold">Booking #1001</p>
                <p className="text-sm text-gray-600">Luxury Beach Villa - Miami</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-green-600">$1,400</p>
                <p className="text-sm text-gray-600">Confirmed</p>
              </div>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <p className="font-semibold">Booking #1000</p>
                <p className="text-sm text-gray-600">Mountain Retreat - Denver</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-yellow-600">$900</p>
                <p className="text-sm text-gray-600">Pending</p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
