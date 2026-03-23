'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
  bookedCount?: number;
}

interface TimeSlotGridProps {
  slots: TimeSlot[];
  selectedSlot?: string;
  onSelectSlot: (startTime: string, endTime: string) => void;
  loading?: boolean;
}

export function TimeSlotGrid({
  slots,
  selectedSlot,
  onSelectSlot,
  loading = false,
}: TimeSlotGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-16 bg-slate-200 rounded-lg animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-slate-600">No available time slots for this date</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {slots.map((slot) => {
        const slotId = `${slot.startTime}-${slot.endTime}`;
        const isSelected = selectedSlot === slotId;

        return (
          <button
            key={slotId}
            onClick={() => {
              if (slot.available) {
                onSelectSlot(slot.startTime, slot.endTime);
              }
            }}
            disabled={!slot.available}
            className={`p-4 rounded-lg font-medium text-sm transition-all ${
              isSelected
                ? 'ring-2 ring-green-500 bg-green-50 text-green-900'
                : slot.available
                  ? 'bg-white border border-slate-200 text-slate-900 hover:border-green-500 hover:bg-green-50 cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <div>{slot.startTime}</div>
            <div className="text-xs opacity-70">to {slot.endTime}</div>
            {!slot.available && <div className="text-xs mt-1">Full</div>}
          </button>
        );
      })}
    </div>
  );
}
