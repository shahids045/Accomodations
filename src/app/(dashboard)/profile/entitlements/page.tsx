'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { trpc } from '@/app/_trpc/client';
import { EntitlementMeter } from '@/components/profile/EntitlementMeter';

export default function EntitlementsPage() {
  const { status } = useSession();

  const balanceQuery = trpc.employee.getEntitlementBalance.useQuery(undefined, {
    enabled: status === 'authenticated',
  });

  const historyQuery = trpc.employee.getEntitlementHistory.useQuery(
    { limit: 50 },
    {
      enabled: status === 'authenticated',
    }
  );

  if (status === 'loading') {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    return <div className="p-6 text-center">Please sign in to view your entitlements.</div>;
  }

  if (!balanceQuery.data) {
    return <div className="p-6 text-center">No entitlement data found.</div>;
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Entitlement Tracker</h1>
        <p className="mt-2 text-gray-600">
          View your accommodation night entitlements and usage history
        </p>
      </div>

      {/* Entitlement Overview */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-6 text-xl font-semibold">Your Entitlement Balance</h2>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Visual Meter */}
          <div className="flex items-center justify-center">
            <EntitlementMeter
              used={balanceQuery.data.used}
              available={balanceQuery.data.balance}
              total={balanceQuery.data.total}
              size="large"
            />
          </div>

          {/* Stats */}
          <div className="space-y-4">
            <div className="rounded-lg bg-blue-50 p-4">
              <div className="text-sm font-medium text-blue-600">Available Nights</div>
              <div className="mt-2 text-4xl font-bold text-blue-600">
                {balanceQuery.data.balance}
              </div>
            </div>

            <div className="rounded-lg bg-orange-50 p-4">
              <div className="text-sm font-medium text-orange-600">Nights Used</div>
              <div className="mt-2 text-4xl font-bold text-orange-600">
                {balanceQuery.data.used}
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <div className="text-sm font-medium text-gray-600">Total Entitlement</div>
              <div className="mt-2 text-4xl font-bold text-gray-600">
                {balanceQuery.data.total}
              </div>
            </div>

            <div className="text-sm text-gray-600">
              <p>
                You have used{' '}
                <strong>
                  {balanceQuery.data.total > 0
                    ? Math.round((balanceQuery.data.used / balanceQuery.data.total) * 100)
                    : 0}
                  %
                </strong>{' '}
                of your annual entitlement
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Entitlement Rules */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold">Entitlement Policy</h2>

        <div className="space-y-3 text-sm text-gray-700">
          <p>
            <strong>Annual Entitlement:</strong> Your entitlement is calculated based on your grade
            level and years of service. It resets annually on your tenure anniversary.
          </p>

          <p>
            <strong>Booking Rules:</strong> Maximum 2 weeks per booking, maximum 4 weeks per year.
            Blackout dates apply to peak seasons (Dec 20 - Jan 5, Jul 1 - Aug 31).
          </p>

          <p>
            <strong>Entitlement Use:</strong> Each night of accommodation uses 1 entitlement point.
            Fractional nights are rounded up.
          </p>

          <p>
            <strong>Carryover:</strong> Up to 5 unused nights may carry over to the next year if
            approved by your manager.
          </p>

          <p>
            <strong>Changes:</strong> Entitlements may be adjusted due to leave without pay or
            promotion. HR will notify you of any changes.
          </p>
        </div>
      </div>

      {/* Booking History */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold">Booking History</h2>

        {historyQuery.isLoading ? (
          <div className="text-center text-gray-600">Loading history...</div>
        ) : historyQuery.data && historyQuery.data.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-300 bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold">Property</th>
                  <th className="px-4 py-3 text-left font-semibold">Check-In</th>
                  <th className="px-4 py-3 text-left font-semibold">Check-Out</th>
                  <th className="px-4 py-3 text-center font-semibold">Nights</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                </tr>
              </thead>

              <tbody>
                {historyQuery.data.items.map((booking) => (
                  <tr key={booking.bookingId} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {booking.propertyName}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {booking.checkIn.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {booking.checkOut.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-blue-600">
                      {booking.nightsUsed}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          booking.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center text-gray-600">No bookings found</div>
        )}
      </div>
    </div>
  );
}
