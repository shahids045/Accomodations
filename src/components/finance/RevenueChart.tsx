'use client';

/**
 * Revenue Chart Component
 * Monthly revenue bar chart using CSS/div bars
 */

interface RevenueData {
  period: string;
  revenue: number;
  bookings: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  title?: string;
}

export function RevenueChart({ data, title = 'Monthly Revenue' }: RevenueChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-400">No revenue data available</p>
      </div>
    );
  }

  const maxRevenue = Math.max(...data.map(d => d.revenue));
  const height = maxRevenue > 0 ? maxRevenue : 1;

  return (
    <div>
      {title && <h3 className="text-lg font-semibold text-slate-50 mb-4">{title}</h3>}

      <div className="flex flex-col gap-8">
        {/* Chart area */}
        <div className="overflow-x-auto">
          <div className="flex items-end justify-between gap-3 h-64 pb-4">
            {data.map((item, idx) => {
              const percentage = (item.revenue / height) * 100;
              const displayHeight = Math.max(percentage, 5); // Minimum height for visibility

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center gap-2 group"
                >
                  {/* Bar */}
                  <div className="flex flex-col items-center flex-1 justify-end w-full">
                    <div
                      className="w-full bg-gradient-to-t from-green-600 to-green-500 rounded-t-lg hover:from-green-500 hover:to-green-400 transition-colors relative group cursor-pointer"
                      style={{ height: `${displayHeight}%` }}
                    >
                      {/* Tooltip on hover */}
                      <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-50 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        ${item.revenue.toFixed(0)}
                      </div>
                    </div>
                  </div>

                  {/* Labels */}
                  <div className="text-center text-xs">
                    <p className="text-slate-50 font-medium">${(item.revenue / 1000).toFixed(1)}k</p>
                    <p className="text-slate-400 text-xs">{item.period}</p>
                    <p className="text-slate-500 text-xs">{item.bookings} bookings</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
            <p className="text-xs text-slate-400 mb-1">Total Revenue</p>
            <p className="text-lg font-semibold text-green-500">
              ${data.reduce((sum, d) => sum + d.revenue, 0).toFixed(0)}
            </p>
          </div>
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
            <p className="text-xs text-slate-400 mb-1">Total Bookings</p>
            <p className="text-lg font-semibold text-slate-50">
              {data.reduce((sum, d) => sum + d.bookings, 0)}
            </p>
          </div>
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
            <p className="text-xs text-slate-400 mb-1">Average per Period</p>
            <p className="text-lg font-semibold text-slate-50">
              ${data.length > 0 ? (data.reduce((sum, d) => sum + d.revenue, 0) / data.length).toFixed(0) : 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
