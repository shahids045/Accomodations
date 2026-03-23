'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Plus } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface IncidentDetailPageProps {
  params: {
    id: string;
  };
}

/**
 * Incident Detail Page
 * View and manage a specific security incident
 */
export default function IncidentDetailPage({ params }: IncidentDetailPageProps) {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [actions, setActions] = useState('');

  const { data: incident, isLoading } = useQuery({
    queryKey: ['security.incident.getById', params.id],
    queryFn: () =>
      api.security.incident.getById.query({
        incidentId: params.id,
      }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (newStatus: string) =>
      api.security.incident.updateStatus.mutate({
        incidentId: params.id,
        status: newStatus as any,
      }),
    onSuccess: () => {
      setStatus('');
    },
  });

  const updateActionsMutation = useMutation({
    mutationFn: () =>
      api.security.incident.updateActions.mutate({
        incidentId: params.id,
        actionsTaken: actions,
      }),
    onSuccess: () => {
      setActions('');
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Button variant="outline" asChild>
          <Link href="/security/incidents">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Link>
        </Button>
        <Card>
          <CardBody className="py-8">
            <span className="text-slate-400">Loading incident details...</span>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="space-y-4">
        <Button variant="outline" asChild>
          <Link href="/security/incidents">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Link>
        </Button>
        <Card>
          <CardBody className="py-8">
            <span className="text-slate-400 text-center">Incident not found</span>
          </CardBody>
        </Card>
      </div>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'destructive';
      case 'HIGH':
        return 'warning';
      case 'MEDIUM':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'destructive';
      case 'INVESTIGATING':
        return 'warning';
      case 'RESOLVED':
        return 'success';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="outline" asChild>
        <Link href="/security/incidents">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Incidents
        </Link>
      </Button>

      <div>
        <h1 className="text-4xl font-bold mb-4">{incident.type}</h1>
        <div className="flex items-center gap-3">
          <Badge variant={getSeverityColor(incident.severity)}>
            {incident.severity}
          </Badge>
          <Badge variant={getStatusColor(incident.status)}>
            {incident.status}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Incident Information */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Incident Information</h2>
            </CardHeader>
            <CardBody className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-1">
                    Incident ID
                  </h3>
                  <p className="font-mono text-white text-sm">{incident.id}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-1">
                    Reported By
                  </h3>
                  <p className="text-white">{incident.reportedBy?.name}</p>
                  <p className="text-sm text-slate-400">{incident.reportedBy?.email}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-1">
                    Property
                  </h3>
                  <p className="text-white">{incident.property?.name}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-1">
                    Report Date
                  </h3>
                  <p className="text-white">
                    {format(new Date(incident.createdAt), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              </div>

              {incident.location && (
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-2">
                    Location
                  </h3>
                  <p className="text-white">{incident.location}</p>
                </div>
              )}

              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-2">
                  Description
                </h3>
                <p className="text-slate-300">{incident.description}</p>
              </div>

              {incident.witnesses && (
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-2">
                    Witnesses
                  </h3>
                  <div className="space-y-2">
                    {JSON.parse(incident.witnesses || '[]').map(
                      (witness: any, idx: number) => (
                        <div key={idx} className="p-3 rounded bg-slate-800">
                          <p className="font-medium text-white">{witness.name}</p>
                          {witness.contact && (
                            <p className="text-sm text-slate-400">{witness.contact}</p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Actions Taken */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Actions Taken</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              {incident.actionsTaken ? (
                <div className="p-4 rounded bg-slate-800 text-white whitespace-pre-wrap">
                  {incident.actionsTaken}
                </div>
              ) : (
                <p className="text-slate-400">No actions recorded yet</p>
              )}

              <Textarea
                placeholder="Record actions taken..."
                value={actions}
                onChange={(e) => setActions(e.target.value)}
                rows={4}
                className="bg-slate-800 border-slate-700"
              />
              <Button
                onClick={() => updateActionsMutation.mutate()}
                disabled={!actions.trim() || updateActionsMutation.isPending}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {updateActionsMutation.isPending ? 'Saving...' : 'Update Actions'}
              </Button>
            </CardBody>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Update */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Update Status</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="Change Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="INVESTIGATING">Investigating</SelectItem>
                  <SelectItem value="RESOLVED">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={() => updateStatusMutation.mutate(status)}
                disabled={!status || updateStatusMutation.isPending}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {updateStatusMutation.isPending ? 'Updating...' : 'Update Status'}
              </Button>
            </CardBody>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Timeline</h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-white">Reported</p>
                  <p className="text-xs text-slate-400">
                    {format(new Date(incident.createdAt), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              </div>

              {incident.resolvedAt && (
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-white">Resolved</p>
                    <p className="text-xs text-slate-400">
                      {format(new Date(incident.resolvedAt), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
