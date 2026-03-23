'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertTriangle, Plus, Package } from 'lucide-react';
import Link from 'next/link';

/**
 * Asset Inventory Page
 *
 * Manage facility assets with warranty tracking and condition monitoring
 */
export default function AssetsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [propertyId, setPropertyId] = useState<string>('');
  const [filters, setFilters] = useState({
    condition: undefined as string | undefined,
  });

  // Fetch properties
  const { data: properties } = useQuery({
    queryKey: ['property.list'],
    queryFn: () =>
      api.property.list.query({
        page: 1,
        limit: 100,
        status: 'ACTIVE',
      }),
  });

  // Fetch assets
  const { data: assets, isLoading: assetsLoading } = useQuery({
    queryKey: ['maintenance.asset.list', propertyId, page, limit, filters],
    queryFn: () =>
      api.maintenance.asset.list.query({
        propertyId: propertyId || (properties?.properties?.[0]?.id || ''),
        condition: filters.condition,
        page,
        limit,
      }),
    enabled: !!propertyId || (properties?.properties && properties.properties.length > 0),
  });

  // Fetch expiring warranties
  const { data: expiringWarranties } = useQuery({
    queryKey: ['maintenance.asset.expiringWarranties', propertyId],
    queryFn: () =>
      api.maintenance.asset.expiringWarranties.query({
        propertyId: propertyId || (properties?.properties?.[0]?.id || ''),
        daysUntilExpiry: 30,
      }),
    enabled: !!propertyId || (properties?.properties && properties.properties.length > 0),
  });

  // Fetch asset statistics
  const { data: stats } = useQuery({
    queryKey: ['maintenance.asset.stats', propertyId],
    queryFn: () =>
      api.maintenance.asset.stats.query({
        propertyId: propertyId || (properties?.properties?.[0]?.id || ''),
      }),
    enabled: !!propertyId || (properties?.properties && properties.properties.length > 0),
  });

  const selectedProperty =
    propertyId ||
    (properties?.properties && properties.properties.length > 0
      ? properties.properties[0]?.id
      : '');

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const conditionColors: Record<string, string> = {
    EXCELLENT: 'bg-green-100 text-green-800',
    GOOD: 'bg-blue-100 text-blue-800',
    FAIR: 'bg-yellow-100 text-yellow-800',
    POOR: 'bg-orange-100 text-orange-800',
    NEEDS_REPAIR: 'bg-red-100 text-red-800',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Asset Inventory</h1>
          <p className="text-slate-400 mt-2">Track equipment, furniture, and facility assets</p>
        </div>
        <Link href="/maintenance/assets/new">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Asset
          </Button>
        </Link>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900 border-slate-800 p-6">
            <p className="text-slate-400 text-sm">Total Assets</p>
            <p className="text-3xl font-bold text-slate-100 mt-2">{stats.total}</p>
          </Card>

          <Card className="bg-slate-900 border-slate-800 p-6">
            <p className="text-slate-400 text-sm">Under Warranty</p>
            <p className="text-3xl font-bold text-slate-100 mt-2">{stats.underWarranty}</p>
            <p className="text-slate-500 text-xs mt-1">{stats.warrantyPercentage}%</p>
          </Card>

          <Card className="bg-slate-900 border-slate-800 p-6">
            <p className="text-slate-400 text-sm">Needs Inspection</p>
            <p className="text-3xl font-bold text-orange-500 mt-2">{stats.needsInspection}</p>
          </Card>

          <Card className="bg-slate-900 border-slate-800 p-6">
            <p className="text-slate-400 text-sm">Total Value</p>
            <p className="text-3xl font-bold text-slate-100 mt-2">
              ${stats.totalValue?.toFixed(0) || '0'}
            </p>
          </Card>
        </div>
      )}

      {/* Alerts */}
      {expiringWarranties && expiringWarranties.length > 0 && (
        <div className="p-4 bg-orange-500/10 border border-orange-500/50 rounded-lg flex gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-orange-400 font-medium">Warranty Expiring Soon</p>
            <p className="text-orange-300 text-sm">
              {expiringWarranties.length} asset{expiringWarranties.length !== 1 ? 's have' : ' has'} warranty expiring within 30 days
            </p>
          </div>
        </div>
      )}

      {/* Property Filter */}
      {properties && properties.properties && properties.properties.length > 0 && (
        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 text-sm">Filter by Property</label>
              <Select
                value={selectedProperty || ''}
                onValueChange={setPropertyId}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100 w-full mt-2">
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.properties.map((prop: any) => (
                    <SelectItem key={prop.id} value={prop.id}>
                      {prop.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-slate-300 text-sm">Filter by Condition</label>
              <Select
                value={filters.condition || ''}
                onValueChange={(value) => setFilters({ ...filters, condition: value || undefined })}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100 w-full mt-2">
                  <SelectValue placeholder="All Conditions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Conditions</SelectItem>
                  {Object.keys(conditionColors).map((condition) => (
                    <SelectItem key={condition} value={condition}>
                      {condition.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      )}

      {/* Assets Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        {assetsLoading ? (
          <div className="p-8 text-center text-slate-400">Loading assets...</div>
        ) : assets?.assets && assets.assets.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700 hover:bg-slate-800">
                  <TableHead className="text-slate-300">Name</TableHead>
                  <TableHead className="text-slate-300">Category</TableHead>
                  <TableHead className="text-slate-300">Condition</TableHead>
                  <TableHead className="text-slate-300">Location</TableHead>
                  <TableHead className="text-slate-300">Warranty Expiry</TableHead>
                  <TableHead className="text-slate-300">Value</TableHead>
                  <TableHead className="text-slate-300"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assets.assets.map((asset: any) => {
                  const warrantyExpiry = asset.warrantyExpiry
                    ? new Date(asset.warrantyExpiry)
                    : null;
                  const isWarrantyExpiring =
                    warrantyExpiry &&
                    warrantyExpiry < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) &&
                    warrantyExpiry > new Date();
                  const isWarrantyExpired = warrantyExpiry && warrantyExpiry < new Date();

                  return (
                    <TableRow key={asset.id} className="border-slate-700 hover:bg-slate-800">
                      <TableCell className="text-slate-100 font-medium">
                        {asset.name}
                      </TableCell>
                      <TableCell className="text-slate-400">{asset.category}</TableCell>
                      <TableCell>
                        {asset.condition && (
                          <Badge className={conditionColors[asset.condition] || 'bg-gray-100 text-gray-800'}>
                            {asset.condition.replace(/_/g, ' ')}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-slate-400">
                        <div>
                          <p>{asset.property?.name}</p>
                          {asset.room && <p className="text-xs text-slate-500">{asset.room.name}</p>}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-400">
                        {asset.warrantyExpiry ? (
                          <div>
                            <p>{formatDate(asset.warrantyExpiry)}</p>
                            {isWarrantyExpired && (
                              <Badge className="bg-red-100 text-red-800 mt-1">Expired</Badge>
                            )}
                            {isWarrantyExpiring && (
                              <Badge className="bg-orange-100 text-orange-800 mt-1">Expiring</Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500">N/A</span>
                        )}
                      </TableCell>
                      <TableCell className="text-slate-100 font-medium">
                        {asset.value ? `$${asset.value.toFixed(2)}` : '-'}
                      </TableCell>
                      <TableCell>
                        <Link href={`/maintenance/assets/${asset.id}`}>
                          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-100">
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 flex flex-col items-center gap-4">
            <Package className="h-8 w-8 text-slate-500" />
            <p>No assets found</p>
          </div>
        )}

        {/* Pagination */}
        {assets && (
          <div className="flex justify-between items-center p-4 border-t border-slate-700">
            <p className="text-sm text-slate-400">
              Page {assets.meta.page} of {assets.meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="border-slate-700 hover:bg-slate-800"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={!assets.meta.hasMore}
                onClick={() => setPage(page + 1)}
                className="border-slate-700 hover:bg-slate-800"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Expiring Warranties Section */}
      {expiringWarranties && expiringWarranties.length > 0 && (
        <Card className="bg-slate-900 border-slate-800 p-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Assets with Expiring Warranties
          </h2>
          <div className="space-y-3">
            {expiringWarranties.map((alert) => (
              <div
                key={alert.assetId}
                className="p-4 bg-slate-800 border border-slate-700 rounded-lg"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-slate-100 font-medium">{alert.name}</p>
                    <p className="text-slate-400 text-sm mt-1">
                      {alert.property.name}
                      {alert.room && ` - ${alert.room.name}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-orange-100 text-orange-800">
                      {alert.daysUntilExpiry} days left
                    </Badge>
                    <p className="text-slate-400 text-xs mt-2">
                      Expires: {formatDate(alert.warrantyExpiry)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
