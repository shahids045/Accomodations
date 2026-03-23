'use client';

/**
 * Compliance Check Detail Page
 *
 * View and manage individual compliance check with:
 * - Rule and property information
 * - Findings and evidence
 * - Status updates
 * - Remediation tracking
 */

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle2, Clock, ArrowLeft } from 'lucide-react';
import { trpc } from '@/lib/trpc-client';
import Link from 'next/link';
import type { ComplianceStatus } from '@prisma/client';

interface CheckDetail {
  id: string;
  rule: { id: string; name: string; category: string };
  property: { id: string; name: string };
  checkDate: Date;
  status: ComplianceStatus;
  findings?: string;
  evidence?: Record<string, unknown>;
  remediation?: string;
  dueDate?: Date;
  resolvedDate?: Date;
  performedBy: { id: string; name?: string; email?: string };
}

export default function CheckDetailPage() {
  const params = useParams();
  const checkId = params.id as string;

  const [check, setCheck] = useState<CheckDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showRemediationForm, setShowRemediationForm] = useState(false);
  const [remediationText, setRemediationText] = useState('');
  const [dueDate, setDueDate] = useState('');

  const { data: checkData, isLoading: isQueryLoading } = trpc.compliance.check.getById.useQuery({
    id: checkId,
  });

  const updateMutation = trpc.compliance.check.update.useMutation();
  const createRemediationMutation = trpc.compliance.check.createRemediation.useMutation();
  const resolveMutation = trpc.compliance.check.resolveRemediation.useMutation();

  useEffect(() => {
    if (checkData) {
      setCheck(checkData);
      setIsLoading(false);
    }
  }, [checkData]);

  if (isLoading || isQueryLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-400">Loading check details...</p>
      </div>
    );
  }

  if (!check) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="border-red-500/20 bg-red-500/10">
          <CardBody>
            <p className="text-red-300">Check not found</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const handleStatusUpdate = async (newStatus: ComplianceStatus) => {
    try {
      const updated = await updateMutation.mutateAsync({
        id: checkId,
        status: newStatus,
      });
      setCheck(updated);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleCreateRemediation = async () => {
    if (!remediationText || !dueDate) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const updated = await createRemediationMutation.mutateAsync({
        checkId,
        remediation: remediationText,
        dueDate: new Date(dueDate),
      });
      setCheck(updated);
      setShowRemediationForm(false);
      setRemediationText('');
      setDueDate('');
    } catch (error) {
      console.error('Failed to create remediation:', error);
    }
  };

  const handleResolveRemediation = async () => {
    try {
      const updated = await resolveMutation.mutateAsync({ checkId });
      setCheck(updated);
    } catch (error) {
      console.error('Failed to resolve remediation:', error);
    }
  };

  const getStatusIcon = (status: ComplianceStatus) => {
    switch (status) {
      case 'PASS':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'FAIL':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'PARTIAL':
        return <Clock className="w-5 h-5 text-yellow-400" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: ComplianceStatus) => {
    switch (status) {
      case 'PASS':
        return 'bg-green-500/10 text-green-300 border-green-500/20';
      case 'FAIL':
        return 'bg-red-500/10 text-red-300 border-red-500/20';
      case 'PARTIAL':
        return 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20';
      default:
        return 'bg-gray-500/10 text-gray-300 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-3">
        <Link href="/compliance/checks" className="p-2 hover:bg-gray-800 rounded transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{check.rule.name}</h1>
          <p className="text-gray-400 mt-1">{check.property.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Rule Information */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold">Rule Information</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Rule Name</p>
                <p className="text-lg font-semibold">{check.rule.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Category</p>
                <span className="px-2 py-1 bg-blue-500/10 text-blue-300 rounded text-sm">
                  {check.rule.category}
                </span>
              </div>
            </CardBody>
          </Card>

          {/* Findings */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold">Findings</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              {check.findings ? (
                <div className="bg-gray-900/50 rounded p-4 border border-gray-700">
                  <p className="text-gray-300">{check.findings}</p>
                </div>
              ) : (
                <p className="text-gray-400">No findings recorded</p>
              )}

              {check.evidence && Object.keys(check.evidence).length > 0 && (
                <div>
                  <p className="text-sm text-gray-400 mb-2">Evidence</p>
                  <div className="space-y-2">
                    {Object.entries(check.evidence).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-2 bg-gray-900/50 rounded">
                        <span className="text-sm text-gray-300">{key}</span>
                        <a
                          href={String(value)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 text-sm"
                        >
                          View
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Remediation Section */}
          {check.status === 'FAIL' || check.status === 'PARTIAL' ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-bold">Remediation Plan</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                {check.remediation ? (
                  <>
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded p-4">
                      <p className="text-yellow-100">{check.remediation}</p>
                    </div>
                    {check.dueDate && (
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Due Date</p>
                        <p className="text-lg font-semibold">
                          {new Intl.DateTimeFormat('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          }).format(new Date(check.dueDate))}
                        </p>
                      </div>
                    )}
                    {check.resolvedDate && (
                      <div className="bg-green-500/10 border border-green-500/20 rounded p-4">
                        <p className="text-green-300">
                          Resolved on{' '}
                          {new Intl.DateTimeFormat('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          }).format(new Date(check.resolvedDate))}
                        </p>
                      </div>
                    )}
                    {!check.resolvedDate && (
                      <Button
                        onClick={handleResolveRemediation}
                        disabled={resolveMutation.isPending}
                        className="w-full"
                      >
                        Mark as Resolved
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    {!showRemediationForm ? (
                      <Button
                        onClick={() => setShowRemediationForm(true)}
                        variant="secondary"
                        className="w-full"
                      >
                        Create Remediation Plan
                      </Button>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Remediation Plan</label>
                          <textarea
                            value={remediationText}
                            onChange={(e) => setRemediationText(e.target.value)}
                            placeholder="Describe the remediation steps..."
                            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                            rows={4}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Due Date</label>
                          <Input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                          />
                        </div>
                        <div className="flex gap-3">
                          <Button
                            onClick={() => setShowRemediationForm(false)}
                            variant="secondary"
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleCreateRemediation}
                            disabled={createRemediationMutation.isPending}
                            className="flex-1"
                          >
                            Create Plan
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardBody>
            </Card>
          ) : null}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card className={`border ${getStatusColor(check.status)}`}>
            <CardHeader>
              <h2 className="text-lg font-bold">Status</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="flex items-center gap-2">
                {getStatusIcon(check.status)}
                <p className="text-2xl font-bold capitalize">{check.status}</p>
              </div>
              <div className="space-y-2">
                {(['PASS', 'FAIL', 'PARTIAL', 'EXEMPTED'] as const).map((status) => (
                  <Button
                    key={status}
                    onClick={() => handleStatusUpdate(status)}
                    disabled={updateMutation.isPending}
                    variant={check.status === status ? 'default' : 'secondary'}
                    className="w-full"
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Check Details */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-bold">Details</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">Check Date</p>
                <p className="text-sm font-semibold">
                  {new Intl.DateTimeFormat('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date(check.checkDate))}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Performed By</p>
                <p className="text-sm font-semibold">{check.performedBy?.name || 'Unknown'}</p>
                {check.performedBy?.email && (
                  <p className="text-xs text-gray-500">{check.performedBy.email}</p>
                )}
              </div>
              {check.dueDate && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Due Date</p>
                  <p className="text-sm font-semibold">
                    {new Intl.DateTimeFormat('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    }).format(new Date(check.dueDate))}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Property Details */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-bold">Property</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">Property Name</p>
                <p className="text-sm font-semibold">{check.property.name}</p>
              </div>
              <Link
                href={`/compliance/checks?propertyId=${check.property.id}`}
                className="text-blue-400 hover:text-blue-300 text-sm"
              >
                View all checks for this property →
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
