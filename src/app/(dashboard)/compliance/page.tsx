'use client';

/**
 * Compliance Dashboard Page
 *
 * Main compliance and audit dashboard with:
 * - Overall compliance score gauge
 * - Properties at risk list
 * - Overdue checks alerts
 * - Recent check results
 * - Policy updates section
 */

import { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ComplianceScoreGauge } from '@/components/compliance/ComplianceScoreGauge';
import { RiskPropertyCard } from '@/components/compliance/RiskPropertyCard';
import { CheckResultCard } from '@/components/compliance/CheckResultCard';
import { AlertCircle, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { trpc } from '@/lib/trpc-client';

interface DashboardData {
  overallScore: number;
  propertyCount: number;
  propertiesAtRisk: Array<{
    propertyId: string;
    propertyName: string;
    score: number;
    riskLevel: string;
    overdueCheckCount: number;
    failedCheckCount: number;
  }>;
  overdueChecks: number;
  recentChecks: Array<{
    id: string;
    ruleId: string;
    ruleName: string;
    propertyId: string;
    propertyName: string;
    checkDate: Date;
    status: 'PASS' | 'FAIL' | 'PARTIAL' | 'EXEMPTED';
    performedBy: string;
  }>;
  trendData: Array<{
    date: Date;
    score: number;
  }>;
}

export default function ComplianceDashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading: isQueryLoading, error: queryError } = trpc.compliance.check.getDashboard.useQuery();

  useEffect(() => {
    if (data) {
      setDashboardData(data);
      setIsLoading(false);
    }
    if (queryError) {
      setError(queryError.message);
      setIsLoading(false);
    }
  }, [data, queryError]);

  if (isLoading || isQueryLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading compliance dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="border-red-500/20 bg-red-500/10">
          <CardBody>
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-300">Error Loading Dashboard</h3>
                <p className="text-sm text-red-200 mt-1">{error || 'Failed to load compliance data'}</p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  const passCount = dashboardData.recentChecks.filter((c) => c.status === 'PASS').length;
  const failCount = dashboardData.recentChecks.filter((c) => c.status === 'FAIL').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Compliance & Audit</h1>
        <p className="text-gray-400">Monitor compliance status across all properties</p>
      </div>

      {/* Overall Score Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold">Overall Compliance Score</h2>
            </CardHeader>
            <CardBody className="flex items-center justify-center py-8">
              <ComplianceScoreGauge score={dashboardData.overallScore} size={250} />
            </CardBody>
          </Card>
        </div>

        {/* Stats Cards */}
        <div className="space-y-4">
          <Card>
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Properties</p>
                  <p className="text-2xl font-bold">{dashboardData.propertyCount}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-400 opacity-50" />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Overdue Checks</p>
                  <p className="text-2xl font-bold text-orange-400">{dashboardData.overdueChecks}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-400 opacity-50" />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">At Risk</p>
                  <p className="text-2xl font-bold text-red-400">{dashboardData.propertiesAtRisk.length}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-400 opacity-50" />
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Properties at Risk */}
      {dashboardData.propertiesAtRisk.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold">Properties at Risk</h2>
            <p className="text-sm text-gray-400 mt-1">
              {dashboardData.propertiesAtRisk.length} properties below compliance threshold
            </p>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardData.propertiesAtRisk.map((property) => (
                <RiskPropertyCard
                  key={property.propertyId}
                  propertyId={property.propertyId}
                  propertyName={property.propertyName}
                  score={property.score}
                  riskLevel={property.riskLevel}
                  overdueCheckCount={property.overdueCheckCount}
                  failedCheckCount={property.failedCheckCount}
                />
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Recent Checks */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold">Recent Check Results</h2>
          <p className="text-sm text-gray-400 mt-1">Latest compliance checks across properties</p>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboardData.recentChecks.length > 0 ? (
              dashboardData.recentChecks.map((check) => (
                <CheckResultCard
                  key={check.id}
                  ruleId={check.ruleId}
                  ruleName={check.ruleName}
                  propertyName={check.propertyName}
                  checkDate={check.checkDate}
                  status={check.status}
                  performedBy={check.performedBy}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-400">No recent checks found</p>
              </div>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Check Summary */}
      {dashboardData.recentChecks.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold">Check Summary</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  <span className="text-sm text-gray-400">Passed</span>
                </div>
                <p className="text-3xl font-bold">{passCount}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                  <span className="text-sm text-gray-400">Partial</span>
                </div>
                <p className="text-3xl font-bold">
                  {dashboardData.recentChecks.filter((c) => c.status === 'PARTIAL').length}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <span className="text-sm text-gray-400">Failed</span>
                </div>
                <p className="text-3xl font-bold">{failCount}</p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
