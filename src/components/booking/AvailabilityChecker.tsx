/**
 * Availability Checker Component
 * Real-time room availability checking with visual feedback
 */

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Badge } from '@/components/ui/badge';

interface AvailabilityCheckerProps {
  roomId: string;
  onAvailabilityChange?: (isAvailable: boolean) => void;
}

export function AvailabilityChecker({
  roomId,
  onAvailabilityChange,
}: AvailabilityCheckerProps) {
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);

  // Check availability when dates change
  const { data: availability, isLoading } = useQuery({
    queryKey: ['booking.checkAvailability', roomId, checkIn, checkOut],
    enabled: !!roomId && !!checkIn && !!checkOut && checkOut > checkIn,
    queryFn: () =>
      api.booking.checkAvailability.query({
        roomId,
        checkIn: checkIn!,
        checkOut: checkOut!,
      }),
  });

  useEffect(() => {
    if (availability) {
      onAvailabilityChange?.(availability.isAvailable);
    }
  }, [availability, onAvailabilityChange]);

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / oneDay);
  };

  const nights = calculateNights();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Check-in Date</label>
          <input
            type="date"
            value={checkIn ? checkIn.toISOString().split('T')[0] : ''}
            onChange={(e) => setCheckIn(e.target.value ? new Date(e.target.value) : null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Check-out Date</label>
          <input
            type="date"
            value={checkOut ? checkOut.toISOString().split('T')[0] : ''}
            onChange={(e) => setCheckOut(e.target.value ? new Date(e.target.value) : null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            min={checkIn ? new Date(checkIn.getTime() + 1000 * 60 * 60 * 24).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {checkIn && checkOut && (
        <div className="space-y-3">
          <div className="p-3 bg-gray-50 rounded-lg text-sm">
            <p>
              <span className="font-medium">Duration:</span> {nights} night
              {nights !== 1 ? 's' : ''}
            </p>
          </div>

          {isLoading && (
            <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
              Checking availability...
            </div>
          )}

          {availability && !isLoading && (
            <div
              className={`p-3 rounded-lg text-sm ${
                availability.isAvailable
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              {availability.isAvailable ? (
                <div>
                  <p className="font-medium">✓ Room is available</p>
                  <p className="text-xs mt-1">Book now before availability changes</p>
                </div>
              ) : (
                <div>
                  <p className="font-medium">✗ Room is not available</p>
                  {availability.conflicts && availability.conflicts.length > 0 && (
                    <div className="text-xs mt-2 space-y-1">
                      <p className="font-medium">Conflicting bookings:</p>
                      {availability.conflicts.map((conflict) => (
                        <p key={conflict.bookingId}>
                          {new Date(conflict.checkIn).toLocaleDateString()} -{' '}
                          {new Date(conflict.checkOut).toLocaleDateString()}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
