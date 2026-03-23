/**
 * Priority Badge Component
 *
 * Color-coded priority indicator for work orders and maintenance tasks
 */

import { Badge } from '@/components/ui/badge';
import { AlertTriangle, AlertCircle } from 'lucide-react';

interface PriorityBadgeProps {
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

const priorityConfig = {
  LOW: {
    color: 'bg-slate-100 text-slate-800 border-slate-300',
    label: 'Low',
    icon: null,
  },
  MEDIUM: {
    color: 'bg-blue-100 text-blue-800 border-blue-300',
    label: 'Medium',
    icon: AlertCircle,
  },
  HIGH: {
    color: 'bg-orange-100 text-orange-800 border-orange-300',
    label: 'High',
    icon: AlertTriangle,
  },
  CRITICAL: {
    color: 'bg-red-100 text-red-800 border-red-300',
    label: 'Critical',
    icon: AlertTriangle,
  },
};

export function PriorityBadge({
  priority,
  size = 'md',
  showIcon = true,
}: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <Badge className={`${config.color} ${sizeClasses[size]} border flex items-center gap-1 w-fit`}>
      {showIcon && Icon && <Icon className="h-3 w-3" />}
      {config.label}
    </Badge>
  );
}
