'use client';

import PropertyCard from './property-card';

const mockProperties = [
  {
    id: '1',
    name: 'Luxury Beach Villa',
    description: 'Beautiful beachfront villa with stunning ocean views',
    city: 'Miami',
    country: 'USA',
    rating: 4.8,
    price: 350,
    image: 'https://images.unsplash.com/photo-1512207736139-e8006a9b41a0?w=500&h=300&fit=crop',
  },
  {
    id: '2',
    name: 'Mountain Retreat',
    description: 'Cozy cabin in the mountains with hiking trails',
    city: 'Denver',
    country: 'USA',
    rating: 4.6,
    price: 180,
    image: 'https://images.unsplash.com/photo-1505873242700-f289a29e7e0f?w=500&h=300&fit=crop',
  },
  {
    id: '3',
    name: 'Urban Loft',
    description: 'Modern loft in the heart of the city',
    city: 'New York',
    country: 'USA',
    rating: 4.7,
    price: 280,
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500&h=300&fit=crop',
  },
  {
    id: '4',
    name: 'Countryside Estate',
    description: 'Spacious manor with gardens and vineyard',
    city: 'Tuscany',
    country: 'Italy',
    rating: 4.9,
    price: 420,
    image: 'https://images.unsplash.com/photo-1566665556112-652d0c3b3e59?w=500&h=300&fit=crop',
  },
  {
    id: '5',
    name: 'Asian Penthouse',
    description: 'Luxury penthouse with panoramic city views',
    city: 'Bangkok',
    country: 'Thailand',
    rating: 4.5,
    price: 220,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500&h=300&fit=crop',
  },
  {
    id: '6',
    name: 'Desert Oasis',
    description: 'Unique adobe-style home in the desert',
    city: 'Phoenix',
    country: 'USA',
    rating: 4.4,
    price: 150,
    image: 'https://images.unsplash.com/photo-1490693786967-586ce38928a7?w=500&h=300&fit=crop',
  },
];

interface PropertyGridProps {
  featured?: boolean;
}

export default function PropertyGrid({ featured = false }: PropertyGridProps) {
  const properties = featured ? mockProperties.slice(0, 6) : mockProperties;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map((property) => (
        <PropertyCard key={property.id} {...property} />
      ))}
    </div>
  );
}
