/**
 * Integration Logs Page
 *
 * View detailed logs of all integration sync operations
 */

'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  ChevronDown,
  Filter,
  Download,
} from 'lucide-react';
import { SyncStatusBadge } from '@/components/integration/SyncStatusBadge';

const LOGS = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 300000),
    integration: 'Workday HCM',
    direction: 'INBOUND',
    status: 'SUCCESS' as const,
    duration: 2345,
    recordsProcessed: 156,
    recordsFailed: 0,
    responseCode: 200,
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 900000),
    integration: 'ADP Payroll',
    direction: 'OUTBOUND',
    status: 'SUCCESS' as const,
    duration: 1562,
    recordsProcessed: 89,
    recordsFailed: 0,
    responseCode: 200,
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 3600000),
    integration: 'Infor CMMS',
    direction: 'INBOUND',
    status: 'PARTIAL' as const,
    duration: 4521,
    recordsProcessed: 234,
    recordsFailed: 12,
    responseCode: 200,
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 7200000),
    integration: 'Google Calendar',
    direction: 'OUTBOUND',
    status: 'FAILURE' as const,
    duration: 5000,
    recordsProcessed: 0,
    recordsFailed: 45,
    responseCode: 500,
    errorMessage: 'Connection timeout',
  },
  {
    id: '5',
    timestamp: new Date(Date.now() - 10800000),
    integration: 'Slack Webhooks',
    direction: 'INBOUND',
    status: 'SUCCESS' as const,
    duration: 892,
    recordsProcessed: 12,
    recordsFailed: 0,
    responseCode: 200,
  },
];

export default function IntegrationLogsPage() {
  const [logs, setLogs] = useState(LOGS);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    integration: '',
    status: '',
    direction: '',
  });

  const filteredLogs = logs.filter((log) => {
    if (
      filters.integration &&
      !log.integration.toLowerCase().includes(filters.integration.toLowerCase())
    ) {
      return false;
    }
    if (filters.status && log.status !== filters.status) {
      return false;
    }
    if (filters.direction && log.direction !== filters.direction) {
      return false;
    }
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return { icon: CheckCircle2, color: 'text-green-600' };
      case 'FAILURE':
        return { icon: XCircle, color: 'text-red-600' };
      case 'PARTIAL':
        return { icon: AlertCircle, color: 'text-yellow-600' };
      default:
        return { icon: AlertCircle, color: 'text-gray-600' };
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Integration Logs"
        description="View detailed logs of all integration sync operations"
        icon={Filter}
      />

      {/* Filters and Actions */}
      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Filters
          </h3>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Integration Filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
              Integration
            </label>
            <Input
              placeholder="Search integration..."
              value={filters.integration}
              onChange={(e) =>
                setFilters({ ...filters, integration: e.target.value })
              }
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
              Status
            </label>
            <Select
              value={filters.status}
              onValueChange={(value) =>
                setFilters({ ...filters, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All statuses</SelectItem>
                <SelectItem value="SUCCESS">Success</SelectItem>
                <SelectItem value="FAILURE">Failure</SelectItem>
                <SelectItem value="PARTIAL">Partial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Direction Filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
              Direction
            </label>
            <Select
              value={filters.direction}
              onValueChange={(value) =>
                setFilters({ ...filters, direction: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All directions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All directions</SelectItem>
                <SelectItem value="INBOUND">Inbound</SelectItem>
                <SelectItem value="OUTBOUND">Outbound</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Clear Filters */}
        {(filters.integration || filters.status || filters.direction) && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setFilters({ integration: '', status: '', direction: '' })
            }
          >
            Clear Filters
          </Button>
        )}
      </Card>

      {/* Logs Table */}
      <Card>
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              No logs found matching your filters
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Integration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Direction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredLogs.map((log) => {
                  const { icon: StatusIcon, color } = getStatusIcon(
                    log.status
                  );
                  const isExpanded = expandedId === log.id;

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {log.timestamp.toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {log.integration}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            log.direction === 'INBOUND'
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                              : 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400'
                          }`}
                        >
                          {log.direction}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <SyncStatusBadge status={log.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {(log.duration / 1000).toFixed(2)}s
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() =>
                            setExpandedId(isExpanded ? null : log.id)
                          }
                          className="text-blue-600 hover:text-blue-700 dark:text-blue-400"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Expanded Row Details */}
            {expandedId && (
              <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-6">
                {(() => {
                  const log = filteredLogs.find((l) => l.id === expandedId);
                  if (!log) return null;

                  return (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        Sync Details
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                            Records Processed
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                            {log.recordsProcessed}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                            Records Failed
                          </p>
                          <p
                            className={`text-lg font-semibold mt-1 ${
                              log.recordsFailed === 0
                                ? 'text-green-600'
                                : 'text-red-600'
                            }`}
                          >
                            {log.recordsFailed}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                            HTTP Status
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                            {log.responseCode}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                            Duration
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                            {(log.duration / 1000).toFixed(2)}s
                          </p>
                        </div>
                      </div>

                      {log.errorMessage && (
                        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
                          <p className="text-xs font-medium text-red-700 dark:text-red-400 uppercase">
                            Error
                          </p>
                          <p className="text-sm text-red-700 dark:text-red-300 mt-1 font-mono">
                            {log.errorMessage}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
            Total Syncs
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {filteredLogs.length}
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
            Success Rate
          </p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-2">
            {(
              (filteredLogs.filter((l) => l.status === 'SUCCESS').length /
                filteredLogs.length) *
              100
            ).toFixed(1)}
            %
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
            Total Records
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {filteredLogs.reduce((sum, log) => sum + log.recordsProcessed, 0)}
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
            Avg Duration
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {(
              filteredLogs.reduce((sum, log) => sum + log.duration, 0) /
              filteredLogs.length /
              1000
            ).toFixed(2)}
            s
          </p>
        </Card>
      </div>
    </div>
  );
}
