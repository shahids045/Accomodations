'use client';

import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Clock, MapPin, User } from 'lucide-react';
import Link from 'next/link';

interface IncidentCardProps {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
  description: string;
  property?: {
    name: string;
  };
  location?: string;
  reportedBy?: {
    name: string;
  };
  createdAt: string;
}

/**
 * IncidentCard Component
 * Displays a summary of a security incident with severity color coding
 */
export default function IncidentCard({
  id,
  type,
  severity,
  status,
  description,
  property,
  location,
  reportedBy,
  createdAt,
}: IncidentCardProps) {
  const getSeverityColor = (sev: string) => {
    switch (sev) {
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

  const getStatusColor = (st: string) => {
    switch (st) {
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
    <Link href={`/security/incidents/${id}`}>
      <Card className="hover:bg-slate-800 transition-colors cursor-pointer h-full">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{type}</h3>
                <p className="text-sm text-slate-400 line-clamp-2 mt-1">
                  {description}
                </p>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardBody className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={getSeverityColor(severity)}>
              {severity}
            </Badge>
            <Badge variant={getStatusColor(status)}>
              {status}
            </Badge>
          </div>

          <div className="space-y-2 text-sm">
            {property && (
              <div className="flex items-center gap-2 text-slate-400">
                <MapPin className="w-4 h-4" />
                <span>{property.name}</span>
              </div>
            )}

            {location && (
              <div className="flex items-center gap-2 text-slate-400">
                <MapPin className="w-4 h-4" />
                <span>{location}</span>
              </div>
            )}

            {reportedBy && (
              <div className="flex items-center gap-2 text-slate-400">
                <User className="w-4 h-4" />
                <span>{reportedBy.name}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="w-4 h-4" />
              <span>{new Date(createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}
