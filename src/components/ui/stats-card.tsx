import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardBody } from './card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  trend?: 'up' | 'down';
  compact?: boolean;
  onClick?: () => void;
}

const StatsCard = React.forwardRef<HTMLDivElement, StatsCardProps>(
  (
    {
      icon,
      label,
      value,
      change,
      changeLabel = 'from last month',
      trend,
      compact = false,
      onClick,
    },
    ref
  ) => {
    const TrendIcon = trend === 'up' ? TrendingUp : TrendingDown;
    const trendColor = trend === 'up' ? 'text-green-600' : 'text-red-600';
    const bgColor = trend === 'up' ? 'bg-green-50' : 'bg-red-50';

    return (
      <Card
        ref={ref}
        onClick={onClick}
        className={cn('cursor-pointer transition-shadow hover:shadow-md', {
          'cursor-default': !onClick,
        })}
      >
        <CardBody className={cn('flex items-start gap-4', { 'gap-2': compact })}>
          <div className={cn('rounded-lg bg-blue-50 p-3', { 'p-2': compact })}>
            {icon}
          </div>

          <div className="flex-1">
            <p className={cn('text-gray-600', { 'text-xs': compact }, 'text-sm')}>{label}</p>
            <p className={cn('font-bold text-gray-900', { 'text-xl': !compact, 'text-lg': compact })}>
              {value}
            </p>

            {change !== undefined && (
              <div className={cn('flex items-center gap-1 mt-2', { 'mt-1': compact })}>
                <div className={cn('flex items-center gap-0.5', bgColor, 'rounded px-2 py-1')}>
                  <TrendIcon className={cn('h-3 w-3', trendColor)} />
                  <span className={cn(trendColor, 'text-xs font-semibold')}>
                    {Math.abs(change)}%
                  </span>
                </div>
                <span className={cn('text-xs text-gray-600', { 'text-xs': !compact })}>{changeLabel}</span>
              </div>
            )}
          </div>
        </CardBody>
      </Card>
    );
  }
);

StatsCard.displayName = 'StatsCard';

export default StatsCard;
