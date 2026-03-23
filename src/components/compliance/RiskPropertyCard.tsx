/**
 * RiskPropertyCard Component
 *
 * Card component for displaying property compliance risk information
 */

import { Card, CardBody } from '@/components/ui/card';
import { AlertTriangle, AlertCircle, TrendingDown } from 'lucide-react';

interface RiskPropertyCardProps {
  propertyId: string;
  propertyName: string;
  score: number;
  riskLevel: string;
  overdueCheckCount: number;
  failedCheckCount: number;
}

export function RiskPropertyCard({
  propertyName,
  score,
  riskLevel,
  overdueCheckCount,
  failedCheckCount,
}: RiskPropertyCardProps) {
  // Determine risk color
  let riskColor = 'text-green-400';
  let bgColor = 'bg-green-500/10';
  let borderColor = 'border-green-500/20';

  if (riskLevel === 'CRITICAL') {
    riskColor = 'text-red-400';
    bgColor = 'bg-red-500/10';
    borderColor = 'border-red-500/20';
  } else if (riskLevel === 'HIGH') {
    riskColor = 'text-orange-400';
    bgColor = 'bg-orange-500/10';
    borderColor = 'border-orange-500/20';
  } else if (riskLevel === 'MEDIUM') {
    riskColor = 'text-yellow-400';
    bgColor = 'bg-yellow-500/10';
    borderColor = 'border-yellow-500/20';
  }

  const RiskIcon = riskLevel === 'CRITICAL' ? AlertTriangle : AlertCircle;

  return (
    <Card className={`${bgColor} border-l-4 ${borderColor}`}>
      <CardBody>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-white mb-2">{propertyName}</h3>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2">
                <RiskIcon className={`${riskColor} w-5 h-5`} />
                <span className={`${riskColor} text-sm font-medium`}>{riskLevel} Risk</span>
              </div>

              <div className="flex items-center gap-2 text-gray-300 text-sm">
                <TrendingDown className="w-4 h-4 text-red-400" />
                Compliance Score: <span className="font-semibold">{score.toFixed(1)}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-700">
              <div>
                <p className="text-xs text-gray-400 mb-1">Overdue Checks</p>
                <p className="text-lg font-bold text-orange-400">{overdueCheckCount}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Failed Checks</p>
                <p className="text-lg font-bold text-red-400">{failedCheckCount}</p>
              </div>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default RiskPropertyCard;
