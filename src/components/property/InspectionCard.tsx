import { Card, CardBody } from '@/components/ui/card';
import Badge from '@/components/ui/badge';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface InspectionCardProps {
  id: string;
  type: string;
  status: string;
  inspectionDate: Date;
  inspectorName?: string;
  overallRating?: number;
  findings?: Record<string, unknown>;
}

export default function InspectionCard({
  id,
  type,
  status,
  inspectionDate,
  inspectorName,
  overallRating,
}: InspectionCardProps) {
  const statusIcon =
    status === 'COMPLETED' ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : status === 'PENDING' ? (
      <Clock className="w-5 h-5 text-yellow-600" />
    ) : (
      <AlertCircle className="w-5 h-5 text-red-600" />
    );

  const statusVariant =
    status === 'COMPLETED' ? 'success' : status === 'PENDING' ? 'warning' : 'danger';

  const dateStr = new Date(inspectionDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card>
      <CardBody>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3">
            {statusIcon}
            <div>
              <h3 className="font-bold text-lg">{type}</h3>
              <p className="text-sm text-gray-600">{dateStr}</p>
            </div>
          </div>
          <Badge variant={statusVariant as any}>{status}</Badge>
        </div>

        {inspectorName && (
          <p className="text-sm text-gray-600 mb-2">Inspector: {inspectorName}</p>
        )}

        {overallRating !== undefined && (
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium">Rating:</span>
            <span className="text-sm font-bold text-yellow-600">{overallRating}/5</span>
          </div>
        )}

        <a
          href={`/properties/inspections/${id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          View Details
        </a>
      </CardBody>
    </Card>
  );
}
