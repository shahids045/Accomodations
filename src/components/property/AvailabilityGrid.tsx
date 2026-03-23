import Badge from '@/components/ui/badge';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface AvailabilityEntry {
  date: Date;
  available: boolean;
  blocked: boolean;
  blockReason?: string;
  price?: number;
  bookingId?: string;
}

interface AvailabilityGridProps {
  availability: AvailabilityEntry[];
  roomName: string;
}

export default function AvailabilityGrid({ availability, roomName }: AvailabilityGridProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  if (availability.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No availability data</p>
      </div>
    );
  }

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthStr = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">{roomName} - Availability</h3>
          <div className="flex items-center gap-2">
            <button className="p-1 hover:bg-gray-100 rounded">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium min-w-[150px] text-center">{monthStr}</span>
            <button className="p-1 hover:bg-gray-100 rounded">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {days.map((day) => (
            <div key={day} className="text-center text-sm font-medium text-gray-600">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {availability.map((entry, idx) => {
            let bgColor = 'bg-green-100';
            let textColor = 'text-green-800';
            let borderColor = 'border-green-300';

            if (entry.blocked) {
              bgColor = 'bg-gray-100';
              textColor = 'text-gray-800';
              borderColor = 'border-gray-300';
            } else if (!entry.available) {
              bgColor = 'bg-red-100';
              textColor = 'text-red-800';
              borderColor = 'border-red-300';
            }

            return (
              <div
                key={idx}
                className={`p-2 text-center text-sm font-medium rounded border-2 ${bgColor} ${textColor} ${borderColor} cursor-help`}
                title={
                  entry.blocked
                    ? entry.blockReason || 'Blocked'
                    : entry.available
                      ? `Available - $${entry.price || 'TBD'}`
                      : entry.bookingId
                        ? 'Booked'
                        : 'Unavailable'
                }
              >
                {new Date(entry.date).getDate()}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 border-2 border-green-300 rounded"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-100 border-2 border-red-300 rounded"></div>
          <span>Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 border-2 border-gray-300 rounded"></div>
          <span>Blocked</span>
        </div>
      </div>
    </div>
  );
}
