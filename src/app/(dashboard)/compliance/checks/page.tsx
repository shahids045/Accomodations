'use client';

/**
 * Compliance Checks Page
 *
 * View and manage compliance checks with:
 * - DataTable of checks with filtering and sorting
 * - Bulk scheduling of checks
 * - Check status tracking
 */

import { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle2, Clock, TrendingDown, Search, Zap } from 'lucide-react';
import { trpc } from '@/lib/trpc-client';
import type { ComplianceStatus } from '@prisma/client';

interface ComplianceCheckData {
  id: string;
  rule: { name: string };
  property: { name: string };
  checkDate: Date;
  status: ComplianceStatus;
  performedBy: { name?: string; email?: string };
}

export default function ComplianceChecksPage() {
  const [checks, setChecks] = useState<ComplianceCheckData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ComplianceStatus | null>(null);

  const { data: checksData, isLoading: isQueryLoading } = trpc.compliance.check.list.useQuery({
    page: 1,
    limit: 100,
  });

  useEffect(() => {
    if (checksData?.data) {
      setChecks(checksData.data);
      setIsLoading(false);
    }
  }, [checksData]);

  const filteredChecks = checks.filter((check) => {
    const matchesSearch =
      check.rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      check.property.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || check.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: ComplianceStatus) => {
    switch (status) {
      case 'PASS':
        return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'FAIL':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      case 'PARTIAL':
        return <TrendingDown className="w-4 h-4 text-yellow-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: ComplianceStatus) => {
    switch (status) {
      case 'PASS':
        return 'bg-green-500/10 text-green-300';
      case 'FAIL':
        return 'bg-red-500/10 text-red-300';
      case 'PARTIAL':
        return 'bg-yellow-500/10 text-yellow-300';
      default:
        return 'bg-gray-500/10 text-gray-300';
    }
  };

  const statusCounts = {
    PASS: checks.filter((c) => c.status === 'PASS').length,
    FAIL: checks.filter((c) => c.status === 'FAIL').length,
    PARTIAL: checks.filter((c) => c.status === 'PARTIAL').length,
    EXEMPTED: checks.filter((c) => c.status === 'EXEMPTED').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Compliance Checks</h1>
          <p className="text-gray-400 mt-1">Track and manage compliance checks across properties</p>
        </div>
        <Button className="gap-2">
          <Zap className="w-4 h-4" />
          Schedule Checks
        </Button>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-xs text-gray-400">Passed</span>
            </div>
            <p className="text-2xl font-bold">{statusCounts.PASS}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span className="text-xs text-gray-400">Failed</span>
            </div>
            <p className="text-2xl font-bold text-red-400">{statusCounts.FAIL}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-yellow-400" />
              <span className="text-xs text-gray-400">Partial</span>
            </div>
            <p className="text-2xl font-bold text-yellow-400">{statusCounts.PARTIAL}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-xs text-gray-400">Exempted</span>
            </div>
            <p className="text-2xl font-bold text-gray-400">{statusCounts.EXEMPTED}</p>
          </CardBody>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-72 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search checks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={selectedStatus || ''}
              onChange={(e) => setSelectedStatus((e.target.value as ComplianceStatus) || null)}
              className="px-4 py-2 bg-gray-900 border border-gray-700 rounded text-white"
            >
              <option value="">All Statuses</option>
              <option value="PASS">Passed</option>
              <option value="FAIL">Failed</option>
              <option value="PARTIAL">Partial</option>
              <option value="EXEMPTED">Exempted</option>
            </select>
          </div>
        </CardBody>
      </Card>

      {/* Checks Table */}
      <Card>
        <CardHeader>
          <h2 className="font-bold">Checks ({filteredChecks.length})</h2>
        </CardHeader>
        <CardBody>
          {isLoading || isQueryLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Loading checks...</p>
            </div>
          ) : filteredChecks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">No checks found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-700">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Rule</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Property</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Check Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Performed By</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredChecks.map((check) => (
                    <tr key={check.id} className="border-b border-gray-800 hover:bg-gray-900/50">
                      <td className="py-3 px-4 font-semibold">{check.rule.name}</td>
                      <td className="py-3 px-4 text-gray-300">{check.property.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-400">
                        {new Intl.DateTimeFormat('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        }).format(new Date(check.checkDate))}
                      </td>
                      <td className="py-3 px-4">
                        <div className={`flex items-center gap-2 px-2 py-1 rounded w-fit text-xs font-medium ${getStatusColor(check.status)}`}>
                          {getStatusIcon(check.status)}
                          {check.status}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-400">
                        {check.performedBy?.name || 'Unknown'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button size="sm" variant="secondary">
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
