'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dumbbell,
  Waves,
  Flower2,
  UtensilsCrossed,
  Users,
  Sofa,
  ParkingCircle,
  Wind,
  Clock,
  Users2,
} from 'lucide-react';
import type { Amenity } from '@prisma/client';
import { AmenityType } from '@prisma/client';
import Link from 'next/link';

interface AmenityCardProps {
  amenity: Amenity & { _count?: { bookings: number } };
  isAvailable?: boolean;
}

const amenityIcons: Record<AmenityType, React.ReactNode> = {
  [AmenityType.GYM]: <Dumbbell className="w-6 h-6" />,
  [AmenityType.POOL]: <Waves className="w-6 h-6" />,
  [AmenityType.SPA]: <Flower2 className="w-6 h-6" />,
  [AmenityType.RESTAURANT]: <UtensilsCrossed className="w-6 h-6" />,
  [AmenityType.CONFERENCE_ROOM]: <Users className="w-6 h-6" />,
  [AmenityType.LOUNGE]: <Sofa className="w-6 h-6" />,
  [AmenityType.PARKING]: <ParkingCircle className="w-6 h-6" />,
  [AmenityType.LAUNDRY]: <Wind className="w-6 h-6" />,
};

const amenityColors: Record<AmenityType, { bg: string; text: string; badge: string }> = {
  [AmenityType.GYM]: { bg: 'bg-red-50', text: 'text-red-700', badge: 'bg-red-100' },
  [AmenityType.POOL]: { bg: 'bg-blue-50', text: 'text-blue-700', badge: 'bg-blue-100' },
  [AmenityType.SPA]: { bg: 'bg-purple-50', text: 'text-purple-700', badge: 'bg-purple-100' },
  [AmenityType.RESTAURANT]: {
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    badge: 'bg-orange-100',
  },
  [AmenityType.CONFERENCE_ROOM]: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-700',
    badge: 'bg-yellow-100',
  },
  [AmenityType.LOUNGE]: { bg: 'bg-green-50', text: 'text-green-700', badge: 'bg-green-100' },
  [AmenityType.PARKING]: { bg: 'bg-gray-50', text: 'text-gray-700', badge: 'bg-gray-100' },
  [AmenityType.LAUNDRY]: { bg: 'bg-cyan-50', text: 'text-cyan-700', badge: 'bg-cyan-100' },
};

export function AmenityCard({ amenity, isAvailable = true }: AmenityCardProps) {
  const colors = amenityColors[amenity.type];

  return (
    <Link href={`/clubhouse/amenities/${amenity.id}`}>
      <Card className={`h-full hover:shadow-lg transition-shadow cursor-pointer ${colors.bg}`}>
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-lg ${colors.badge}`}>
              <span className={colors.text}>{amenityIcons[amenity.type]}</span>
            </div>
            {!isAvailable && (
              <Badge variant="destructive" className="ml-2">
                Unavailable
              </Badge>
            )}
            {isAvailable && (
              <Badge variant="default" className="ml-2 bg-green-500">
                Available
              </Badge>
            )}
          </div>

          {/* Name and Type */}
          <h3 className="font-semibold text-lg mb-1 text-slate-900">{amenity.name}</h3>
          <p className={`text-sm mb-4 ${colors.text}`}>{amenity.type.replace(/_/g, ' ')}</p>

          {/* Info */}
          <div className="space-y-2 mb-4 text-sm text-slate-600">
            {amenity.capacity && (
              <div className="flex items-center gap-2">
                <Users2 className="w-4 h-4" />
                <span>Capacity: {amenity.capacity} guests</span>
              </div>
            )}

            {(amenity.operatingHours as any)?.openTime && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>
                  {(amenity.operatingHours as any).openTime} -{' '}
                  {(amenity.operatingHours as any).closeTime}
                </span>
              </div>
            )}

            {amenity._count?.bookings ? (
              <div className="text-xs text-slate-500">
                {amenity._count.bookings} upcoming bookings
              </div>
            ) : null}
          </div>

          {/* Button */}
          <Button
            className="w-full bg-green-500 hover:bg-green-600"
            disabled={!isAvailable}
            onClick={(e) => {
              e.preventDefault();
            }}
          >
            View Details
          </Button>
        </div>
      </Card>
    </Link>
  );
}
