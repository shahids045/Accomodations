'use client';

import { useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

/**
 * Booking Detail Page
 * Shows complete booking information, approval timeline, payments, and actions
 */
export default function BookingDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const bookingId = params.id as string;
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking.getById', bookingId],
    queryFn: () => api.booking.getById.query({ id: bookingId }),
  });

  const { data: approvalHistory } = useQuery({
    queryKey: ['booking.approval.history', bookingId],
    queryFn: () => api.booking.approval.history.query({ bookingId }),
  });

  const cancelMutation = useMutation({
    mutationFn: (reason: string) =>
      api.booking.cancel.mutate({
        bookingId,
        reason,
      }),
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateNights = () => {
    if (!booking) return 0;
    const start = new Date(booking.checkIn);
    const end = new Date(booking.checkOut);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleCancel = async () => {
    if (!cancellationReason.trim()) return;
    await cancelMutation.mutateAsync(cancellationReason);
    setShowCancelModal(false);
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading booking details...</div>;
  }

  if (!booking) {
    return <div className="text-center py-8 text-red-600">Booking not found</div>;
  }

  const nights = calculateNights();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Booking Details</h1>
          <p className="text-gray-600 mt-1">ID: {booking.id}</p>
        </div>
        <div className="flex gap-2">
          {booking.status === 'PENDING' && (
            <Button
              variant="destructive"
              onClick={() => setShowCancelModal(true)}
            >
              Cancel Booking
            </Button>
          )}
          {booking.status === 'CONFIRMED' && (
            <Button variant="outline">Check In</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Status Card */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Booking Status</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Status</label>
                <div className="mt-1">
                  <Badge
                    className={
                      booking.status === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800'
                        : booking.status === 'CONFIRMED'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                    }
                  >
                    {booking.status}
                  </Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Type</label>
                <p className="text-lg font-medium mt-1">{booking.bookingType}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Approval Status</label>
                <p className="text-lg font-medium mt-1">{booking.approvalStatus}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Created</label>
                <p className="text-sm mt-1">{formatDate(booking.createdAt)}</p>
              </div>
            </div>
          </Card>

          {/* Property & Room Details */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Property & Room</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Property</label>
                <p className="text-lg font-medium mt-1">{booking.property?.name}</p>
                <p className="text-sm text-gray-600">{booking.property?.address}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Room</label>
                <p className="text-lg font-medium mt-1">{booking.room?.name}</p>
                <p className="text-sm text-gray-600">Type: {booking.room?.type}</p>
              </div>
            </div>
          </Card>

          {/* Dates & Duration */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Dates & Duration</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Check-in</label>
                <p className="text-lg font-medium mt-1">{formatDate(booking.checkIn)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Check-out</label>
                <p className="text-lg font-medium mt-1">{formatDate(booking.checkOut)}</p>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-600">Duration</label>
                <p className="text-lg font-medium mt-1">{nights} nights</p>
              </div>
            </div>
          </Card>

          {/* Guest Information */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Guest Information</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600">Name</label>
                <p className="text-lg font-medium mt-1">{booking.user?.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Email</label>
                <p className="text-sm mt-1">{booking.user?.email}</p>
              </div>
            </div>
          </Card>

          {/* Special Requests */}
          {booking.specialRequests && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Special Requests</h2>
              <p className="text-gray-700">{booking.specialRequests}</p>
            </Card>
          )}

          {/* Approval Timeline */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Approval Workflow</h2>
            {booking.approvals && booking.approvals.length > 0 ? (
              <div className="space-y-4">
                {booking.approvals.map((approval: any, index: number) => (
                  <div key={approval.id} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                          approval.status === 'APPROVED'
                            ? 'bg-green-500'
                            : approval.status === 'REJECTED'
                              ? 'bg-red-500'
                              : 'bg-gray-400'
                        }`}
                      >
                        {index + 1}
                      </div>
                      {index < booking.approvals.length - 1 && (
                        <div className="w-0.5 h-8 bg-gray-300 mt-2"></div>
                      )}
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Level {approval.level}</span>
                        <Badge
                          variant={
                            approval.status === 'APPROVED'
                              ? 'default'
                              : approval.status === 'REJECTED'
                                ? 'destructive'
                                : 'secondary'
                          }
                        >
                          {approval.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Approver: {approval.approver?.name || approval.approver?.email}
                      </p>
                      {approval.comments && (
                        <p className="text-sm text-gray-700 mt-2 italic">
                          &quot;{approval.comments}&quot;
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No approvals yet</p>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Price Summary */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Price Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Room Rate</span>
                <span>${booking.room?.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Nights</span>
                <span>{nights}</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-semibold">
                <span>Total</span>
                <span>${booking.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </Card>

          {/* Payment Status */}
          {booking.payments && booking.payments.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Payments</h2>
              <div className="space-y-3">
                {booking.payments.map((payment: any) => (
                  <div key={payment.id} className="text-sm border-b pb-3">
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">${payment.amount.toFixed(2)}</span>
                      <Badge
                        variant={
                          payment.status === 'COMPLETED'
                            ? 'default'
                            : payment.status === 'FAILED'
                              ? 'destructive'
                              : 'secondary'
                        }
                      >
                        {payment.status}
                      </Badge>
                    </div>
                    <p className="text-gray-600">Method: {payment.method}</p>
                    <p className="text-gray-600">ID: {payment.transactionId.slice(0, 12)}...</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Cancel Booking?</h2>
            <p className="text-gray-600 mb-4">
              Cancellation will be processed according to our cancellation policy.
            </p>
            <textarea
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="Please provide a reason for cancellation (minimum 5 characters)"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-4 h-24"
            />
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowCancelModal(false)}
              >
                Keep Booking
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancel}
                disabled={cancellationReason.length < 5 || cancelMutation.isPending}
              >
                {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Booking'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
