import React from 'react';
import { cn } from '@/lib/utils';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rectangular' | 'circular' | 'text';
  width?: string | number;
  height?: string | number;
  count?: number;
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  (
    { variant = 'rectangular', width, height, count = 1, className, ...props },
    ref
  ) => {
    const items = Array.from({ length: count });

    const baseClass = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200';

    const variantClasses = {
      rectangular: 'rounded-lg',
      circular: 'rounded-full',
      text: 'rounded h-4 w-full',
    };

    const getStyle = (w?: string | number, h?: string | number) => {
      const style: React.CSSProperties = {};
      if (w) style.width = typeof w === 'number' ? `${w}px` : w;
      if (h) style.height = typeof h === 'number' ? `${h}px` : h;
      return style;
    };

    if (count > 1) {
      return (
        <div className="space-y-2">
          {items.map((_, i) => (
            <div
              key={i}
              ref={i === 0 ? ref : undefined}
              className={cn(baseClass, variantClasses[variant], className)}
              style={getStyle(width, height || (variant === 'text' ? undefined : '16px'))}
              {...props}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(baseClass, variantClasses[variant], className)}
        style={getStyle(
          width,
          height || (variant === 'text' ? undefined : variant === 'circular' ? '40px' : '16px')
        )}
        {...props}
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

export default Skeleton;
