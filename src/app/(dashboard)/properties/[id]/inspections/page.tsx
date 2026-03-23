'use client';

import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import InspectionCard from '@/components/property/InspectionCard';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';

interface InspectionsPageProps {
  params: { id: string };
}

export default function InspectionsPage({ params }: InspectionsPageProps) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    status: '',
    type: '',
  });

  const { data: inspectionsData, isLoading } = trpc.property.inspection.list.useQuery({
    propertyId: params.id,
    status: filters.status || undefined,
    type: filters.type || undefined,
    page,
    limit: 20,
  });

  const { data: upcomingInspections } = trpc.property.inspection.getUpcoming.useQuery({
    propertyId: params.id,
    days: 30,
  });

  const inspections = inspectionsData?.inspections || [];
  const pagination = inspectionsData?.meta;

  return (
    <div className="container py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold">Property Inspections</h1>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Schedule Inspection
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
                    Status
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) => {
                      setFilters({ ...filters, status: e.target.value });
                      setPage(1);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <Input
                    type="text"
                    placeholder="Filter by type"
                    value={filters.type}
                    onChange={(e) => {
                      setFilters({ ...filters, type: e.target.value });
                      setPage(1);
                    }}
                  />
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Inspections List */}
        <div className="lg:col-span-3 space-y-6">
          {/* Upcoming Inspections */}
          {upcomingInspections && upcomingInspections.length > 0 && (
            <Card>
              <CardBody>
                <h2 className="text-2xl font-bold mb-4">Upcoming Inspections</h2>
                <div className="space-y-3">
                  {upcomingInspections.map((inspection: any) => (
                    <InspectionCard
                      key={inspection.id}
                      id={inspection.id}
                      type={inspection.type}
                      status={inspection.status}
                      inspectionDate={inspection.inspectionDate}
                      inspectorName={inspection.inspector?.name}
                      overallRating={inspection.overallRating}
                    />
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {/* All Inspections */}
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading inspections...</p>
            </div>
          ) : inspections.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <p className="text-gray-500 mb-4">No inspections found</p>
              <Button className="flex items-center gap-2 mx-auto">
                <Plus className="w-4 h-4" />
                Schedule First Inspection
              </Button>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-bold mb-4">Inspection History</h2>
              <div className="space-y-3">
                {inspections.map((inspection: any) => (
                  <InspectionCard
                    key={inspection.id}
                    id={inspection.id}
                    type={inspection.type}
                    status={inspection.status}
                    inspectionDate={inspection.inspectionDate}
                    inspectorName={inspection.inspector?.name}
                    overallRating={inspection.overallRating}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <Button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    variant="secondary"
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-gray-600">
                    Page {page} of {pagination.totalPages}
                  </span>
                  <Button
                    disabled={page === pagination.totalPages}
                    onClick={() => setPage(page + 1)}
                    variant="secondary"
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
