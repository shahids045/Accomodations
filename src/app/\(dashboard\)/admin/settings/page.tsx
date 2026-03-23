'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, EyeOff, Save } from 'lucide-react';

/**
 * System Settings Page
 *
 * Displays and manages system configuration including:
 * - Settings grouped by category
 * - Secret value masking
 * - Save and reset functionality
 * - Configuration history
 */
export default function SettingsPage() {
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [editedConfigs, setEditedConfigs] = useState<Record<string, any>>({});
  const queryClient = useQueryClient();

  // Fetch configurations
  const { data: configsData, isLoading } = useQuery({
    queryKey: ['admin.config.list'],
    queryFn: () => api.admin.config.list.query(),
  });

  // Save config mutation
  const saveMutation = useMutation({
    mutationFn: ({
      key,
      value,
      category,
      description,
      isSecret,
    }: {
      key: string;
      value: any;
      category: string;
      description?: string;
      isSecret?: boolean;
    }) =>
      api.admin.config.set.mutate({
        key,
        value,
        category,
        description,
        isSecret,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.config.list'] });
      setEditedConfigs({});
    },
  });

  const categories = [
    'General',
    'Email',
    'Security',
    'Notifications',
    'Integrations',
    'Maintenance',
  ];

  const groupedConfigs = configsData?.reduce(
    (acc, config) => {
      if (!acc[config.category]) {
        acc[config.category] = [];
      }
      acc[config.category].push(config);
      return acc;
    },
    {} as Record<string, any[]>
  );

  const handleSaveConfig = (config: any) => {
    const value =
      editedConfigs[config.key] !== undefined
        ? editedConfigs[config.key]
        : config.value;

    saveMutation.mutate({
      key: config.key,
      value: typeof value === 'string' ? { value } : value,
      category: config.category,
      description: config.description,
      isSecret: config.isSecret,
    });
  };

  const getDisplayValue = (config: any) => {
    const value =
      editedConfigs[config.key] !== undefined
        ? editedConfigs[config.key]
        : config.value?.value || JSON.stringify(config.value);

    if (config.isSecret && !showSecrets[config.key]) {
      return '••••••••';
    }

    return value;
  };

  const isModified = (config: any) => {
    return editedConfigs[config.key] !== undefined;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          System Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Configure system parameters and integrations
        </p>
      </div>

      {/* Tabs */}
      {groupedConfigs && (
        <Tabs defaultValue={categories[0] || 'General'} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category}>
                {category}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((category) => (
            <TabsContent key={category} value={category} className="space-y-6">
              {groupedConfigs[category]?.length ? (
                <div className="space-y-4">
                  {groupedConfigs[category].map((config) => (
                    <Card key={config.id} className="p-6">
                      <div className="space-y-4">
                        {/* Config Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {config.key}
                            </h3>
                            {config.description && (
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {config.description}
                              </p>
                            )}
                          </div>
                          {config.isSecret && (
                            <Badge variant="secondary">Secret</Badge>
                          )}
                        </div>

                        {/* Config Input */}
                        <div className="flex items-center space-x-2">
                          <div className="flex-1">
                            <Input
                              value={getDisplayValue(config)}
                              onChange={(e) =>
                                setEditedConfigs({
                                  ...editedConfigs,
                                  [config.key]: e.target.value,
                                })
                              }
                              type={
                                config.isSecret &&
                                !showSecrets[config.key]
                                  ? 'password'
                                  : 'text'
                              }
                              className={isModified(config) ? 'border-blue-500' : ''}
                            />
                          </div>

                          {config.isSecret && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setShowSecrets({
                                  ...showSecrets,
                                  [config.key]: !showSecrets[config.key],
                                })
                              }
                            >
                              {showSecrets[config.key] ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </Button>
                          )}

                          <Button
                            onClick={() => handleSaveConfig(config)}
                            disabled={!isModified(config)}
                            size="sm"
                          >
                            <Save className="w-4 h-4" />
                          </Button>
                        </div>

                        {/* Last Updated */}
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          Updated: {new Date(config.updatedAt).toLocaleString()}
                          {config.updatedByUser && (
                            <> by {config.updatedByUser.name || config.updatedByUser.email}</>
                          )}
                        </p>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-6 text-center text-gray-600 dark:text-gray-400">
                  No settings in {category} category
                </Card>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* Info Box */}
      <Card className="p-6 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800">
        <h3 className="font-semibold text-blue-900 dark:text-blue-300">
          Configuration Tips
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li>• Changes are saved immediately</li>
          <li>• Secret values are encrypted at rest</li>
          <li>• Configuration changes are logged in the audit trail</li>
          <li>• Some settings may require a system restart to take effect</li>
        </ul>
      </Card>
    </div>
  );
}
