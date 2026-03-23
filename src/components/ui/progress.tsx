import React from 'react';
import { cn } from '@/lib/utils';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  variant?: 'default' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  indeterminate?: boolean;
  label?: string;
  showLabel?: boolean;
}

const variantClasses = {
  default: 'bg-blue-600',
  success: 'bg-green-600',
  warning: 'bg-yellow-600',
  error: 'bg-red-600',
};

const sizeClasses = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const bgClasses = {
  sm: 'h-1 bg-gray-200',
  md: 'h-2 bg-gray-200',
  lg: 'h-3 bg-gray-200',
};

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      max = 100,
      variant = 'default',
      size = 'md',
      indeterminate = false,
      label,
      showLabel = false,
      className,
      ...props
    },
    ref
  ) => {
    const percentage = Math.min((value / max) * 100, 100);

    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        {(label || showLabel) && (
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">{label}</label>
            {showLabel && <span className="text-xs text-gray-600">{Math.round(percentage)}%</span>}
          </div>
        )}

        <div className={cn('w-full rounded-full overflow-hidden', bgClasses[size])}>
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300 ease-out',
              variantClasses[variant],
              {
                'animate-pulse': indeterminate,
                'w-1/3': indeterminate,
              }
            )}
            style={!indeterminate ? { width: `${percentage}%` } : undefined}
            role="progressbar"
            aria-valuenow={!indeterminate ? Math.round(percentage) : undefined}
            aria-valuemin={0}
            aria-valuemax={max}
          />
        </div>
      </div>
    );
  }
);

Progress.displayName = 'Progress';

export default Progress;
