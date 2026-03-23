import React from 'react';
import Image from 'next/image';

interface TeamMember {
  id: string;
  userId: string;
  employeeId: string;
  name: string | null;
  email: string | null;
  image: string | null;
  department: string;
  gradeLevel: string;
  entitlementBalance: number;
  entitlementUsed: number;
}

interface TeamMemberCardProps {
  member: TeamMember;
  onSelect?: (memberId: string) => void;
}

/**
 * TeamMemberCard Component
 * Displays a team member summary with avatar and utilization metrics
 */
export const TeamMemberCard: React.FC<TeamMemberCardProps> = ({ member, onSelect }) => {
  const total = member.entitlementBalance + member.entitlementUsed;
  const utilizationRate = total > 0 ? (member.entitlementUsed / total) * 100 : 0;

  const getUtilizationColor = (rate: number) => {
    if (rate < 50) return 'text-green-600 bg-green-50';
    if (rate < 75) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div
      onClick={() => onSelect?.(member.id)}
      className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow transition-shadow hover:shadow-lg"
    >
      {/* Header with Avatar */}
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          {member.image ? (
            <Image
              src={member.image}
              alt={member.name || 'Team Member'}
              width={48}
              height={48}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-200">
              <span className="text-sm font-semibold text-gray-600">
                {member.name?.charAt(0) || '?'}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900">{member.name || 'Unknown'}</h3>
          <p className="truncate text-sm text-gray-600">{member.email}</p>
        </div>
      </div>

      {/* Employee Info */}
      <div className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Department:</span>
          <span className="font-medium text-gray-900">{member.department}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Grade:</span>
          <span className="font-medium text-gray-900">{member.gradeLevel}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Employee ID:</span>
          <span className="font-medium text-gray-900">{member.employeeId}</span>
        </div>
      </div>

      {/* Entitlement Stats */}
      <div className="mt-4 border-t border-gray-200 pt-4">
        <h4 className="mb-3 text-sm font-semibold text-gray-700">Entitlement Usage</h4>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium text-gray-900">{Math.round(utilizationRate)}%</span>
          </div>

          <div className="h-2 rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-orange-500 transition-all"
              style={{ width: `${Math.min(utilizationRate, 100)}%` }}
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded bg-blue-50 p-2">
            <div className="text-xs text-gray-600">Used</div>
            <div className="font-bold text-blue-600">{member.entitlementUsed}</div>
          </div>

          <div className="rounded bg-green-50 p-2">
            <div className="text-xs text-gray-600">Available</div>
            <div className="font-bold text-green-600">{member.entitlementBalance}</div>
          </div>

          <div className={`rounded p-2 ${getUtilizationColor(utilizationRate)}`}>
            <div className="text-xs text-gray-600">Rate</div>
            <div className="font-bold">{Math.round(utilizationRate)}%</div>
          </div>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="mt-4 flex items-center gap-2 text-xs">
        <span className="h-2 w-2 rounded-full bg-green-500" />
        <span className="text-gray-600">Active</span>
      </div>
    </div>
  );
};
