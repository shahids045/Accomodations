'use client';

import { useState } from 'react';
import { Star, MapPin, Users, DollarSign } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import Badge from '@/components/ui/badge';
import BookingForm from '@/components/bookings/booking-form';

export default function PropertyDetailPage({ params }: { params: { id: string } }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'rooms' | 'reviews'>('overview');

  // Mock data - would come from tRPC in real app
  const property = {
    id: params.id,
    name: 'Luxury Beach Villa',
    description: 'Beautiful beachfront villa with stunning ocean views and world-class amenities',
    city: 'Miami',
    country: 'USA',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1512207736139-e8006a9b41a0?w=800'],
    amenities: ['Wi-Fi', 'Pool', 'Gym', 'Kitchen', 'Parking'],
    rooms: [
      { id: '1', name: 'Master Suite', type: 'Suite', price: 350, capacity: 2 },
      { id: '2', name: 'Ocean View', type: 'Deluxe', price: 280, capacity: 2 },
    ],
  };

  return (
    <div className="container py-12">
      {/* Hero Image */}
      <div className="w-full h-96 bg-gray-300 rounded-lg overflow-hidden mb-8">
        {property.images[0] ? (
          <img src={property.images[0]} alt={property.name} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">No Image</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-4xl font-bold mb-2">{property.name}</h1>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{property.rating}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-600">
                    <MapPin className="w-5 h-5" />
                    <span>
                      {property.city}, {property.country}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-gray-700 text-lg">{property.description}</p>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-8">
            <div className="flex gap-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`pb-4 font-medium border-b-2 ${
                  activeTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('rooms')}
                className={`pb-4 font-medium border-b-2 ${
                  activeTab === 'rooms'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Rooms
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-4 font-medium border-b-2 ${
                  activeTab === 'reviews'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Reviews
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity) => (
                  <Badge key={amenity}>{amenity}</Badge>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'rooms' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Available Rooms</h2>
              <div className="space-y-4">
                {property.rooms.map((room) => (
                  <Card key={room.id}>
                    <CardBody>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg mb-2">{room.name}</h3>
                          <p className="text-gray-600 mb-3">{room.type} Room</p>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              Up to {room.capacity} guests
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-blue-600 mb-2">
                            ${room.price}
                          </div>
                          <p className="text-gray-600 text-sm">per night</p>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Guest Reviews</h2>
              <p className="text-gray-600">No reviews yet. Be the first to review this property!</p>
            </div>
          )}
        </div>

        {/* Booking Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <BookingForm propertyId={property.id} roomId={property.rooms[0]?.id || ''} />
          </div>
        </div>
      </div>
    </div>
  );
}
