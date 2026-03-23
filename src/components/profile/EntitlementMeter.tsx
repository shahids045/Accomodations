import React from 'react';

interface EntitlementMeterProps {
  used: number;
  available: number;
  total: number;
  size?: 'small' | 'large';
}

/**
 * EntitlementMeter Component
 * Displays a circular gauge showing entitlement usage
 */
export const EntitlementMeter: React.FC<EntitlementMeterProps> = ({
  used,
  available,
  total,
  size = 'small',
}) => {
  const percentage = total > 0 ? (used / total) * 100 : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const dimensions = size === 'small' ? 120 : 200;
  const radius = size === 'small' ? 45 : 75;
  const strokeWidth = size === 'small' ? 8 : 12;
  const fontSize = size === 'small' ? 'text-lg' : 'text-4xl';

  return (
    <div className="flex flex-col items-center">
      <svg
        width={dimensions}
        height={dimensions}
        viewBox={`0 0 ${dimensions} ${dimensions}`}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={dimensions / 2}
          cy={dimensions / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />

        {/* Progress circle */}
        <circle
          cx={dimensions / 2}
          cy={dimensions / 2}
          r={radius}
          fill="none"
          stroke="#f97316"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>

      {/* Center text */}
      <div className="mt-4 text-center">
        <div className={`font-bold text-orange-600 ${fontSize}`}>{Math.round(percentage)}%</div>
        <div className="text-sm text-gray-600">
          {used} of {total} nights used
        </div>
      </div>

      {/* Legend */}
      {size === 'large' && (
        <div className="mt-6 flex gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-orange-600" />
            <span className="text-gray-700">Used ({used} nights)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-green-600" />
            <span className="text-gray-700">Available ({available} nights)</span>
          </div>
        </div>
      )}
    </div>
  );
};
