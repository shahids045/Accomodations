'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertCircle,
  CheckCircle2,
  Clock,
  Users,
  Zap,
  Plus,
  Calendar,
  FileText,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

/* ============================================================================ */
/* Type Definitions */
/* ============================================================================ */

interface Booking {
  id: string;
  bookingNumber: string;
  propertyName: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  amount: number;
}

interface CheckIn {
  id: string;
  guestName: string;
  property: string;
  date: string;
  roomType: string;
}

interface MaintenanceAlert {
  id: string;
  property: string;
  issue: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  reportedDate: string;
}

interface ActivityEntry {
  id: string;
  action: string;
  timestamp: string;
  user: string;
  icon: 'booking' | 'maintenance' | 'approval' | 'property';
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  href?: string;
}

/* ============================================================================ */
/* Mock Data */
/* ============================================================================ */

const mockBookings: Booking[] = [
  {
    id: '1',
    bookingNumber: 'BK-2024-0847',
    propertyName: 'Oceanview Suite',
    guestName: 'Sarah Johnson',
    checkIn: '2024-03-25',
    checkOut: '2024-03-28',
    status: 'confirmed',
    amount: 2400,
  },
  {
    id: '2',
    bookingNumber: 'BK-2024-0846',
    propertyName: 'Mountain Lodge',
    guestName: 'Michael Chen',
    checkIn: '2024-03-26',
    checkOut: '2024-03-29',
    status: 'pending',
    amount: 1800,
  },
  {
    id: '3',
    bookingNumber: 'BK-2024-0845',
    propertyName: 'Downtown Loft',
    guestName: 'Emma Rodriguez',
    checkIn: '2024-03-24',
    checkOut: '2024-03-27',
    status: 'confirmed',
    amount: 3100,
  },
  {
    id: '4',
    bookingNumber: 'BK-2024-0844',
    propertyName: 'Beachfront Villa',
    guestName: 'James Wilson',
    checkIn: '2024-03-28',
    checkOut: '2024-04-02',
    status: 'confirmed',
    amount: 5200,
  },
  {
    id: '5',
    bookingNumber: 'BK-2024-0843',
    propertyName: 'Countryside Cottage',
    guestName: 'Lisa Anderson',
    checkIn: '2024-03-25',
    checkOut: '2024-03-26',
    status: 'completed',
    amount: 950,
  },
];

const mockCheckIns: CheckIn[] = [
  {
    id: '1',
    guestName: 'Emma Rodriguez',
    property: 'Downtown Loft',
    date: '2024-03-24',
    roomType: 'Deluxe Suite',
  },
  {
    id: '2',
    guestName: 'Sarah Johnson',
    property: 'Oceanview Suite',
    date: '2024-03-25',
    roomType: 'Premium Ocean View',
  },
  {
    id: '3',
    guestName: 'Michael Chen',
    property: 'Mountain Lodge',
    date: '2024-03-26',
    roomType: 'Mountain View Room',
  },
];

const mockMaintenanceAlerts: MaintenanceAlert[] = [
  {
    id: '1',
    property: 'Oceanview Suite',
    issue: 'Air conditioning unit malfunction in Room 301',
    priority: 'urgent',
    reportedDate: '2024-03-23',
  },
  {
    id: '2',
    property: 'Beachfront Villa',
    issue: 'Hot water heater requires inspection',
    priority: 'high',
    reportedDate: '2024-03-22',
  },
  {
    id: '3',
    property: 'Downtown Loft',
    issue: 'Scheduled carpet cleaning and maintenance',
    priority: 'medium',
    reportedDate: '2024-03-21',
  },
];

const mockActivityFeed: ActivityEntry[] = [
  {
    id: '1',
    action: 'New booking created for Oceanview Suite',
    timestamp: '2024-03-23 14:32',
    user: 'Sarah Johnson',
    icon: 'booking',
  },
  {
    id: '2',
    action: 'Maintenance request marked as completed',
    timestamp: '2024-03-23 12:15',
    user: 'Mike Thompson',
    icon: 'maintenance',
  },
  {
    id: '3',
    action: 'Booking approval processed',
    timestamp: '2024-03-23 10:47',
    user: 'Admin Team',
    icon: 'approval',
  },
  {
    id: '4',
    action: 'New property registered in system',
    timestamp: '2024-03-22 16:23',
    user: 'Jessica Lee',
    icon: 'property',
  },
  {
    id: '5',
    action: 'Occupancy forecast updated',
    timestamp: '2024-03-22 09:12',
    user: 'Analytics System',
    icon: 'booking',
  },
];

/* ============================================================================ */
/* Utility Functions */
/* ============================================================================ */

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case 'confirmed':
      return 'bg-emerald-900 text-emerald-200 border-emerald-700';
    case 'pending':
      return 'bg-amber-900 text-amber-200 border-amber-700';
    case 'completed':
      return 'bg-blue-900 text-blue-200 border-blue-700';
    case 'cancelled':
      return 'bg-red-900 text-red-200 border-red-700';
    default:
      return 'bg-slate-700 text-slate-100 border-slate-600';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'urgent':
      return 'bg-red-900 text-red-200 border-red-700';
    case 'high':
      return 'bg-orange-900 text-orange-200 border-orange-700';
    case 'medium':
      return 'bg-yellow-900 text-yellow-200 border-yellow-700';
    case 'low':
      return 'bg-slate-700 text-slate-300 border-slate-600';
    default:
      return 'bg-slate-700 text-slate-100 border-slate-600';
  }
};

const getActivityIcon = (iconType: string) => {
  switch (iconType) {
    case 'booking':
      return <Calendar className="w-4 h-4" />;
    case 'maintenance':
      return <Zap className="w-4 h-4" />;
    case 'approval':
      return <CheckCircle2 className="w-4 h-4" />;
    case 'property':
      return <Users className="w-4 h-4" />;
    default:
      return <Activity className="w-4 h-4" />;
  }
};

/* ============================================================================ */
/* Component: Stats Card */
/* ============================================================================ */

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  percentageGauge?: number;
}

function StatCard({ title, value, subtext, icon, trend, percentageGauge }: StatCardProps) {
  return (
    <Card className="group rounded-xl border-slate-700 hover:border-green-600 transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.1)]">
      <CardBody className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-400 mb-2">{title}</p>
            <p className="text-4xl font-bold text-slate-50 mb-3">{value}</p>
            {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
            {trend && (
              <div className="flex items-center gap-1 mt-3">
                {trend.direction === 'up' ? (
                  <ArrowUpRight className="w-4 h-4 text-green-500" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-red-500" />
                )}
                <span
                  className={`text-xs font-medium ${trend.direction === 'up' ? 'text-green-400' : 'text-red-400'}`}
                >
                  {trend.direction === 'up' ? '+' : '-'}
                  {Math.abs(trend.value)}% vs last month
                </span>
              </div>
            )}
          </div>
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-900/40 to-emerald-900/20 flex items-center justify-center text-green-400 flex-shrink-0 group-hover:bg-gradient-to-br group-hover:from-green-900/60 group-hover:to-emerald-900/40 transition-colors">
            {icon}
          </div>
        </div>
        {percentageGauge !== undefined && (
          <div className="mt-4 w-full bg-slate-700 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-green-500 to-emerald-400 h-full transition-all duration-500"
              style={{ width: `${percentageGauge}%` }}
            />
          </div>
        )}
      </CardBody>
    </Card>
  );
}

/* ============================================================================ */
/* Component: Occupancy Chart */
/* ============================================================================ */

interface OccupancyDataPoint {
  day: string;
  occupancy: number;
}

function OccupancyChart() {
  const data: OccupancyDataPoint[] = [
    { day: 'Sun', occupancy: 65 },
    { day: 'Mon', occupancy: 72 },
    { day: 'Tue', occupancy: 78 },
    { day: 'Wed', occupancy: 85 },
    { day: 'Thu', occupancy: 88 },
    { day: 'Fri', occupancy: 92 },
    { day: 'Sat', occupancy: 95 },
  ];

  const minOccupancy = Math.min(...data.map((d) => d.occupancy));
  const maxOccupancy = Math.max(...data.map((d) => d.occupancy));
  const range = maxOccupancy - minOccupancy || 1;

  const chartHeight = 200;
  const chartWidth = 280;
  const padding = 40;
  const graphHeight = chartHeight - padding;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (chartWidth - padding * 2) + padding;
    const normalizedValue = (d.occupancy - minOccupancy) / range;
    const y = chartHeight - normalizedValue * graphHeight - 20;
    return { ...d, x, y };
  });

  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="relative">
      <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full">
        <defs>
          <linearGradient id="occupancyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(34, 197, 94, 0.3)" />
            <stop offset="100%" stopColor="rgba(34, 197, 94, 0.01)" />
          </linearGradient>
        </defs>

        <path
          d={pathData + ` L ${points[points.length - 1].x} ${chartHeight - 20} L ${points[0].x} ${chartHeight - 20} Z`}
          fill="url(#occupancyGradient)"
          stroke="none"
        />

        <path d={pathData} stroke="#22c55e" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p) => (
          <circle key={p.day} cx={p.x} cy={p.y} r="3" fill="#22c55e" stroke="#020617" strokeWidth="2" />
        ))}

        {points.map((p) => (
          <text
            key={`label-${p.day}`}
            x={p.x}
            y={chartHeight - 5}
            textAnchor="middle"
            className="text-xs fill-slate-400"
          >
            {p.day}
          </text>
        ))}

        <text x={10} y={30} className="text-xs fill-slate-500">
          100%
        </text>
        <text x={10} y={chartHeight - 20} className="text-xs fill-slate-500">
          0%
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================ */
/* Component: Recent Bookings Table */
/* ============================================================================ */

function RecentBookingsTable() {
  return (
    <div className="space-y-3">
      {mockBookings.map((booking) => (
        <div
          key={booking.id}
          className="flex items-center justify-between p-4 rounded-lg border border-slate-700 hover:border-green-600/50 hover:bg-slate-800/50 transition-all cursor-pointer group"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-50">{booking.bookingNumber}</p>
                <p className="text-xs text-slate-400">{booking.propertyName}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 ml-4 flex-shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-sm text-slate-50">{booking.guestName}</p>
              <p className="text-xs text-slate-500">{booking.checkIn}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-50">${booking.amount.toLocaleString()}</p>
              <Badge
                className={`text-xs font-medium border ${getStatusBadgeColor(booking.status)} cursor-pointer`}
              >
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </Badge>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================ */
/* Component: Upcoming Check-ins */
/* ============================================================================ */

function UpcomingCheckIns() {
  return (
    <div className="space-y-3">
      {mockCheckIns.map((checkIn) => (
        <div
          key={checkIn.id}
          className="p-4 rounded-lg border border-slate-700 hover:border-green-600/50 hover:bg-slate-800/50 transition-all cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-50 text-sm">{checkIn.guestName}</p>
              <p className="text-xs text-slate-400 mt-1">{checkIn.property}</p>
              <p className="text-xs text-slate-500 mt-1">{checkIn.roomType}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="inline-flex items-center gap-2 px-2 py-1 rounded bg-blue-900/40 border border-blue-700/50">
                <Calendar className="w-3 h-3 text-blue-400" />
                <span className="text-xs text-blue-200">{checkIn.date}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================ */
/* Component: Maintenance Alerts */
/* ============================================================================ */

function MaintenanceAlertsSection() {
  return (
    <div className="space-y-3">
      {mockMaintenanceAlerts.map((alert) => (
        <div
          key={alert.id}
          className={`p-4 rounded-lg border transition-all cursor-pointer hover:bg-opacity-50 ${
            alert.priority === 'urgent'
              ? 'border-red-700/50 bg-red-900/20 hover:border-red-600'
              : 'border-slate-700 hover:border-slate-600'
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                alert.priority === 'urgent' ? 'text-red-400' : 'text-amber-400'
              }`}
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-50 text-sm">{alert.property}</p>
              <p className="text-xs text-slate-400 mt-1">{alert.issue}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={`text-xs font-medium border ${getPriorityColor(alert.priority)}`}>
                  {alert.priority.charAt(0).toUpperCase() + alert.priority.slice(1)}
                </Badge>
                <span className="text-xs text-slate-500">{alert.reportedDate}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================ */
/* Component: Quick Actions */
/* ============================================================================ */

function QuickActionsPanel() {
  const quickActions: QuickAction[] = [
    {
      id: 'new-booking',
      label: 'New Booking',
      icon: <Plus className="w-5 h-5" />,
      color: 'from-green-600 to-emerald-600',
    },
    {
      id: 'add-property',
      label: 'Add Property',
      icon: <Users className="w-5 h-5" />,
      color: 'from-blue-600 to-cyan-600',
    },
    {
      id: 'run-report',
      label: 'Run Report',
      icon: <FileText className="w-5 h-5" />,
      color: 'from-purple-600 to-pink-600',
    },
    {
      id: 'view-calendar',
      label: 'View Calendar',
      icon: <Calendar className="w-5 h-5" />,
      color: 'from-orange-600 to-red-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {quickActions.map((action) => (
        <button
          key={action.id}
          className={`p-4 rounded-lg border border-slate-700 bg-gradient-to-br ${action.color} bg-opacity-10 hover:border-green-600/50 hover:shadow-[0_0_15px_rgba(34,197,94,0.15)] transition-all cursor-pointer group flex flex-col items-center justify-center gap-2 text-center`}
        >
          <div className="text-slate-50 group-hover:scale-110 transition-transform">{action.icon}</div>
          <span className="text-xs font-medium text-slate-50">{action.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ============================================================================ */
/* Component: Activity Feed */
/* ============================================================================ */

function ActivityFeed() {
  return (
    <div className="space-y-4">
      {mockActivityFeed.map((entry) => (
        <div key={entry.id} className="flex gap-4 py-3 border-b border-slate-800 last:border-b-0">
          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-green-400 flex-shrink-0">
            {getActivityIcon(entry.icon)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-slate-50">{entry.action}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-500">{entry.timestamp}</span>
              <span className="text-xs text-slate-600">by {entry.user}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================ */
/* Main Dashboard Component */
/* ============================================================================ */

export default function DashboardHome() {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  const totalBookings = mockBookings.length;
  const occupancyRate = 87;
  const activeMaintenance = mockMaintenanceAlerts.filter((a) => a.priority === 'urgent').length;
  const pendingApprovals = mockBookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-50 mb-2">Dashboard</h1>
          <p className="text-slate-400">Welcome back! Here's your accommodation management overview.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Bookings"
            value={totalBookings}
            subtext="Active bookings this month"
            icon={<Calendar className="w-6 h-6" />}
            trend={{ value: 12.5, direction: 'up' }}
          />
          <StatCard
            title="Occupancy Rate"
            value={`${occupancyRate}%`}
            subtext="Current capacity utilization"
            icon={<BarChart3 className="w-6 h-6" />}
            percentageGauge={occupancyRate}
            trend={{ value: 5.2, direction: 'up' }}
          />
          <StatCard
            title="Active Maintenance"
            value={activeMaintenance}
            subtext="Urgent issues requiring attention"
            icon={<AlertCircle className="w-6 h-6" />}
            trend={{ value: 2.1, direction: 'down' }}
          />
          <StatCard
            title="Pending Approvals"
            value={pendingApprovals}
            subtext="Awaiting review and confirmation"
            icon={<Clock className="w-6 h-6" />}
            trend={{ value: 8.3, direction: 'up' }}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Recent Bookings - Left Column, 2 columns wide */}
          <Card className="lg:col-span-2 rounded-xl border-slate-700">
            <CardHeader className="border-b border-slate-700 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-50">Recent Bookings</h2>
              <button className="text-green-400 hover:text-green-300 transition-colors cursor-pointer">
                <TrendingUp className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardBody className="px-6 py-6">
              <RecentBookingsTable />
            </CardBody>
          </Card>

          {/* Occupancy Trend - Right Column */}
          <Card className="rounded-xl border-slate-700">
            <CardHeader className="border-b border-slate-700 px-6 py-4">
              <h2 className="text-xl font-bold text-slate-50">7-Day Occupancy Trend</h2>
            </CardHeader>
            <CardBody className="px-4 py-6">
              <OccupancyChart />
              <p className="text-xs text-slate-500 mt-4 text-center">Last 7 days performance</p>
            </CardBody>
          </Card>
        </div>

        {/* Secondary Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Upcoming Check-ins */}
          <Card className="rounded-xl border-slate-700">
            <CardHeader className="border-b border-slate-700 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-50">Upcoming Check-ins</h2>
              <p className="text-xs text-slate-500 mt-1">Next 3 days</p>
            </CardHeader>
            <CardBody className="px-6 py-6">
              <UpcomingCheckIns />
            </CardBody>
          </Card>

          {/* Maintenance Alerts */}
          <Card className="rounded-xl border-slate-700">
            <CardHeader className="border-b border-slate-700 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-50">Maintenance Alerts</h2>
              <p className="text-xs text-slate-500 mt-1">Active issues</p>
            </CardHeader>
            <CardBody className="px-6 py-6">
              <MaintenanceAlertsSection />
            </CardBody>
          </Card>

          {/* Quick Actions */}
          <Card className="rounded-xl border-slate-700">
            <CardHeader className="border-b border-slate-700 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-50">Quick Actions</h2>
              <p className="text-xs text-slate-500 mt-1">Common tasks</p>
            </CardHeader>
            <CardBody className="px-6 py-6">
              <QuickActionsPanel />
            </CardBody>
          </Card>
        </div>

        {/* Activity Feed */}
        <Card className="rounded-xl border-slate-700">
          <CardHeader className="border-b border-slate-700 px-6 py-4">
            <h2 className="text-xl font-bold text-slate-50">Recent Activity</h2>
            <p className="text-xs text-slate-500 mt-1">System activity and updates</p>
          </CardHeader>
          <CardBody className="px-6 py-6">
            <ActivityFeed />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
