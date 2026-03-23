'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

/**
 * Calendar View Page
 * Shows monthly calendar with room occupancy
 */
export default function BookingCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2024, 0, 1)); // January 2024
  const [propertyId, setPropertyId] = useState('');

  // Fetch properties for filter
  const { data: propertiesData } = useQuery({
    queryKey: ['properties.list'],
    queryFn: () =>
      api.property.list.query({
        page: 1,
        limit: 100,
      }),
  });

  const properties = propertiesData?.properties || [];

  // Fetch calendar data
  const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const { data: calendarData } = useQuery({
    queryKey: ['booking.getCalendar', propertyId, startDate, endDate],
    enabled: !!propertyId,
    queryFn: () =>
      api.booking.getCalendar.query({
        propertyId,
        startDate,
        endDate,
      }),
  });

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const goToPreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const statusColors: Record<string, string> = {
    CONFIRMED: 'bg-green-100 border-green-500',
    PENDING: 'bg-yellow-100 border-yellow-500',
    CHECKED_IN: 'bg-blue-100 border-blue-500',
    CHECKED_OUT: 'bg-gray-100 border-gray-500',
    CANCELLED: 'bg-red-100 border-red-500',
  };

  const days = Array.from({ length: getDaysInMonth(currentDate) }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: getFirstDayOfMonth(currentDate) }, (_, i) => i);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Booking Calendar</h1>
        <p className="text-gray-600 mt-1">View property occupancy</p>
      </div>

      {/* Property Filter */}
      <Card className="p-4">
        <label className="block text-sm font-medium mb-2">Select Property</label>
        <select
          value={propertyId}
          onChange={(e) => setPropertyId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="">Choose a property...</option>
          {properties.map((property: any) => (
            <option key={property.id} value={property.id}>
              {property.name} ({property.city})
            </option>
          ))}
        </select>
      </Card>

      {propertyId && (
        <Card className="p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {currentDate.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={goToPreviousMonth}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                ← Previous
              </button>
              <button
                onClick={goToNextMonth}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center font-semibold text-sm py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Empty cells for days before month starts */}
            {emptyDays.map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square"></div>
            ))}

            {/* Days of the month */}
            {days.map((day) => {
              const dateStr = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth(),
                day
              ).toISOString();

              const dayBookings = calendarData?.days?.filter(
                (d: any) => new Date(d.date).getDate() === day
              ) || [];

              const booking = dayBookings[0];

              return (
                <div
                  key={day}
                  className={`aspect-square p-2 border-2 rounded-lg text-sm flex flex-col justify-start ${
                    booking && booking.isBooked
                      ? statusColors[booking.status] || 'bg-gray-50 border-gray-200'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="font-semibold text-xs">{day}</div>
                  {booking && booking.isBooked && (
                    <div className="mt-1">
                      <Badge className="text-xs">{booking.status}</Badge>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 pt-6 border-t grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(statusColors).map(([status, colors]) => (
              <div key={status} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded border-2 ${colors}`}></div>
                <span className="text-sm">{status}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
