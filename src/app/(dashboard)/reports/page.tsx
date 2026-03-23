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
import { FileText, Download, Trash2, Plus } from 'lucide-react';

/**
 * Reports Center
 * View and manage generated reports
 */
export default function ReportsPage() {
  const [reportType, setReportType] = useState<string>('');

  const { data: reports, isLoading, refetch } = useQuery({
    queryKey: ['reports.list', reportType],
    queryFn: () =>
      api.reporting['report.list'].query({
        type: reportType || undefined,
      }),
  });

  const deleteReportMutation = api.reporting['report.delete'].useMutation({
    onSuccess: () => refetch(),
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      OCCUPANCY: 'bg-blue-100 text-blue-800',
      REVENUE: 'bg-green-100 text-green-800',
      BOOKINGS: 'bg-purple-100 text-purple-800',
      MAINTENANCE: 'bg-orange-100 text-orange-800',
      GUEST_SATISFACTION: 'bg-pink-100 text-pink-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'PDF':
        return '📄';
      case 'EXCEL':
        return '📊';
      case 'CSV':
        return '📑';
      default:
        return '📄';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="text-gray-600 mt-1">Generate and manage reports</p>
        </div>
        <Button asChild>
          <a href="/reports/builder" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Report
          </a>
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-sm dark:bg-gray-900"
            >
              <option value="">All Types</option>
              <option value="OCCUPANCY">Occupancy</option>
              <option value="REVENUE">Revenue</option>
              <option value="BOOKINGS">Bookings</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="GUEST_SATISFACTION">Guest Satisfaction</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Reports Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHead>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Format</TableHead>
                <TableHead>Generated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    Loading reports...
                  </TableCell>
                </TableRow>
              ) : reports && reports.length > 0 ? (
                reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{report.name}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(report.type)}>
                        {report.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-2xl">{getFormatIcon(report.outputFormat)}</span>
                      <span className="ml-2 text-sm">{report.outputFormat}</span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {formatDate(report.createdAt)}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {report.fileUrl && (
                        <Button
                          size="sm"
                          variant="outline"
                          asChild
                          className="inline-flex items-center gap-1"
                        >
                          <a href={report.fileUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="w-3 h-3" />
                            Download
                          </a>
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          deleteReportMutation.mutate(report.id)
                        }
                        disabled={deleteReportMutation.isPending}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    No reports generated yet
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
