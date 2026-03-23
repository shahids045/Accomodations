import { Building2, Users, TrendingUp, Star } from 'lucide-react';

interface PropertyStatsProps {
  occupancyRate: number;
  totalRooms: number;
  activeBookings: number;
  averageRating: number;
}

export default function PropertyStats({
  occupancyRate,
  totalRooms,
  activeBookings,
  averageRating,
}: PropertyStatsProps) {
  const stats = [
    {
      label: 'Occupancy Rate',
      value: `${occupancyRate.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Total Rooms',
      value: totalRooms.toString(),
      icon: Building2,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Active Bookings',
      value: activeBookings.toString(),
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'Avg Rating',
      value: averageRating.toFixed(1),
      icon: Star,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <Icon className={`${stat.color} w-6 h-6`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
