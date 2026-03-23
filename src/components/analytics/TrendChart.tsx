/**
 * Trend Chart Component
 * Simple line/bar chart using CSS and SVG
 */

interface DataPoint {
  period: string;
  value: number;
}

interface TrendChartProps {
  data: DataPoint[];
  type?: 'line' | 'bar';
  height?: number;
}

export function TrendChart({
  data,
  type = 'line',
  height = 200,
}: TrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        No data available
      </div>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.value));
  const minValue = Math.min(...data.map((d) => d.value));
  const range = maxValue - minValue || 1;

  const chartPadding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartWidth = 600 - chartPadding.left - chartPadding.right;
  const chartHeight = height - chartPadding.top - chartPadding.bottom;

  const xStep = chartWidth / (data.length - 1 || 1);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        width={Math.max(600, data.length * 80)}
        height={height}
        className="font-sans text-xs"
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => (
          <g key={`grid-${idx}`}>
            <line
              x1={chartPadding.left}
              y1={chartPadding.top + chartHeight * (1 - ratio)}
              x2={chartPadding.left + chartWidth}
              y2={chartPadding.top + chartHeight * (1 - ratio)}
              stroke="#e5e7eb"
              strokeDasharray="4"
              className="dark:stroke-gray-700"
            />
            <text
              x={chartPadding.left - 10}
              y={chartPadding.top + chartHeight * (1 - ratio) + 3}
              textAnchor="end"
              fill="currentColor"
              className="text-gray-500 dark:text-gray-400"
            >
              {Math.round(minValue + range * ratio)}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line
          x1={chartPadding.left}
          y1={chartPadding.top}
          x2={chartPadding.left}
          y2={chartPadding.top + chartHeight}
          stroke="currentColor"
          className="text-gray-400 dark:text-gray-600"
        />
        <line
          x1={chartPadding.left}
          y1={chartPadding.top + chartHeight}
          x2={chartPadding.left + chartWidth}
          y2={chartPadding.top + chartHeight}
          stroke="currentColor"
          className="text-gray-400 dark:text-gray-600"
        />

        {/* Data visualization */}
        {type === 'line' ? (
          <>
            {/* Line */}
            <polyline
              points={data
                .map((d, idx) => {
                  const x = chartPadding.left + idx * xStep;
                  const y =
                    chartPadding.top +
                    chartHeight * (1 - (d.value - minValue) / range);
                  return `${x},${y}`;
                })
                .join(' ')}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            {/* Points */}
            {data.map((d, idx) => {
              const x = chartPadding.left + idx * xStep;
              const y =
                chartPadding.top + chartHeight * (1 - (d.value - minValue) / range);
              return (
                <circle
                  key={`point-${idx}`}
                  cx={x}
                  cy={y}
                  r="3"
                  fill="#3b82f6"
                />
              );
            })}
          </>
        ) : (
          <>
            {/* Bars */}
            {data.map((d, idx) => {
              const barWidth = Math.max(xStep * 0.6, 20);
              const x = chartPadding.left + idx * xStep - barWidth / 2;
              const barHeight =
                chartHeight * ((d.value - minValue) / range);
              const y =
                chartPadding.top + chartHeight - barHeight;

              return (
                <g key={`bar-${idx}`}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill="#3b82f6"
                    className="hover:fill-blue-600 transition-colors cursor-pointer"
                  />
                  {/* Value label */}
                  <text
                    x={x + barWidth / 2}
                    y={y - 5}
                    textAnchor="middle"
                    fill="currentColor"
                    className="text-gray-700 dark:text-gray-300 text-xs font-semibold"
                  >
                    {d.value}
                  </text>
                </g>
              );
            })}
          </>
        )}

        {/* X-axis labels */}
        {data.map((d, idx) => (
          <text
            key={`label-${idx}`}
            x={chartPadding.left + idx * xStep}
            y={chartPadding.top + chartHeight + 20}
            textAnchor="middle"
            fill="currentColor"
            className="text-gray-600 dark:text-gray-400 text-xs"
          >
            {d.period}
          </text>
        ))}
      </svg>
    </div>
  );
}
