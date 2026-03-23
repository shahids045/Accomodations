import { Card, CardBody } from '@/components/ui/card';
import Badge from '@/components/ui/badge';
import { Users, Check, X } from 'lucide-react';
import Link from 'next/link';

interface Room {
  id: string;
  name: string;
  type: string;
  price: number;
  capacity: number;
  available: boolean;
}

interface RoomGridProps {
  rooms: Room[];
  propertyId: string;
}

export default function RoomGrid({ rooms, propertyId }: RoomGridProps) {
  if (rooms.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No rooms available</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {rooms.map((room) => (
        <Link key={room.id} href={`/properties/${propertyId}/rooms/${room.id}`}>
          <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
            <CardBody>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-lg mb-1">{room.name}</h3>
                  <p className="text-sm text-gray-600">{room.type}</p>
                </div>
                {room.available ? (
                  <Badge variant="success" className="flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    Available
                  </Badge>
                ) : (
                  <Badge variant="danger" className="flex items-center gap-1">
                    <X className="w-4 h-4" />
                    Booked
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 text-gray-600 mb-4">
                <Users className="w-4 h-4" />
                <span className="text-sm">{room.capacity} guests</span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-blue-600">${room.price}</span>
                <span className="text-gray-600 text-sm">per night</span>
              </div>
            </CardBody>
          </Card>
        </Link>
      ))}
    </div>
  );
}
