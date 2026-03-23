/**
 * Connector Detail Page
 *
 * Configure individual integration and manage field mappings
 */

'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FieldMapper } from '@/components/integration/FieldMapper';
import { SyncStatusBadge } from '@/components/integration/SyncStatusBadge';
import { Settings, Save, Zap, BarChart3 } from 'lucide-react';

const CONNECTOR_DETAILS: Record<string, any> = {
  '1': {
    id: '1',
    name: 'Workday HCM',
    type: 'HCM',
    provider: 'Workday',
    endpoint: 'https://api.workday.com/v1',
    syncFrequency: '0 * * * *',
    isActive: true,
    lastSync: new Date(Date.now() - 3600000),
    syncStatus: 'SUCCESS',
    recordsProcessed: 156,
    recordsFailed: 0,
    successRate: 98.5,
  },
  hcm: {
    id: 'hcm',
    name: 'New HCM Integration',
    type: 'HCM',
    provider: 'Workday',
    endpoint: '',
    syncFrequency: '',
    isActive: true,
    lastSync: null,
    successRate: 0,
  },
  payroll: {
    id: 'payroll',
    name: 'New Payroll Integration',
    type: 'PAYROLL',
    provider: '',
    endpoint: '',
    syncFrequency: '',
    isActive: true,
    lastSync: null,
    successRate: 0,
  },
  cmms: {
    id: 'cmms',
    name: 'New CMMS Integration',
    type: 'CMMS',
    provider: '',
    endpoint: '',
    syncFrequency: '',
    isActive: true,
    lastSync: null,
    successRate: 0,
  },
  sso: {
    id: 'sso',
    name: 'New SSO Integration',
    type: 'SSO',
    provider: '',
    endpoint: '',
    syncFrequency: '',
    isActive: true,
    lastSync: null,
    successRate: 0,
  },
  calendar: {
    id: 'calendar',
    name: 'New Calendar Integration',
    type: 'CALENDAR',
    provider: '',
    endpoint: '',
    syncFrequency: '',
    isActive: true,
    lastSync: null,
    successRate: 0,
  },
  chat: {
    id: 'chat',
    name: 'New Chat Integration',
    type: 'CHAT',
    provider: '',
    endpoint: '',
    syncFrequency: '',
    isActive: true,
    lastSync: null,
    successRate: 0,
  },
};

const SOURCE_FIELDS = [
  'employee_id',
  'first_name',
  'last_name',
  'email',
  'department',
  'grade',
  'hire_date',
  'status',
];

const DESTINATION_FIELDS = [
  'employeeId',
  'firstName',
  'lastName',
  'email',
  'department',
  'gradeLevel',
  'hireDate',
  'isActive',
];

export default function ConnectorDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const connector = CONNECTOR_DETAILS[id];

  if (!connector) {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Connector Not Found"
          description="The connector you are looking for does not exist"
          icon={Settings}
        />
      </div>
    );
  }

  const [formData, setFormData] = useState(connector);
  const [fieldMappings, setFieldMappings] = useState([
    {
      sourceField: 'employee_id',
      destinationField: 'employeeId',
      dataType: 'string',
    },
    {
      sourceField: 'first_name',
      destinationField: 'firstName',
      dataType: 'string',
    },
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    // Simulate sync
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsSyncing(false);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title={formData.name}
        description={`Configure ${formData.type} integration from ${formData.provider}`}
        icon={Settings}
      />

      {/* Configuration Section */}
      <Card className="p-6 space-y-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Configuration
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Name */}
          <div>
            <Label htmlFor="name">Integration Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="mt-1"
            />
          </div>

          {/* Type */}
          <div>
            <Label htmlFor="type">Type</Label>
            <Input
              id="type"
              value={formData.type}
              disabled
              className="mt-1"
            />
          </div>

          {/* Provider */}
          <div>
            <Label htmlFor="provider">Provider</Label>
            <Input
              id="provider"
              value={formData.provider}
              onChange={(e) =>
                setFormData({ ...formData, provider: e.target.value })
              }
              className="mt-1"
              placeholder="e.g., Workday, ADP, Google Calendar"
            />
          </div>

          {/* Endpoint */}
          <div>
            <Label htmlFor="endpoint">API Endpoint</Label>
            <Input
              id="endpoint"
              type="url"
              value={formData.endpoint}
              onChange={(e) =>
                setFormData({ ...formData, endpoint: e.target.value })
              }
              className="mt-1"
              placeholder="https://api.example.com/v1"
            />
          </div>

          {/* Sync Frequency */}
          <div className="md:col-span-2">
            <Label htmlFor="syncFrequency">Sync Frequency (Cron)</Label>
            <Input
              id="syncFrequency"
              value={formData.syncFrequency}
              onChange={(e) =>
                setFormData({ ...formData, syncFrequency: e.target.value })
              }
              className="mt-1"
              placeholder="0 * * * * (every hour)"
            />
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Enter cron expression for automatic sync scheduling
            </p>
          </div>

          {/* Status */}
          <div>
            <Label htmlFor="isActive">Status</Label>
            <Select
              value={formData.isActive ? 'active' : 'inactive'}
              onValueChange={(value) =>
                setFormData({ ...formData, isActive: value === 'active' })
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </Button>
          <Button
            variant="outline"
            onClick={handleSync}
            disabled={isSyncing || !formData.endpoint}
            className="gap-2"
          >
            <Zap className="w-4 h-4" />
            {isSyncing ? 'Syncing...' : 'Test Connection'}
          </Button>
        </div>
      </Card>

      {/* Health Status */}
      {formData.lastSync && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Health Status
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Last Sync
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {formData.lastSync.toLocaleString()}
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Records Processed
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {formData.recordsProcessed || 0}
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Success Rate
              </p>
              <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                {formData.successRate}%
              </p>
            </div>
          </div>

          {formData.syncStatus && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Latest Sync Status
              </p>
              <SyncStatusBadge
                status={formData.syncStatus}
                recordsProcessed={formData.recordsProcessed}
                recordsFailed={formData.recordsFailed}
                duration={3600}
              />
            </div>
          )}
        </Card>
      )}

      {/* Field Mappings */}
      <Card className="p-6">
        <FieldMapper
          mappings={fieldMappings}
          sourceFields={SOURCE_FIELDS}
          destinationFields={DESTINATION_FIELDS}
          onMappingsChange={setFieldMappings}
          dataTypes={['string', 'number', 'boolean', 'datetime', 'email']}
        />

        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            <Save className="w-4 h-4" />
            Save Field Mappings
          </Button>
        </div>
      </Card>

      {/* Sync History */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Recent Sync History
        </h2>

        <div className="space-y-3">
          {[
            { date: '2 hours ago', records: 156, status: 'SUCCESS' },
            { date: '6 hours ago', records: 142, status: 'SUCCESS' },
            { date: '12 hours ago', records: 158, status: 'SUCCESS' },
            { date: '1 day ago', records: 145, status: 'PARTIAL' },
          ].map((sync, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {sync.records} records synced
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {sync.date}
                </p>
              </div>
              <SyncStatusBadge
                status={sync.status as 'SUCCESS' | 'PARTIAL' | 'FAILURE'}
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Credentials Section */}
      <Card className="p-6 space-y-4 border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/10">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          API Credentials
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Credentials are encrypted and stored securely. Update them here if your
          API keys have changed.
        </p>
        <Button variant="outline">Manage Credentials</Button>
      </Card>
    </div>
  );
}
