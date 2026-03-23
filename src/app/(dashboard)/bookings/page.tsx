'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

/**
 * Booking Status Badge Styles
 */
const statusStyles: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  CONFIRMED: { bg: 'bg-green-100', text: 'text-green-800' },
  CHECKED_IN: { bg: 'bg-blue-100', text: 'text-blue-800' },
  CHECKED_OUT: { bg: 'bg-gray-100', text: 'text-gray-800' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800' },
};

/**
 * Booking List Page
 * Server-side initial data fetch, client-side sorting and filtering
 */
export default function BookingsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [filters, setFilters] = useState({
    status: '' as string | undefined,
    bookingType: '' as string | undefined,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['bookings.list', page, limit, filters],
    queryFn: () =>
      api.booking.list.query({
        page,
        limit,
        status: filters.status,
        bookingType: filters.bookingType,
      }),
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const calculateNights = (checkIn: Date | string, checkOut: Date | string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return nights;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bookings</h1>
          <p className="text-gray-600 mt-1">Manage accommodation bookings</p>
        </div>
        <Button asChild>
          <a href="/bookings/new">New Booking</a>
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              value={filters.status || ''}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value || undefined })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CHECKED_IN">Checked In</option>
              <option value="CHECKED_OUT">Checked Out</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Type</label>
            <select
              value={filters.bookingType || ''}
              onChange={(e) =>
                setFilters({ ...filters, bookingType: e.target.value || undefined })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="">All Types</option>
              <option value="STANDARD">Standard</option>
              <option value="FAM_TRIP">FAM Trip</option>
              <option value="VIP">VIP</option>
              <option value="EMERGENCY">Emergency</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <Button
              onClick={() => {
                setPage(1);
                setFilters({ status: undefined, bookingType: undefined });
              }}
              variant="outline"
            >
              Reset
            </Button>
          </div>
        </div>
      </Card>

      {/* Bookings Table */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading bookings...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">Failed to load bookings</div>
        ) : !data?.bookings || data.bookings.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No bookings found</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Nights</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.bookings.map((booking: any) => {
                  const statusStyle = statusStyles[booking.status] || statusStyles.PENDING;
                  const nights = calculateNights(booking.checkIn, booking.checkOut);

                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="font-mono text-sm">
                        {booking.id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{booking.user?.name}</div>
                        <div className="text-sm text-gray-600">{booking.user?.email}</div>
                      </TableCell>
                      <TableCell>{booking.property?.name}</TableCell>
                      <TableCell>{booking.room?.name}</TableCell>
                      <TableCell>{formatDate(booking.checkIn)}</TableCell>
                      <TableCell>{formatDate(booking.checkOut)}</TableCell>
                      <TableCell>{nights} nights</TableCell>
                      <TableCell>
                        <Badge className={`${statusStyle.bg} ${statusStyle.text}`}>
                          {booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{booking.bookingType}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        ${booking.totalPrice.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            asChild
                            size="sm"
                            variant="ghost"
                          >
                            <a href={`/bookings/${booking.id}`}>View</a>
                          </Button>
                          {booking.status === 'PENDING' && (
                            <Button
                              asChild
                              size="sm"
                              variant="ghost"
                            >
                              <a href={`/bookings/${booking.id}?action=cancel`}>Cancel</a>
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination */}
            {data?.meta && (
              <div className="border-t p-4 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {(page - 1) * limit + 1} to{' '}
                  {Math.min(page * limit, data.meta.total)} of {data.meta.total} bookings
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    variant="outline"
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-2 px-4">
                    Page {page} of {data.meta.totalPages}
                  </div>
                  <Button
                    onClick={() => setPage(page + 1)}
                    disabled={!data.meta.hasMore}
                    variant="outline"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
