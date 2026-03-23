'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MaintenanceCalendar } from '@/components/maintenance/MaintenanceCalendar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertTriangle, Plus, Calendar } from 'lucide-react';
import Link from 'next/link';
import type { CalendarMonthView } from '@/server/services/maintenance-schedule.service';

/**
 * Maintenance Schedule Page
 *
 * Calendar view and list of scheduled maintenance tasks
 */
export default function SchedulePage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [propertyId, setPropertyId] = useState<string>('');

  // Fetch properties
  const { data: properties } = useQuery({
    queryKey: ['property.list'],
    queryFn: () =>
      api.property.list.query({
        page: 1,
        limit: 100,
        status: 'ACTIVE',
      }),
  });

  // Fetch calendar view
  const { data: calendarView, isLoading: calendarLoading } = useQuery({
    queryKey: ['maintenance.schedule.calendarView', propertyId, year, month],
    queryFn: () =>
      api.maintenance.schedule.calendarView.query({
        propertyId: propertyId || (properties?.properties?.[0]?.id || ''),
        year,
        month,
      }),
    enabled: !!propertyId || (properties?.properties && properties.properties.length > 0),
  });

  // Fetch overdue schedules
  const { data: overdueSchedules } = useQuery({
    queryKey: ['maintenance.schedule.getOverdue', propertyId],
    queryFn: () =>
      api.maintenance.schedule.getOverdue.query({
        propertyId: propertyId || (properties?.properties?.[0]?.id || ''),
      }),
    enabled: !!propertyId || (properties?.properties && properties.properties.length > 0),
  });

  // Fetch upcoming schedules
  const { data: upcomingSchedules } = useQuery({
    queryKey: ['maintenance.schedule.getUpcoming', propertyId],
    queryFn: () =>
      api.maintenance.schedule.getUpcoming.query({
        propertyId: propertyId || (properties?.properties?.[0]?.id || ''),
        days: 30,
      }),
    enabled: !!propertyId || (properties?.properties && properties.properties.length > 0),
  });

  const selectedProperty =
    propertyId ||
    (properties?.properties && properties.properties.length > 0
      ? properties.properties[0]?.id
      : '');

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const frequencyColor: Record<string, string> = {
    DAILY: 'bg-blue-100 text-blue-800',
    WEEKLY: 'bg-purple-100 text-purple-800',
    MONTHLY: 'bg-green-100 text-green-800',
    QUARTERLY: 'bg-orange-100 text-orange-800',
    ANNUAL: 'bg-red-100 text-red-800',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Maintenance Schedule</h1>
          <p className="text-slate-400 mt-2">View and manage recurring maintenance tasks</p>
        </div>
        <Link href="/maintenance/schedule/new">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Schedule
          </Button>
        </Link>
      </div>

      {/* Property Filter */}
      {properties && properties.properties && properties.properties.length > 0 && (
        <Card className="bg-slate-900 border-slate-800 p-4">
          <Label className="text-slate-300 mb-2">Filter by Property</Label>
          <Select
            value={selectedProperty || ''}
            onValueChange={setPropertyId}
          >
            <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100 w-full md:w-64">
              <SelectValue placeholder="Select property" />
            </SelectTrigger>
            <SelectContent>
              {properties.properties.map((prop: any) => (
                <SelectItem key={prop.id} value={prop.id}>
                  {prop.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>
      )}

      {/* Alerts */}
      {overdueSchedules && overdueSchedules.length > 0 && (
        <div className="p-4 bg-orange-500/10 border border-orange-500/50 rounded-lg flex gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-orange-400 font-medium">Overdue Tasks</p>
            <p className="text-orange-300 text-sm">
              {overdueSchedules.length} maintenance task{overdueSchedules.length !== 1 ? 's are' : ' is'} overdue
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          {calendarLoading ? (
            <Card className="bg-slate-900 border-slate-800 p-8 text-center text-slate-400">
              Loading calendar...
            </Card>
          ) : calendarView ? (
            <MaintenanceCalendar
              monthData={calendarView as CalendarMonthView}
              onNavigate={(y, m) => {
                setYear(y);
                setMonth(m);
              }}
            />
          ) : null}
        </div>

        {/* Statistics Sidebar */}
        <div className="space-y-6">
          {/* Stats Card */}
          {selectedProperty && (
            <Card className="bg-slate-900 border-slate-800 p-6">
              <h3 className="text-lg font-semibold text-slate-100 mb-4">Statistics</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-slate-400 text-sm">Active Schedules</p>
                  <p className="text-2xl font-bold text-slate-100">
                    {upcomingSchedules ? upcomingSchedules.length : 0}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Overdue</p>
                  <p className="text-2xl font-bold text-orange-500">
                    {overdueSchedules ? overdueSchedules.length : 0}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Overdue Tasks */}
          {overdueSchedules && overdueSchedules.length > 0 && (
            <Card className="bg-slate-900 border-slate-800 p-6">
              <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Overdue Tasks
              </h3>
              <div className="space-y-2">
                {overdueSchedules.slice(0, 5).map((schedule) => (
                  <div key={schedule.id} className="text-sm">
                    <p className="text-slate-100 font-medium truncate">{schedule.taskName}</p>
                    <p className="text-slate-500 text-xs">
                      Due: {formatDate(schedule.nextDue)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Upcoming Tasks Table */}
      {upcomingSchedules && upcomingSchedules.length > 0 && (
        <Card className="bg-slate-900 border-slate-800">
          <div className="p-6 border-b border-slate-700">
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Upcoming Tasks (Next 30 Days)
            </h2>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700 hover:bg-slate-800">
                  <TableHead className="text-slate-300">Task Name</TableHead>
                  <TableHead className="text-slate-300">Frequency</TableHead>
                  <TableHead className="text-slate-300">Next Due</TableHead>
                  <TableHead className="text-slate-300">Room</TableHead>
                  <TableHead className="text-slate-300">Assigned Team</TableHead>
                  <TableHead className="text-slate-300">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upcomingSchedules.map((schedule) => {
                  const isOverdue = new Date(schedule.nextDue) < new Date();
                  return (
                    <TableRow key={schedule.id} className="border-slate-700 hover:bg-slate-800">
                      <TableCell className="text-slate-100 font-medium">
                        {schedule.taskName}
                      </TableCell>
                      <TableCell>
                        <Badge className={frequencyColor[schedule.frequency] || 'bg-gray-100 text-gray-800'}>
                          {schedule.frequency}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-400">
                        {formatDate(schedule.nextDue)}
                      </TableCell>
                      <TableCell className="text-slate-400">
                        {schedule.room?.name || '-'}
                      </TableCell>
                      <TableCell className="text-slate-400">
                        {schedule.assignedTeam || '-'}
                      </TableCell>
                      <TableCell>
                        {isOverdue ? (
                          <Badge className="bg-red-100 text-red-800">Overdue</Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">Scheduled</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

function Label({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <label className={`text-sm font-medium ${className}`}>{children}</label>;
}
