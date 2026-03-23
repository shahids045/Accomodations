import React, { useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { trpc } from '@/app/_trpc/client';

/**
 * NotificationBell Component
 * Header notification bell with unread count badge
 */
export const NotificationBell: React.FC = () => {
  const { status } = useSession();

  const unreadCountQuery = trpc.notification.getUnreadCount.useQuery(undefined, {
    enabled: status === 'authenticated',
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  if (status !== 'authenticated' || !unreadCountQuery.data) {
    return null;
  }

  const unreadCount = unreadCountQuery.data.unreadCount;

  return (
    <Link href="/notifications" className="relative inline-block">
      <button className="rounded-full p-2 text-gray-600 hover:bg-gray-100">
        {/* Bell Icon */}
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0 inline-block h-5 w-5 rounded-full bg-red-600 px-1 text-center text-xs font-bold text-white leading-5">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
    </Link>
  );
};
