'use client';

import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import RoomGrid from '@/components/property/RoomGrid';
import AvailabilityGrid from '@/components/property/AvailabilityGrid';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';

interface RoomPageProps {
  params: { id: string };
}

export default function RoomsPage({ params }: RoomPageProps) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    type: '',
    minPrice: undefined as number | undefined,
    maxPrice: undefined as number | undefined,
  });
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const { data: roomsData, isLoading } = trpc.property.room.list.useQuery({
    propertyId: params.id,
    filters,
    page,
    limit: 20,
  });

  const { data: selectedRoom } = trpc.property.room.getById.useQuery(
    selectedRoomId || '',
    { enabled: !!selectedRoomId }
  );

  const { data: availability } = trpc.property.room.getAvailability.useQuery(
    selectedRoomId ? { roomId: selectedRoomId, month: new Date() } : null as any,
    { enabled: !!selectedRoomId }
  );

  const rooms = roomsData?.rooms || [];

  return (
    <div className="container py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold">Manage Rooms</h1>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Room
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters */}
        <div className="lg:col-span-1">
          <Card>
            <CardBody>
              <h3 className="font-bold mb-4">Filters</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room Type
                  </label>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Types</option>
                    <option value="SINGLE">Single</option>
                    <option value="DOUBLE">Double</option>
                    <option value="SUITE">Suite</option>
                    <option value="DELUXE">Deluxe</option>
                    <option value="STANDARD">Standard</option>
                    <option value="PENTHOUSE">Penthouse</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Price
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="Min price"
                    value={filters.minPrice || ''}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        minPrice: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Price
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="Max price"
                    value={filters.maxPrice || ''}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        maxPrice: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                  />
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Rooms Grid */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading rooms...</p>
            </div>
          ) : (
            <>
              <RoomGrid
                rooms={rooms}
                propertyId={params.id}
              />

              {selectedRoom && availability && (
                <div className="mt-8">
                  <AvailabilityGrid
                    availability={availability}
                    roomName={selectedRoom.name}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
