import React from 'react';
import { cn } from '@/lib/utils';
import Button from './button';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, description, action, className }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12 px-4',
          className
        )}
      >
        <div className="flex items-center justify-center rounded-full bg-gray-100 p-4">
          <div className="text-gray-400">{icon}</div>
        </div>

        <h3 className="mt-4 text-lg font-semibold text-gray-900">{title}</h3>

        {description && <p className="mt-1 text-sm text-gray-600 text-center max-w-md">{description}</p>}

        {action && (
          <Button onClick={action.onClick} variant="primary" size="md" className="mt-4">
            {action.label}
          </Button>
        )}
      </div>
    );
  }
);

EmptyState.displayName = 'EmptyState';

export default EmptyState;
