'use client';

/**
 * Budget Meter Component
 * Visual budget gauge using SVG arc with color coding
 */

interface BudgetMeterProps {
  spent: number;
  allocated: number;
  total: number;
  department?: string;
}

export function BudgetMeter({
  spent,
  allocated,
  total,
  department,
}: BudgetMeterProps) {
  const percentageUsed = Math.min((spent / allocated) * 100, 100);
  const percentageAllocated = Math.min((allocated / total) * 100, 100);

  // Determine color based on usage percentage
  const getColor = () => {
    if (percentageUsed >= 100) return '#ef4444'; // Red
    if (percentageUsed >= 80) return '#f59e0b'; // Amber
    return '#22c55e'; // Green
  };

  const cx = 60;
  const cy = 60;
  const radius = 45;

  // Calculate arc path for allocated budget
  const allocatedAngle = (percentageAllocated / 100) * 360;
  const allocatedRad = (allocatedAngle * Math.PI) / 180;
  const allocatedX = cx + radius * Math.cos(allocatedRad - Math.PI / 2);
  const allocatedY = cy + radius * Math.sin(allocatedRad - Math.PI / 2);

  // Calculate arc path for spent budget
  const spentAngle = (percentageUsed / 100) * 360;
  const spentRad = (spentAngle * Math.PI) / 180;
  const spentX = cx + radius * Math.cos(spentRad - Math.PI / 2);
  const spentY = cy + radius * Math.sin(spentRad - Math.PI / 2);

  const allocatedLargeArc = allocatedAngle > 180 ? 1 : 0;
  const spentLargeArc = spentAngle > 180 ? 1 : 0;

  return (
    <div className="flex flex-col items-center">
      {department && <p className="text-sm font-semibold text-slate-300 mb-3">{department}</p>}

      <svg width="120" height="120" viewBox="0 0 120 120" className="mb-4">
        {/* Background circle */}
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#334155" strokeWidth="8" />

        {/* Allocated budget arc (light gray) */}
        <path
          d={`M ${cx} ${cy - radius} A ${radius} ${radius} 0 ${allocatedLargeArc} 1 ${allocatedX} ${allocatedY}`}
          fill="none"
          stroke="#475569"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Spent budget arc (color-coded) */}
        <path
          d={`M ${cx} ${cy - radius} A ${radius} ${radius} 0 ${spentLargeArc} 1 ${spentX} ${spentY}`}
          fill="none"
          stroke={getColor()}
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Center text */}
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="middle"
          className="text-lg font-bold fill-slate-50"
        >
          {Math.round(percentageUsed)}%
        </text>
      </svg>

      <div className="text-center text-sm">
        <p className="text-slate-50 font-semibold">${spent.toFixed(0)} / ${allocated.toFixed(0)}</p>
        <p className="text-slate-400 text-xs">of ${total.toFixed(0)} total</p>
      </div>
    </div>
  );
}
