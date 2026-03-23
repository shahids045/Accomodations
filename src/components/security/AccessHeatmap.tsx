'use client';

import { useMemo } from 'react';

interface HeatmapData {
  day: number; // 0-6 (Sunday-Saturday)
  hour: number; // 0-23
  count: number;
}

interface AccessHeatmapProps {
  data: HeatmapData[];
  height?: string;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * AccessHeatmap Component
 * Displays a 24-hour x 7-day heatmap grid of access events
 */
export default function AccessHeatmap({ data, height = 'h-64' }: AccessHeatmapProps) {
  const maxCount = useMemo(() => {
    return Math.max(...data.map((d) => d.count), 1);
  }, [data]);

  const getCellData = (day: number, hour: number) => {
    return data.find((d) => d.day === day && d.hour === hour);
  };

  const getIntensity = (count: number) => {
    return count / maxCount;
  };

  return (
    <div className="w-full overflow-x-auto">
      <div className="inline-block">
        {/* Hour Headers */}
        <div className="flex">
          <div className="w-12" /> {/* Spacer for day labels */}
          {Array.from({ length: 24 }).map((_, hour) => (
            <div
              key={`header-${hour}`}
              className="w-8 h-8 flex items-center justify-center text-xs text-slate-400"
            >
              {hour}
            </div>
          ))}
        </div>

        {/* Day rows */}
        {Array.from({ length: 7 }).map((_, day) => (
          <div key={`row-${day}`} className="flex items-center">
            {/* Day label */}
            <div className="w-12 text-xs font-medium text-slate-400 text-center">
              {DAYS[day]}
            </div>

            {/* Cells for each hour */}
            {Array.from({ length: 24 }).map((_, hour) => {
              const cellData = getCellData(day, hour);
              const intensity = cellData ? getIntensity(cellData.count) : 0;
              const bgColor = intensity === 0
                ? 'bg-slate-800'
                : `rgba(34, 197, 94, ${Math.max(0.2, intensity)})`;

              return (
                <div
                  key={`cell-${day}-${hour}`}
                  className="w-8 h-8 cursor-pointer hover:ring-2 hover:ring-green-400 transition-all rounded"
                  style={{
                    backgroundColor: bgColor,
                  }}
                  title={`${DAYS[day]} ${hour}:00 - ${cellData?.count || 0} events`}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-4">
        <span className="text-xs text-slate-400">Scale:</span>
        <div className="flex gap-2">
          {[0, 0.25, 0.5, 0.75, 1].map((intensity) => (
            <div
              key={intensity}
              className="w-4 h-4 rounded"
              style={{
                backgroundColor:
                  intensity === 0
                    ? 'rgb(30, 41, 59)'
                    : `rgba(34, 197, 94, ${intensity})`,
              }}
            />
          ))}
        </div>
        <span className="text-xs text-slate-400">High</span>
      </div>
    </div>
  );
}
