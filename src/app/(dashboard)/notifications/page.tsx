'use client';

import React, { useState, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { trpc } from '@/app/_trpc/client';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import type { NotificationType } from '@prisma/client';

export default function NotificationsPage() {
  const { status } = useSession();
  const [page, setPage] = useState(1);
  const [filterType, setFilterType] = useState<NotificationType | 'ALL'>('ALL');
  const [filterRead, setFilterRead] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');

  const notificationsQuery = trpc.notification.list.useQuery(
    {
      page,
      limit: 20,
      type: filterType !== 'ALL' ? filterType : undefined,
      isRead: filterRead === 'UNREAD' ? false : filterRead === 'READ' ? true : undefined,
    },
    {
      enabled: status === 'authenticated',
    }
  );

  const markAllAsReadMutation = trpc.notification.markAllAsRead.useMutation({
    onSuccess: () => {
      notificationsQuery.refetch();
    },
  });

  const markAsReadMutation = trpc.notification.markAsRead.useMutation({
    onSuccess: () => {
      notificationsQuery.refetch();
    },
  });

  const deleteMutation = trpc.notification.delete.useMutation({
    onSuccess: () => {
      notificationsQuery.refetch();
    },
  });

  if (status === 'loading') {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    return <div className="p-6 text-center">Please sign in to view your notifications.</div>;
  }

  if (!notificationsQuery.data) {
    return <div className="p-6 text-center">Loading notifications...</div>;
  }

  // Group notifications by date
  const groupedByDate = useMemo(() => {
    const groups: Record<string, (typeof notificationsQuery.data.items)[0][]> = {};

    notificationsQuery.data.items.forEach((notification) => {
      const date = new Date(notification.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(notification);
    });

    return groups;
  }, [notificationsQuery.data.items]);

  const unreadCount = notificationsQuery.data.items.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="mt-2 text-gray-600">Manage your notifications and alerts</p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isPending}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Mark All as Read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Filter by Type</label>
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value as NotificationType | 'ALL');
              setPage(1);
            }}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
          >
            <option value="ALL">All Types</option>
            <option value="BOOKING_CONFIRMATION">Booking Confirmation</option>
            <option value="BOOKING_CANCELLATION">Booking Cancellation</option>
            <option value="PAYMENT_RECEIVED">Payment Received</option>
            <option value="MAINTENANCE_UPDATE">Maintenance Update</option>
            <option value="SECURITY_ALERT">Security Alert</option>
            <option value="SYSTEM_ANNOUNCEMENT">System Announcement</option>
            <option value="TASK_ASSIGNMENT">Task Assignment</option>
            <option value="REMINDER">Reminder</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Filter by Status</label>
          <select
            value={filterRead}
            onChange={(e) => {
              setFilterRead(e.target.value as 'ALL' | 'UNREAD' | 'READ');
              setPage(1);
            }}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
          >
            <option value="ALL">All Notifications</option>
            <option value="UNREAD">Unread Only</option>
            <option value="READ">Read Only</option>
          </select>
        </div>
      </div>

      {/* Notifications List */}
      {Object.keys(groupedByDate).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([date, notifications]) => (
            <div key={date}>
              <h2 className="sticky top-0 mb-3 bg-gray-50 px-1 py-2 text-sm font-semibold text-gray-700">
                {date}
              </h2>

              <div className="space-y-2">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={() => markAsReadMutation.mutate({ notificationId: notification.id })}
                    onDelete={() => deleteMutation.mutate({ notificationId: notification.id })}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <div className="text-gray-600">
            <p className="text-lg font-medium">No notifications</p>
            <p className="mt-1 text-sm">You&apos;re all caught up!</p>
          </div>
        </div>
      )}

      {/* Pagination */}
      {notificationsQuery.data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            Previous
          </button>

          <span className="text-sm text-gray-600">
            Page {page} of {notificationsQuery.data.pagination.totalPages}
          </span>

          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={!notificationsQuery.data.pagination.hasMore}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
