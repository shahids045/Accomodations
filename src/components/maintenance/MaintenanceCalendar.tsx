/**
 * Maintenance Calendar Component
 *
 * Monthly grid view showing maintenance tasks with day indicators
 */

'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { CalendarMonthView, CalendarTask } from '@/server/services/maintenance-schedule.service';

interface MaintenanceCalendarProps {
  monthData: CalendarMonthView;
  onDateClick?: (date: Date) => void;
  onTaskClick?: (task: CalendarTask) => void;
  onNavigate?: (year: number, month: number) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function MaintenanceCalendar({
  monthData,
  onDateClick,
  onTaskClick,
  onNavigate,
}: MaintenanceCalendarProps) {
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(monthData.year, monthData.month);
  const firstDay = getFirstDayOfMonth(monthData.year, monthData.month);
  const days: (number | null)[] = [];

  // Add empty days for days before month starts
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Add days of month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const handlePrevMonth = () => {
    if (onNavigate) {
      if (monthData.month === 0) {
        onNavigate(monthData.year - 1, 11);
      } else {
        onNavigate(monthData.year, monthData.month - 1);
      }
    }
  };

  const handleNextMonth = () => {
    if (onNavigate) {
      if (monthData.month === 11) {
        onNavigate(monthData.year + 1, 0);
      } else {
        onNavigate(monthData.year, monthData.month + 1);
      }
    }
  };

  const getTasksForDay = (day: number) => {
    return monthData.tasks.filter((task) => task.dueDate.getDate() === day);
  };

  return (
    <Card className="p-6 bg-slate-950 border-slate-800">
      {/* Header with Navigation */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-slate-100">
          {MONTHS[monthData.month]} {monthData.year}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevMonth}
            className="border-slate-700 hover:bg-slate-900"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextMonth}
            className="border-slate-700 hover:bg-slate-900"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-slate-400 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, idx) => {
          const hasTask = day !== null && monthData.daysWithTasks.has(day);
          const dayTasks = day !== null ? getTasksForDay(day) : [];
          const hasOverdue = dayTasks.some((task) => task.isOverdue);

          return (
            <div
              key={idx}
              onClick={() => {
                if (day !== null && onDateClick) {
                  onDateClick(new Date(monthData.year, monthData.month, day));
                }
              }}
              className={`
                aspect-square p-2 rounded-lg border transition-colors
                ${day === null
                  ? 'bg-slate-900 border-slate-800'
                  : `border-slate-700 cursor-pointer hover:bg-slate-800
                  ${hasTask ? 'bg-slate-800' : 'bg-slate-900'}`
                }
              `}
            >
              {day !== null && (
                <div className="h-full flex flex-col">
                  <span className={`text-sm font-semibold ${hasTask ? 'text-slate-100' : 'text-slate-500'}`}>
                    {day}
                  </span>
                  {hasTask && (
                    <div className="mt-1 flex gap-1">
                      {dayTasks.slice(0, 2).map((task) => (
                        <button
                          key={task.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onTaskClick) onTaskClick(task);
                          }}
                          className="group flex-1 relative"
                        >
                          <Circle
                            className={`h-2 w-2 ${
                              hasOverdue ? 'fill-red-500 text-red-500' : 'fill-blue-500 text-blue-500'
                            }`}
                          />
                          <div className="absolute bottom-full left-0 mb-1 hidden group-hover:block bg-slate-700 text-slate-100 text-xs px-2 py-1 rounded whitespace-nowrap z-10 border border-slate-600">
                            {task.taskName}
                          </div>
                        </button>
                      ))}
                      {dayTasks.length > 2 && (
                        <span className="text-xs text-slate-400">+{dayTasks.length - 2}</span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-slate-700 flex gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Circle className="h-2 w-2 fill-blue-500 text-blue-500" />
          <span className="text-slate-400">Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <Circle className="h-2 w-2 fill-red-500 text-red-500" />
          <span className="text-slate-400">Overdue</span>
        </div>
      </div>
    </Card>
  );
}
