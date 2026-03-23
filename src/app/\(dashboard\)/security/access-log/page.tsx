'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

/**
 * Access Log Viewer
 * Display all access events with filtering and pagination
 */
export default function AccessLogPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    propertyId: '',
    dateFrom: '',
    dateTo: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['security.access.getHistory', page, filters],
    queryFn: () =>
      api.security.access.getHistory.query({
        propertyId: filters.propertyId || undefined,
        dateFrom: filters.dateFrom ? new Date(filters.dateFrom) : undefined,
        dateTo: filters.dateTo ? new Date(filters.dateTo) : undefined,
        page,
        limit: 50,
      }),
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Access Log</h1>
        <p className="text-slate-400">View and filter all access events</p>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Property ID
            </label>
            <Input
              placeholder="Filter by property"
              value={filters.propertyId}
              onChange={(e) => handleFilterChange('propertyId', e.target.value)}
              className="bg-slate-800 border-slate-700"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              From Date
            </label>
            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              className="bg-slate-800 border-slate-700"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              To Date
            </label>
            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              className="bg-slate-800 border-slate-700"
            />
          </div>
        </div>
      </Card>

      {/* Access Log Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Access Point</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <span className="text-slate-400">Loading...</span>
                  </TableCell>
                </TableRow>
              ) : data?.items && data.items.length > 0 ? (
                data.items.map((log: any) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="text-sm">
                        {format(new Date(log.timestamp), 'MMM dd, yyyy')}
                      </div>
                      <div className="text-xs text-slate-400">
                        {format(new Date(log.timestamp), 'HH:mm:ss')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-white">{log.user?.name}</div>
                      <div className="text-sm text-slate-400">{log.user?.email}</div>
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-300">{log.property?.name}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-300">{log.accessPoint}</span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          log.accessType === 'ENTRY' ? 'success' : 'secondary'
                        }
                      >
                        {log.accessType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-300">{log.method}</span>
                    </TableCell>
                    <TableCell>
                      {log.isAuthorized ? (
                        <Badge variant="success">Authorized</Badge>
                      ) : (
                        <Badge variant="destructive">Unauthorized</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <span className="text-slate-400">No access logs found</span>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {data?.pagination && (
          <div className="flex items-center justify-between p-4 border-t border-slate-700">
            <div className="text-sm text-slate-400">
              Page {data.pagination.page} of {data.pagination.totalPages} (
              {data.pagination.total} total)
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                variant="outline"
                size="sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.pagination.hasMore}
                variant="outline"
                size="sm"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
