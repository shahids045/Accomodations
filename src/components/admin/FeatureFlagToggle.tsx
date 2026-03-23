'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

interface FeatureFlagToggleProps {
  flag: {
    id: string;
    name: string;
    key: string;
    isEnabled: boolean;
    rolloutPercentage: number;
    description?: string;
  };
  onToggle?: (id: string, enabled: boolean) => void;
  onRolloutChange?: (id: string, percentage: number) => void;
  disabled?: boolean;
}

/**
 * Feature Flag Toggle Component
 *
 * Displays a feature flag with:
 * - Enable/disable toggle switch
 * - Rollout percentage slider (0-100%)
 * - Visual indicators for rollout status
 */
export const FeatureFlagToggle: React.FC<FeatureFlagToggleProps> = ({
  flag,
  onToggle,
  onRolloutChange,
  disabled = false,
}) => {
  const [isEnabled, setIsEnabled] = useState(flag.isEnabled);
  const [rolloutPercentage, setRolloutPercentage] = useState(
    flag.rolloutPercentage
  );

  const handleToggle = (enabled: boolean) => {
    setIsEnabled(enabled);
    onToggle?.(flag.id, enabled);
  };

  const handleRolloutChange = (value: number[]) => {
    const percentage = value[0];
    setRolloutPercentage(percentage);
    onRolloutChange?.(flag.id, percentage);
  };

  const getRolloutStatus = () => {
    if (rolloutPercentage === 0) return 'Off';
    if (rolloutPercentage === 100) return 'Full';
    return `${rolloutPercentage}%`;
  };

  const getStatusColor = () => {
    if (!isEnabled) return 'bg-gray-200 dark:bg-gray-700';
    if (rolloutPercentage === 0) return 'bg-red-200 dark:bg-red-900';
    if (rolloutPercentage < 50) return 'bg-yellow-200 dark:bg-yellow-900';
    if (rolloutPercentage < 100) return 'bg-blue-200 dark:bg-blue-900';
    return 'bg-green-200 dark:bg-green-900';
  };

  return (
    <Card className="p-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {flag.name}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {flag.key}
            </p>
            {flag.description && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                {flag.description}
              </p>
            )}
          </div>
          <Switch
            checked={isEnabled}
            onCheckedChange={handleToggle}
            disabled={disabled}
          />
        </div>

        {/* Status Badge */}
        <div className="flex items-center space-x-2">
          <Badge
            variant={
              isEnabled
                ? rolloutPercentage === 100
                  ? 'default'
                  : 'secondary'
                : 'outline'
            }
          >
            {isEnabled ? 'Enabled' : 'Disabled'}
          </Badge>
          {isEnabled && rolloutPercentage < 100 && (
            <Badge variant="secondary">{getRolloutStatus()} Rollout</Badge>
          )}
        </div>

        {/* Rollout Slider */}
        {isEnabled && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Rollout Percentage
              </label>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {rolloutPercentage}%
              </span>
            </div>
            <Slider
              value={[rolloutPercentage]}
              onValueChange={handleRolloutChange}
              max={100}
              step={1}
              disabled={disabled}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {isEnabled && (
          <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${getStatusColor()}`}
              style={{ width: `${rolloutPercentage}%` }}
            />
          </div>
        )}
      </div>
    </Card>
  );
};
