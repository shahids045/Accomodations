'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { propertyFullCreateSchema, PropertyFullCreateInput } from '@/lib/validations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardBody } from '@/components/ui/card';

interface PropertyFormProps {
  onSubmit: (data: PropertyFullCreateInput) => Promise<void>;
  isLoading?: boolean;
}

export default function PropertyForm({ onSubmit, isLoading = false }: PropertyFormProps) {
  const [amenitiesInput, setAmenitiesInput] = useState('');
  const [amenitiesList, setAmenitiesList] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<PropertyFullCreateInput>({
    resolver: zodResolver(propertyFullCreateSchema),
  });

  const propertyType = watch('propertyType');

  const handleAddAmenity = () => {
    if (amenitiesInput.trim() && !amenitiesList.includes(amenitiesInput)) {
      setAmenitiesList([...amenitiesList, amenitiesInput]);
      setAmenitiesInput('');
    }
  };

  const handleRemoveAmenity = (amenity: string) => {
    setAmenitiesList(amenitiesList.filter((a) => a !== amenity));
  };

  const handleFormSubmit = async (data: PropertyFullCreateInput) => {
    const formData = {
      ...data,
      amenities: amenitiesList,
    };
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 max-w-4xl mx-auto">
      {/* Basic Information Section */}
      <Card>
        <CardBody>
          <h2 className="text-xl font-bold mb-4">Basic Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Property Name
              </label>
              <Input
                {...register('name')}
                placeholder="Enter property name"
                disabled={isLoading}
              />
              {errors.name && (
                <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Property Type
              </label>
              <select
                {...register('propertyType')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              >
                <option value="">Select type</option>
                <option value="HOTEL">Hotel</option>
                <option value="APARTMENT">Apartment</option>
                <option value="VILLA">Villa</option>
                <option value="RESORT">Resort</option>
                <option value="CLUBHOUSE">Clubhouse</option>
              </select>
              {errors.propertyType && (
                <p className="text-red-600 text-sm mt-1">{errors.propertyType.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...register('description')}
              placeholder="Enter property description"
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
            {errors.description && (
              <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Location Section */}
      <Card>
        <CardBody>
          <h2 className="text-xl font-bold mb-4">Location</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <Input
              {...register('address')}
              placeholder="Enter full address"
              disabled={isLoading}
            />
            {errors.address && (
              <p className="text-red-600 text-sm mt-1">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <Input
                {...register('city')}
                placeholder="Enter city"
                disabled={isLoading}
              />
              {errors.city && (
                <p className="text-red-600 text-sm mt-1">{errors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <Input
                {...register('country')}
                placeholder="Enter country"
                disabled={isLoading}
              />
              {errors.country && (
                <p className="text-red-600 text-sm mt-1">{errors.country.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Latitude (optional)
              </label>
              <Input
                {...register('latitude', { valueAsNumber: true })}
                type="number"
                placeholder="0.0000"
                step="0.0001"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Longitude (optional)
              </label>
              <Input
                {...register('longitude', { valueAsNumber: true })}
                type="number"
                placeholder="0.0000"
                step="0.0001"
                disabled={isLoading}
              />
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Amenities Section */}
      <Card>
        <CardBody>
          <h2 className="text-xl font-bold mb-4">Amenities</h2>

          <div className="flex gap-2 mb-4">
            <Input
              value={amenitiesInput}
              onChange={(e) => setAmenitiesInput(e.target.value)}
              placeholder="Add amenity (e.g., Wi-Fi, Pool)"
              disabled={isLoading}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddAmenity();
                }
              }}
            />
            <Button
              type="button"
              onClick={handleAddAmenity}
              disabled={isLoading || !amenitiesInput.trim()}
              variant="secondary"
            >
              Add
            </Button>
          </div>

          {amenitiesList.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {amenitiesList.map((amenity) => (
                <div
                  key={amenity}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {amenity}
                  <button
                    type="button"
                    onClick={() => handleRemoveAmenity(amenity)}
                    className="text-blue-600 hover:text-blue-900"
                    disabled={isLoading}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Submit Button */}
      <div className="flex gap-3 justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Creating Property...' : 'Create Property'}
        </Button>
      </div>
    </form>
  );
}
