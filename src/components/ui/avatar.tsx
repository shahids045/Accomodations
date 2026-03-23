import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  initials?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline' | 'busy';
  showStatusDot?: boolean;
}

const sizeClasses = {
  xs: 'h-6 w-6 text-xs',
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-base',
  lg: 'h-12 w-12 text-lg',
  xl: 'h-16 w-16 text-xl',
};

const statusDotClasses = {
  online: 'bg-green-500',
  offline: 'bg-gray-400',
  busy: 'bg-red-500',
};

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt = 'Avatar',
      initials,
      size = 'md',
      status,
      showStatusDot = true,
      className,
      ...props
    },
    ref
  ) => {
    const [isLoading, setIsLoading] = useState(!!src);
    const [hasError, setHasError] = useState(false);

    const handleImageLoad = () => {
      setIsLoading(false);
    };

    const handleImageError = () => {
      setIsLoading(false);
      setHasError(true);
    };

    const showInitials = !src || hasError || !isLoading;

    return (
      <div
        ref={ref}
        className={cn('relative inline-flex items-center justify-center flex-shrink-0', className)}
      >
        <div
          className={cn(
            'flex items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-slate-950 font-semibold overflow-hidden',
            sizeClasses[size]
          )}
        >
          {showInitials ? (
            <span>{initials || alt.slice(0, 2).toUpperCase()}</span>
          ) : (
            <img
              src={src}
              alt={alt}
              onLoad={handleImageLoad}
              onError={handleImageError}
              className={cn('h-full w-full object-cover', {
                hidden: showInitials,
              })}
              {...props}
            />
          )}
        </div>

        {status && showStatusDot && (
          <div
            className={cn(
              'absolute rounded-full border-2 border-slate-900',
              statusDotClasses[status],
              {
                'h-2 w-2 bottom-0 right-0': size === 'xs' || size === 'sm',
                'h-3 w-3 bottom-0 right-0': size === 'md',
                'h-3.5 w-3.5 bottom-1 right-1': size === 'lg',
                'h-4 w-4 bottom-1 right-1': size === 'xl',
              }
            )}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export default Avatar;
