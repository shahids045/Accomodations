'use client';

import PropertyGrid from '@/components/properties/property-grid';
import { Card, CardBody } from '@/components/ui/card';
import Input from '@/components/ui/input';
import { useState } from 'react';
import { Filter } from 'lucide-react';

export default function PropertiesPage() {
  const [filters, setFilters] = useState({
    city: '',
    minPrice: 0,
    maxPrice: 1000,
    rating: 0,
  });

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">Explore Properties</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardBody>
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filters
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <Input
                    type="text"
                    placeholder="Search by city..."
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <div className="space-y-2">
                    <Input
                      type="number"
                      min="0"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, minPrice: parseInt(e.target.value) })
                      }
                    />
                    <Input
                      type="number"
                      max="10000"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, maxPrice: parseInt(e.target.value) })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Rating
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={filters.rating}
                    onChange={(e) => setFilters({ ...filters, rating: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Properties Grid */}
        <div className="lg:col-span-3">
          <PropertyGrid />
        </div>
      </div>
    </div>
  );
}
