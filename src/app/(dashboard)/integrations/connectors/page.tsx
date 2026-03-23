/**
 * Connectors Management Page
 *
 * View available connector types and manage configured integrations
 */

'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ConnectorCard } from '@/components/integration/ConnectorCard';
import {
  Briefcase,
  DollarSign,
  Wrench,
  Lock,
  Calendar,
  MessageSquare,
  Plus,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const CONNECTOR_TYPES = [
  {
    id: 'hcm',
    name: 'HCM',
    description: 'Human Capital Management',
    icon: Briefcase,
    status: 'HEALTHY',
  },
  {
    id: 'payroll',
    name: 'Payroll',
    description: 'Payroll Systems',
    icon: DollarSign,
    status: 'HEALTHY',
  },
  {
    id: 'cmms',
    name: 'CMMS',
    description: 'Computerized Maintenance',
    icon: Wrench,
    status: 'DEGRADED',
  },
  {
    id: 'sso',
    name: 'SSO',
    description: 'Single Sign-On',
    icon: Lock,
    status: 'HEALTHY',
  },
  {
    id: 'calendar',
    name: 'Calendar',
    description: 'Calendar & Booking',
    icon: Calendar,
    status: 'UNHEALTHY',
  },
  {
    id: 'chat',
    name: 'Chat',
    description: 'Chat & Notifications',
    icon: MessageSquare,
    status: 'HEALTHY',
  },
];

const CONFIGURED_INTEGRATIONS = [
  {
    id: '1',
    name: 'Workday HCM',
    type: 'HCM',
    provider: 'Workday',
    status: 'HEALTHY' as const,
    lastSync: new Date(Date.now() - 3600000),
    successRate: 98.5,
    isActive: true,
  },
  {
    id: '2',
    name: 'ADP Payroll',
    type: 'Payroll',
    provider: 'ADP',
    status: 'HEALTHY' as const,
    lastSync: new Date(Date.now() - 7200000),
    successRate: 99.2,
    isActive: true,
  },
  {
    id: '3',
    name: 'Infor CMMS',
    type: 'CMMS',
    provider: 'Infor EAM',
    status: 'DEGRADED' as const,
    lastSync: new Date(Date.now() - 86400000),
    successRate: 85.0,
    isActive: true,
  },
];

export default function ConnectorsPage() {
  const router = useRouter();
  const [showNewConnector, setShowNewConnector] = useState(false);

  const handleConfigureConnector = (connectorId: string) => {
    router.push(`/integrations/connectors/${connectorId}`);
  };

  const handleSync = (integrationId: string) => {
    // Trigger sync mutation
    console.log('Syncing integration:', integrationId);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Connector Management"
        description="Configure and manage data integrations with external systems"
        icon={Briefcase}
      />

      {/* Available Connectors */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Available Connectors
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CONNECTOR_TYPES.map((connector) => {
            const Icon = connector.icon;
            const isConfigured = CONFIGURED_INTEGRATIONS.some(
              (i) => i.type === connector.name
            );

            return (
              <Card
                key={connector.id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="space-y-4">
                  {/* Icon & Name */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                        <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {connector.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {connector.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-medium w-fit ${
                        connector.status === 'HEALTHY'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                          : connector.status === 'DEGRADED'
                          ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                      }`}
                    >
                      {isConfigured ? 'Configured' : 'Available'}
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button
                    onClick={() => handleConfigureConnector(connector.id)}
                    className="w-full gap-2"
                    variant={isConfigured ? 'outline' : 'default'}
                  >
                    <Plus className="w-4 h-4" />
                    {isConfigured ? 'Manage' : 'Setup'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Configured Integrations */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Active Integrations
        </h2>

        {CONFIGURED_INTEGRATIONS.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              No integrations configured yet. Set up your first connector above.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {CONFIGURED_INTEGRATIONS.map((integration) => (
              <ConnectorCard
                key={integration.id}
                id={integration.id}
                name={integration.name}
                type={integration.type}
                provider={integration.provider}
                status={integration.status}
                lastSync={integration.lastSync}
                successRate={integration.successRate}
                isActive={integration.isActive}
                onConfigure={() => handleConfigureConnector(integration.id)}
                onSync={() => handleSync(integration.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Setup Wizard Modal - Can be shown/hidden based on state */}
      {showNewConnector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="max-w-lg w-full mx-4 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Setup New Integration
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Select a connector type to get started
            </p>
            <Button
              onClick={() => setShowNewConnector(false)}
              className="w-full"
            >
              Close
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
