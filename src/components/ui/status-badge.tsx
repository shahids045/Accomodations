import React from 'react';
import { cn } from '@/lib/utils';
import Badge from './badge';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
export type PropertyStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'MAINTENANCE' | 'BOOKED';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'IN_REVIEW';

type Status = BookingStatus | PropertyStatus | ApprovalStatus | string;

const statusVariantMap: Record<Status, 'primary' | 'secondary' | 'success' | 'warning' | 'danger'> = {
  // Booking statuses
  PENDING: 'warning',
  CONFIRMED: 'success',
  CANCELLED: 'danger',
  COMPLETED: 'success',
  NO_SHOW: 'danger',

  // Property statuses
  AVAILABLE: 'success',
  UNAVAILABLE: 'danger',
  MAINTENANCE: 'warning',
  BOOKED: 'primary',

  // Approval statuses
  APPROVED: 'success',
  REJECTED: 'danger',
  IN_REVIEW: 'warning',
};

const statusLabelMap: Record<Status, string> = {
  // Booking statuses
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
  NO_SHOW: 'No Show',

  // Property statuses
  AVAILABLE: 'Available',
  UNAVAILABLE: 'Unavailable',
  MAINTENANCE: 'Maintenance',
  BOOKED: 'Booked',

  // Approval statuses
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  IN_REVIEW: 'In Review',
};

interface StatusBadgeProps {
  status: Status;
  showDot?: boolean;
}

const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ status, showDot = true }, ref) => {
    const variant = statusVariantMap[status] || 'primary';
    const label = statusLabelMap[status] || status;

    return (
      <Badge ref={ref} variant={variant} className="flex items-center gap-2">
        {showDot && (
          <span
            className={cn('inline-block h-2 w-2 rounded-full', {
              'bg-yellow-600': variant === 'warning',
              'bg-green-600': variant === 'success',
              'bg-red-600': variant === 'danger',
              'bg-blue-600': variant === 'primary',
              'bg-gray-600': variant === 'secondary',
            })}
            aria-hidden="true"
          />
        )}
        {label}
      </Badge>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';

export default StatusBadge;
