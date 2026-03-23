/**
 * Approval Timeline Component
 * Displays the approval workflow status with visual timeline
 */

import { Badge } from '@/components/ui/badge';

interface ApprovalEntry {
  id: string;
  level: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approverName: string;
  comments?: string;
  timestamp?: Date;
}

interface ApprovalTimelineProps {
  approvals: ApprovalEntry[];
  requiredLevels: number;
}

export function ApprovalTimeline({
  approvals,
  requiredLevels,
}: ApprovalTimelineProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-500';
      case 'REJECTED':
        return 'bg-red-500';
      case 'PENDING':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="font-semibold text-lg">Approval Workflow</h3>

      <div className="space-y-4">
        {Array.from({ length: requiredLevels }, (_, i) => i + 1).map((level) => {
          const approval = approvals.find((a) => a.level === level);

          return (
            <div key={level} className="flex gap-4">
              {/* Timeline dot */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                    approval
                      ? getStatusColor(approval.status)
                      : 'bg-gray-300'
                  }`}
                >
                  {approval?.status === 'APPROVED' ? '✓' : approval?.status === 'REJECTED' ? '✗' : level}
                </div>
                {level < requiredLevels && (
                  <div className="w-0.5 h-12 bg-gray-300 mt-2"></div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pt-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">Level {level}</span>
                  {approval && (
                    <Badge className={getStatusBadge(approval.status)}>
                      {approval.status}
                    </Badge>
                  )}
                </div>

                {approval ? (
                  <div className="space-y-1">
                    <p className="text-sm text-gray-600">
                      Approver: <span className="font-medium">{approval.approverName}</span>
                    </p>
                    {approval.timestamp && (
                      <p className="text-sm text-gray-600">
                        {new Date(approval.timestamp).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    )}
                    {approval.comments && (
                      <p className="text-sm italic text-gray-700 mt-2">
                        &quot;{approval.comments}&quot;
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Pending approval...</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
