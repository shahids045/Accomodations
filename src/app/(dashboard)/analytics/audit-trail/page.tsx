'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, Download } from 'lucide-react';

/**
 * Audit Trail Viewer
 * View and export system audit logs
 */
export default function AuditTrailPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    entityType: '',
    action: '',
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const { data: logs, isLoading, refetch } = useQuery({
    queryKey: ['audit.list', filters],
    queryFn: () =>
      api.reporting['audit.list'].query({
        entityType: filters.entityType || undefined,
        action: filters.action || undefined,
        startDate: filters.startDate ? new Date(filters.startDate) : undefined,
        endDate: filters.endDate ? new Date(filters.endDate) : undefined,
        limit: 100,
      }),
  });

  const { mutate: exportLogs } = api.reporting['audit.export'].useMutation({
    onSuccess: (data) => {
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(data));
      element.setAttribute('download', `audit-trail-${new Date().toISOString()}.csv`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    },
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      CREATE: 'bg-green-100 text-green-800',
      READ: 'bg-blue-100 text-blue-800',
      UPDATE: 'bg-yellow-100 text-yellow-800',
      DELETE: 'bg-red-100 text-red-800',
      APPROVE: 'bg-purple-100 text-purple-800',
      EXPORT: 'bg-orange-100 text-orange-800',
    };
    return colors[action] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Audit Trail</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            System activity and change logs
          </p>
        </div>
        <Button
          onClick={() =>
            exportLogs({
              filters: {
                startDate: filters.startDate ? new Date(filters.startDate) : undefined,
                endDate: filters.endDate ? new Date(filters.endDate) : undefined,
              },
              format: 'csv',
            })
          }
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Entity Type</label>
            <select
              value={filters.entityType}
              onChange={(e) => setFilters({ ...filters, entityType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-sm dark:bg-gray-900"
            >
              <option value="">All Types</option>
              <option value="PROPERTY">Property</option>
              <option value="BOOKING">Booking</option>
              <option value="PAYMENT">Payment</option>
              <option value="WORKORDER">Work Order</option>
              <option value="USER">User</option>
              <option value="REPORT">Report</option>
              <option value="DASHBOARD">Dashboard</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Action</label>
            <select
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-sm dark:bg-gray-900"
            >
              <option value="">All Actions</option>
              <option value="CREATE">Create</option>
              <option value="READ">Read</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="APPROVE">Approve</option>
              <option value="EXPORT">Export</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-sm dark:bg-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-sm dark:bg-gray-900"
            />
          </div>
        </div>
      </Card>

      {/* Audit Logs Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHead>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Changes</TableHead>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Loading audit logs...
                  </TableCell>
                </TableRow>
              ) : logs && logs.length > 0 ? (
                logs.map((log) => (
                  <div key={log.id}>
                    <TableRow
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900"
                      onClick={() =>
                        setExpandedId(expandedId === log.id ? null : log.id)
                      }
                    >
                      <TableCell className="text-center">
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            expandedId === log.id ? 'rotate-180' : ''
                          }`}
                        />
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(log.timestamp)}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{log.user?.name || 'Unknown'}</div>
                          <div className="text-xs text-gray-500">{log.user?.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getActionColor(log.action)}>
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="font-medium">{log.entityType}</div>
                        <div className="text-xs text-gray-500">{log.entityId}</div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {log.changes && log.changes.length > 0 ? (
                          <span>{log.changes.length} field(s)</span>
                        ) : (
                          <span className="text-gray-500">No changes</span>
                        )}
                      </TableCell>
                    </TableRow>
                    {expandedId === log.id && log.changes && log.changes.length > 0 && (
                      <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                        <TableCell colSpan={6} className="p-4">
                          <div className="space-y-3">
                            {log.changes.map((change, idx) => (
                              <div key={idx} className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                  <div className="font-semibold text-gray-700 dark:text-gray-300">
                                    {change.fieldName}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                                    Old Value
                                  </div>
                                  <div className="bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 px-2 py-1 rounded text-xs break-words">
                                    {JSON.stringify(change.oldValue) || '-'}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                                    New Value
                                  </div>
                                  <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 px-2 py-1 rounded text-xs break-words">
                                    {JSON.stringify(change.newValue) || '-'}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </div>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    No audit logs found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
