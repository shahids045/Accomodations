/**
 * Occupancy Gauge Component
 * SVG circular gauge for occupancy percentage
 */

interface OccupancyGaugeProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
}

export function OccupancyGauge({
  value,
  max = 100,
  size = 200,
  strokeWidth = 8,
}: OccupancyGaugeProps) {
  const percentage = Math.min((value / max) * 100, 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Color based on percentage
  let color = '#ef4444'; // red
  if (percentage >= 75) color = '#10b981'; // green
  else if (percentage >= 50) color = '#f59e0b'; // amber
  else if (percentage >= 25) color = '#3b82f6'; // blue

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          className="dark:stroke-gray-700"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      {/* Center text */}
      <div className="absolute text-center">
        <div className="text-3xl font-bold">{Math.round(percentage)}%</div>
        <div className="text-sm text-gray-600 dark:text-gray-400">Occupancy</div>
      </div>
    </div>
  );
}
