import React from 'react';
import Link from 'next/link';
import type { Notification } from '@prisma/client';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead?: () => void;
  onDelete?: () => void;
}

/**
 * NotificationItem Component
 * Displays an individual notification with actions
 */
export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onMarkAsRead,
  onDelete,
}) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'BOOKING_CONFIRMATION':
      case 'BOOKING_CANCELLATION':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'PAYMENT_RECEIVED':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'MAINTENANCE_UPDATE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'SECURITY_ALERT':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'SYSTEM_ANNOUNCEMENT':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'TASK_ASSIGNMENT':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'REMINDER':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTypeLabel = (type: string) => {
    return type.replace(/_/g, ' ');
  };

  const timeAgo = (date: Date) => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const content = (
    <div
      className={`flex items-start gap-4 rounded-lg border-l-4 p-4 ${
        notification.isRead ? 'bg-gray-50' : 'bg-white'
      } transition-colors hover:bg-gray-50`}
    >
      {/* Type Badge */}
      <div className={`flex-shrink-0 rounded-full p-2 ${getTypeColor(notification.type)}`}>
        <svg
          className="h-5 w-5"
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M2.93 17.07A10 10 0 1117.07 2.93M9 11a1 1 0 11-2 0 1 1 0 012 0zm4 0a1 1 0 11-2 0 1 1 0 012 0zM9 7a1 1 0 100-2 1 1 0 000 2zm4-1a1 1 0 11-2 0 1 1 0 012 0z" />
        </svg>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="font-medium text-gray-900">{notification.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-gray-600">{notification.message}</p>

            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-block rounded-full px-2 py-1 text-xs font-semibold border ${getTypeColor(
                  notification.type
                )}`}
              >
                {getTypeLabel(notification.type)}
              </span>

              <span className="text-xs text-gray-500">{timeAgo(notification.createdAt)}</span>

              {!notification.isRead && (
                <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex-shrink-0 flex gap-2">
            {!notification.isRead && onMarkAsRead && (
              <button
                onClick={onMarkAsRead}
                className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                title="Mark as read"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </button>
            )}

            {onDelete && (
              <button
                onClick={onDelete}
                className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-red-600"
                title="Delete notification"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Action Link */}
        {notification.actionUrl && (
          <Link
            href={notification.actionUrl}
            className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline"
          >
            View Details
          </Link>
        )}
      </div>
    </div>
  );

  if (notification.actionUrl) {
    return (
      <Link href={notification.actionUrl}>
        {content}
      </Link>
    );
  }

  return content;
};
