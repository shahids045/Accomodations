'use client';

import { Card, CardBody } from '@/components/ui/card';
import Badge from '@/components/ui/badge';
import Button from '@/components/ui/button';
import { Calendar, MapPin, Users } from 'lucide-react';

export default function BookingsPage() {
  const bookings = [
    {
      id: '1',
      propertyName: 'Luxury Beach Villa',
      city: 'Miami',
      checkIn: '2024-04-01',
      checkOut: '2024-04-05',
      guests: 2,
      status: 'CONFIRMED',
      totalPrice: 1400,
    },
    {
      id: '2',
      propertyName: 'Mountain Retreat',
      city: 'Denver',
      checkIn: '2024-05-10',
      checkOut: '2024-05-15',
      guests: 3,
      status: 'PENDING',
      totalPrice: 900,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'CANCELLED':
        return 'danger';
      default:
        return 'primary';
    }
  };

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">My Bookings</h1>

      {bookings.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12">
            <p className="text-gray-600 text-lg mb-6">You don't have any bookings yet</p>
            <a href="/properties">
              <Button>Browse Properties</Button>
            </a>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="hover:shadow-lg transition-shadow">
              <CardBody>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                  <div>
                    <h3 className="font-bold text-lg mb-2">{booking.propertyName}</h3>
                    <div className="flex items-center gap-1 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{booking.city}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Check-in / Check-out</p>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-gray-600" />
                      <span className="font-medium">
                        {booking.checkIn} to {booking.checkOut}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-1">Guests</p>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-gray-600" />
                      <span className="font-medium">{booking.guests} guests</span>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
                    <div className="text-right">
                      <p className="text-sm text-gray-600 mb-1">Total Price</p>
                      <p className="text-2xl font-bold text-blue-600">${booking.totalPrice}</p>
                    </div>
                    <div>
                      <Badge variant={getStatusColor(booking.status) as any}>
                        {booking.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
