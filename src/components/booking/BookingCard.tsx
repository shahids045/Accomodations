/**
 * Booking Card Component
 * Displays a summary of a booking with key information and actions
 */

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

interface BookingCardProps {
  id: string;
  propertyName: string;
  roomName: string;
  guestName: string;
  guestEmail: string;
  checkIn: Date | string;
  checkOut: Date | string;
  status: string;
  bookingType: string;
  totalPrice: number;
  nights: number;
}

export function BookingCard({
  id,
  propertyName,
  roomName,
  guestName,
  guestEmail,
  checkIn,
  checkOut,
  status,
  bookingType,
  totalPrice,
  nights,
}: BookingCardProps) {
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const statusColor = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-green-100 text-green-800',
    CHECKED_IN: 'bg-blue-100 text-blue-800',
    CHECKED_OUT: 'bg-gray-100 text-gray-800',
    CANCELLED: 'bg-red-100 text-red-800',
  }[status] || 'bg-gray-100 text-gray-800';

  return (
    <Card className="p-4 hover:shadow-lg transition">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{propertyName}</h3>
          <p className="text-sm text-gray-600">{roomName}</p>
        </div>
        <Badge className={statusColor}>{status}</Badge>
      </div>

      <div className="space-y-2 mb-4 text-sm">
        <p className="text-gray-700">
          <span className="font-medium">Guest:</span> {guestName}
        </p>
        <p className="text-gray-700">
          <span className="font-medium">Dates:</span>{' '}
          {formatDate(checkIn)} - {formatDate(checkOut)} ({nights} nights)
        </p>
        <p className="text-gray-700">
          <span className="font-medium">Total:</span> ${totalPrice.toFixed(2)}
        </p>
      </div>

      <div className="flex gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href={`/bookings/${id}`}>View Details</Link>
        </Button>
        {status === 'PENDING' && (
          <Button asChild size="sm" variant="ghost">
            <Link href={`/bookings/${id}?action=cancel`}>Cancel</Link>
          </Button>
        )}
      </div>
    </Card>
  );
}
