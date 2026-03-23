'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: Breadcrumb[];
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  };
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  }>;
  onBack?: () => void;
  showBack?: boolean;
  className?: string;
}

const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(
  (
    {
      title,
      description,
      breadcrumbs,
      action,
      actions = [],
      onBack,
      showBack = false,
      className,
    },
    ref
  ) => {
    const allActions = action ? [...actions, action] : actions;

    return (
      <div ref={ref} className={cn('', className)}>
        {/* Breadcrumbs */}
        {breadcrumbs && (
          <nav className="mb-4 flex items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={index}>
                {index > 0 && <span className="text-slate-600">/</span>}
                {crumb.href ? (
                  <a
                    href={crumb.href}
                    className="text-slate-400 hover:text-slate-50 transition-colors duration-200"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  <span className="text-slate-50 font-medium">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        {/* Header with Back Button and Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Title and Description */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            {showBack && (
              <button
                onClick={onBack}
                className="mt-1 rounded-lg p-1 text-slate-400 hover:bg-slate-800 cursor-pointer transition-colors duration-200 flex-shrink-0 focus-visible:ring-2 focus-visible:ring-green-500"
                aria-label="Go back"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-bold text-slate-50">{title}</h1>
              {description && <p className="mt-1 text-slate-400">{description}</p>}
            </div>
          </div>

          {/* Actions */}
          {allActions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
              {allActions.map((btn, index) => (
                <Button
                  key={index}
                  variant={btn.variant || 'primary'}
                  size="md"
                  onClick={btn.onClick}
                >
                  {btn.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }
);

PageHeader.displayName = 'PageHeader';

export default PageHeader;
