'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

/**
 * New Booking Page - Multi-step Wizard
 * Steps: Property → Room → Dates → Review → Submit
 */
export default function NewBookingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    propertyId: '',
    roomId: '',
    checkIn: '',
    checkOut: '',
    bookingType: 'STANDARD',
    specialRequests: '',
  });
  const [availabilityError, setAvailabilityError] = useState('');

  // Fetch properties
  const { data: propertiesData } = useQuery({
    queryKey: ['properties.list'],
    queryFn: () =>
      api.property.list.query({
        page: 1,
        limit: 100,
      }),
  });

  const properties = propertiesData?.properties || [];

  // Fetch rooms for selected property
  const { data: roomsData } = useQuery({
    queryKey: ['rooms.list', formData.propertyId],
    enabled: !!formData.propertyId,
    queryFn: () =>
      api.room.list.query({
        propertyId: formData.propertyId,
        limit: 100,
      }),
  });

  const rooms = roomsData?.rooms || [];

  // Check availability
  const { data: availabilityData, refetch: checkAvailability } = useQuery({
    queryKey: ['booking.checkAvailability', formData.roomId, formData.checkIn, formData.checkOut],
    enabled: false,
    queryFn: () =>
      api.booking.checkAvailability.query({
        roomId: formData.roomId,
        checkIn: new Date(formData.checkIn),
        checkOut: new Date(formData.checkOut),
      }),
  });

  // Create booking mutation
  const createBooking = useMutation({
    mutationFn: (data: any) => api.booking.create.mutate(data),
    onSuccess: (response: any) => {
      router.push(`/bookings/${response.booking.id}`);
    },
  });

  const handleNext = async () => {
    // Validate current step
    if (step === 1) {
      if (!formData.propertyId) {
        alert('Please select a property');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!formData.roomId) {
        alert('Please select a room');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!formData.checkIn || !formData.checkOut) {
        alert('Please select check-in and check-out dates');
        return;
      }

      // Check availability
      const result = await checkAvailability();
      if (!result.data?.isAvailable) {
        setAvailabilityError('Room is not available for selected dates');
        return;
      }

      setAvailabilityError('');
      setStep(4);
    } else if (step === 4) {
      setStep(5);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    const selectedRoom = rooms.find((r: any) => r.id === formData.roomId);
    const nights = Math.ceil(
      (new Date(formData.checkOut).getTime() - new Date(formData.checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    await createBooking.mutateAsync({
      propertyId: formData.propertyId,
      roomId: formData.roomId,
      checkIn: new Date(formData.checkIn),
      checkOut: new Date(formData.checkOut),
      bookingType: formData.bookingType,
      specialRequests: formData.specialRequests,
      totalPrice: (selectedRoom?.price || 0) * nights,
    });
  };

  const selectedProperty = properties.find((p: any) => p.id === formData.propertyId);
  const selectedRoom = rooms.find((r: any) => r.id === formData.roomId);
  const nights =
    formData.checkIn && formData.checkOut
      ? Math.ceil(
          (new Date(formData.checkOut).getTime() - new Date(formData.checkIn).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">New Booking</h1>
        <p className="text-gray-600 mt-1">Step {step} of 5</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded-full ${
                s <= step ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      <Card className="p-8">
        {/* Step 1: Property Selection */}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Select Property</h2>
            <div className="grid grid-cols-1 gap-4">
              {properties.map((property: any) => (
                <button
                  key={property.id}
                  onClick={() => setFormData({ ...formData, propertyId: property.id })}
                  className={`p-4 border-2 rounded-lg text-left transition ${
                    formData.propertyId === property.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h3 className="font-semibold">{property.name}</h3>
                  <p className="text-sm text-gray-600">
                    {property.address}, {property.city}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Rating: ⭐ {property.rating}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Room Selection */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold mb-2">Select Room</h2>
            <p className="text-gray-600 mb-6">
              Property: <span className="font-semibold">{selectedProperty?.name}</span>
            </p>
            <div className="grid grid-cols-1 gap-4">
              {rooms.map((room: any) => (
                <button
                  key={room.id}
                  onClick={() => setFormData({ ...formData, roomId: room.id })}
                  className={`p-4 border-2 rounded-lg text-left transition ${
                    formData.roomId === room.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  disabled={!room.available}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold">{room.name}</h3>
                    <Badge>{room.type}</Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    Capacity: {room.capacity} • Price: ${room.price}/night
                  </p>
                  <div className="flex gap-1 mt-2">
                    {room.amenities?.map((amenity: string) => (
                      <Badge key={amenity} variant="outline" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                  {!room.available && (
                    <p className="text-xs text-red-600 mt-2">Not available</p>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Date Selection */}
        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold mb-2">Select Dates</h2>
            <p className="text-gray-600 mb-6">
              Room: <span className="font-semibold">{selectedRoom?.name}</span>
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Check-in Date</label>
                <Input
                  type="date"
                  value={formData.checkIn}
                  onChange={(e) => {
                    setFormData({ ...formData, checkIn: e.target.value });
                    setAvailabilityError('');
                  }}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Check-out Date</label>
                <Input
                  type="date"
                  value={formData.checkOut}
                  onChange={(e) => {
                    setFormData({ ...formData, checkOut: e.target.value });
                    setAvailabilityError('');
                  }}
                  min={formData.checkIn || new Date().toISOString().split('T')[0]}
                />
              </div>
              {availabilityError && (
                <div className="p-4 bg-red-100 text-red-800 rounded-lg text-sm">
                  {availabilityError}
                </div>
              )}
              {!availabilityError && formData.checkIn && formData.checkOut && (
                <div className="p-4 bg-green-100 text-green-800 rounded-lg text-sm">
                  ✓ Room is available for {nights} nights
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 4: Details */}
        {step === 4 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Booking Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Booking Type</label>
                <select
                  value={formData.bookingType}
                  onChange={(e) =>
                    setFormData({ ...formData, bookingType: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="STANDARD">Standard</option>
                  <option value="FAM_TRIP">FAM Trip</option>
                  <option value="VIP">VIP</option>
                  <option value="EMERGENCY">Emergency</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Special Requests</label>
                <textarea
                  value={formData.specialRequests}
                  onChange={(e) =>
                    setFormData({ ...formData, specialRequests: e.target.value })
                  }
                  placeholder="Any special requests? (optional)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm h-24"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Review */}
        {step === 5 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Review Booking</h2>
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">Property</h3>
                <p>{selectedProperty?.name}</p>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">Room</h3>
                <p>{selectedRoom?.name} ({selectedRoom?.type})</p>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">Dates</h3>
                <p>
                  {new Date(formData.checkIn).toLocaleDateString()} to{' '}
                  {new Date(formData.checkOut).toLocaleDateString()} ({nights} nights)
                </p>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">Price</h3>
                <div className="flex justify-between text-lg">
                  <span>${selectedRoom?.price}/night × {nights} nights</span>
                  <span className="font-bold">
                    ${((selectedRoom?.price || 0) * nights).toFixed(2)}
                  </span>
                </div>
              </div>
              {formData.specialRequests && (
                <div className="border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Special Requests</h3>
                  <p>{formData.specialRequests}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8">
        <Button
          onClick={handleBack}
          variant="outline"
          disabled={step === 1}
        >
          Back
        </Button>
        <div className="flex gap-2">
          <Button
            onClick={() => router.push('/bookings')}
            variant="outline"
          >
            Cancel
          </Button>
          {step < 5 ? (
            <Button onClick={handleNext}>
              Next
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={createBooking.isPending}
            >
              {createBooking.isPending ? 'Creating...' : 'Create Booking'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
