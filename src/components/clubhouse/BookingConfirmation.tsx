'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Users, AlertCircle } from 'lucide-react';
import { useState } from 'react';

interface BookingConfirmationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amenityName: string;
  date: Date;
  startTime: string;
  endTime: string;
  guestCount: number;
  specialRequests?: string;
  onConfirm: () => Promise<void>;
  isLoading?: boolean;
}

export function BookingConfirmation({
  open,
  onOpenChange,
  amenityName,
  date,
  startTime,
  endTime,
  guestCount,
  specialRequests,
  onConfirm,
  isLoading = false,
}: BookingConfirmationProps) {
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    try {
      setError(null);
      await onConfirm();
      onOpenChange(false);
    } catch (err) {
      setError((err as Error).message || 'Failed to confirm booking');
    }
  };

  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800">
        <DialogHeader>
          <DialogTitle className="text-white">Confirm Your Booking</DialogTitle>
          <DialogDescription className="text-slate-400">
            Please review your booking details before confirming
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Amenity Name */}
          <div className="bg-slate-900 rounded-lg p-4">
            <h3 className="font-semibold text-white mb-2">{amenityName}</h3>
          </div>

          {/* Details */}
          <div className="space-y-3">
            {/* Date */}
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-slate-400">Date</p>
                <p className="text-white font-medium">{formattedDate}</p>
              </div>
            </div>

            {/* Time */}
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-slate-400">Time</p>
                <p className="text-white font-medium">
                  {startTime} - {endTime}
                </p>
              </div>
            </div>

            {/* Guests */}
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-slate-400">Guests</p>
                <p className="text-white font-medium">{guestCount} guest{guestCount !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {/* Special Requests */}
            {specialRequests && (
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-slate-400">Special Requests</p>
                  <p className="text-white font-medium text-sm">{specialRequests}</p>
                </div>
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-900 border border-red-700 rounded-lg p-3">
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          )}

          {/* Terms */}
          <div className="bg-slate-900 rounded-lg p-3 border border-slate-800">
            <p className="text-xs text-slate-400">
              By confirming this booking, you agree to our cancellation and usage policies.
              You will receive a confirmation email shortly.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="border-slate-700 text-white hover:bg-slate-900"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
            className="bg-green-500 hover:bg-green-600"
          >
            {isLoading ? 'Confirming...' : 'Confirm Booking'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
