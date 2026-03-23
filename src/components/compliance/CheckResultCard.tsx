/**
 * CheckResultCard Component
 *
 * Card component for displaying compliance check result with status badge
 */

import { Card, CardBody } from '@/components/ui/card';
import { CheckCircle, AlertCircle, Clock, XCircle } from 'lucide-react';

type ComplianceStatus = 'PASS' | 'FAIL' | 'PARTIAL' | 'EXEMPTED';

interface CheckResultCardProps {
  ruleId: string;
  ruleName: string;
  propertyName: string;
  checkDate: Date;
  status: ComplianceStatus;
  findings?: string;
  performedBy?: string;
}

export function CheckResultCard({
  ruleName,
  propertyName,
  checkDate,
  status,
  findings,
  performedBy,
}: CheckResultCardProps) {
  // Determine status styling
  let bgColor = 'bg-gray-500/10';
  let badgeColor = 'bg-gray-500/20 text-gray-300';
  let StatusIcon = Clock;

  if (status === 'PASS') {
    bgColor = 'bg-green-500/10';
    badgeColor = 'bg-green-500/20 text-green-300';
    StatusIcon = CheckCircle;
  } else if (status === 'FAIL') {
    bgColor = 'bg-red-500/10';
    badgeColor = 'bg-red-500/20 text-red-300';
    StatusIcon = XCircle;
  } else if (status === 'PARTIAL') {
    bgColor = 'bg-yellow-500/10';
    badgeColor = 'bg-yellow-500/20 text-yellow-300';
    StatusIcon = AlertCircle;
  }

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(checkDate));

  return (
    <Card className={`${bgColor} border-l-4 border-gray-700`}>
      <CardBody>
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-white mb-1">{ruleName}</h3>
            <p className="text-sm text-gray-400">{propertyName}</p>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded ${badgeColor}`}>
            <StatusIcon className="w-4 h-4" />
            <span className="text-sm font-medium capitalize">{status}</span>
          </div>
        </div>

        {findings && (
          <div className="bg-gray-900/50 rounded p-2 mb-3 border border-gray-700">
            <p className="text-xs text-gray-300">{findings}</p>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-700">
          <div>
            <p>{formattedDate}</p>
            {performedBy && <p className="text-gray-500">By: {performedBy}</p>}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default CheckResultCard;
