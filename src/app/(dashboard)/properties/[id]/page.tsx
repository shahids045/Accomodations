'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '@/lib/trpc';
import PropertyStats from '@/components/property/PropertyStats';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Badge from '@/components/ui/badge';
import { MapPin, Phone, Mail, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function PropertyDetailPage({ params }: { params: { id: string } }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'rooms' | 'documents' | 'inspections' | 'analytics'>('overview');
  const router = useRouter();

  const { data: property, isLoading: propertyLoading } = trpc.property.getById.useQuery(params.id);
  const { data: stats } = trpc.property.getStats.useQuery(params.id);

  if (propertyLoading || !property) {
    return (
      <div className="container py-12">
        <div className="text-center">
          <p className="text-gray-500">Loading property...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      {/* Header with Image */}
      <div className="mb-8">
        <div className="w-full h-96 bg-gray-300 rounded-lg overflow-hidden mb-6">
          {property.images?.[0] ? (
            <img
              src={property.images[0]}
              alt={property.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              No Image Available
            </div>
          )}
        </div>

        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">{property.name}</h1>
            <div className="flex items-center gap-4 flex-wrap">
              <Badge variant="primary">{property.propertyType}</Badge>
              <Badge variant={property.status === 'ACTIVE' ? 'success' : 'warning'}>
                {property.status}
              </Badge>
              {property.rating > 0 && (
                <Badge variant="secondary">{property.rating.toFixed(1)} rating</Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/(dashboard)/properties/${params.id}/edit`}>
              <Button variant="secondary">Edit</Button>
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-gray-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            <span>{property.address}, {property.city}, {property.country}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mb-8">
          <PropertyStats
            occupancyRate={stats.occupancyRate}
            totalRooms={stats.totalRooms}
            activeBookings={stats.totalBookings}
            averageRating={stats.averageRating}
          />
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <div className="flex gap-8 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'rooms', label: 'Rooms' },
            { id: 'documents', label: 'Documents' },
            { id: 'inspections', label: 'Inspections' },
            { id: 'analytics', label: 'Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 font-medium border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <Card>
            <CardBody>
              <h2 className="text-2xl font-bold mb-4">About</h2>
              <p className="text-gray-700 mb-6">{property.description}</p>

              {property.amenities && property.amenities.length > 0 && (
                <div>
                  <h3 className="font-bold mb-3">Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {property.amenities.map((amenity: string) => (
                      <Badge key={amenity}>{amenity}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          {property.owner && (
            <Card>
              <CardBody>
                <h2 className="text-2xl font-bold mb-4">Owner</h2>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-gray-600" />
                    <span>{property.owner.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-gray-600" />
                    <span>{property.owner.email}</span>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'rooms' && (
        <Link href={`/(dashboard)/properties/${params.id}/rooms`}>
          <Button>Manage Rooms</Button>
        </Link>
      )}

      {activeTab === 'documents' && (
        <Link href={`/(dashboard)/properties/${params.id}/documents`}>
          <Button>Manage Documents</Button>
        </Link>
      )}

      {activeTab === 'inspections' && (
        <Link href={`/(dashboard)/properties/${params.id}/inspections`}>
          <Button>View Inspections</Button>
        </Link>
      )}

      {activeTab === 'analytics' && (
        <div className="text-center py-12">
          <p className="text-gray-500">Analytics coming soon</p>
        </div>
      )}
    </div>
  );
}
