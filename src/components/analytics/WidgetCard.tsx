/**
 * Widget Card Component
 * Configurable dashboard widget container
 */

import React from 'react';
import { Card } from '@/components/ui/card';
import { X, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WidgetCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  onDelete?: () => void;
  onSettings?: () => void;
  isLoading?: boolean;
}

export function WidgetCard({
  title,
  children,
  className,
  onDelete,
  onSettings,
  isLoading,
}: WidgetCardProps) {
  return (
    <Card className={cn('flex flex-col', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
        <h3 className="font-semibold text-sm">{title}</h3>
        <div className="flex items-center gap-1">
          {onSettings && (
            <button
              onClick={onSettings}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
              title="Configure widget"
            >
              <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
              title="Delete widget"
            >
              <X className="w-4 h-4 text-gray-600 dark:text-gray-400 hover:text-red-600" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-4 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse text-gray-400">Loading...</div>
          </div>
        ) : (
          children
        )}
      </div>
    </Card>
  );
}
