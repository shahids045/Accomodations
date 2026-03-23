'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { FeatureFlagToggle } from '@/components/admin/FeatureFlagToggle';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Copy } from 'lucide-react';

/**
 * Feature Flags Management Page
 *
 * Displays and manages feature flags including:
 * - Feature flag list and details
 * - Enable/disable toggles
 * - Rollout percentage control
 * - Create/edit feature flags
 * - Condition-based rollout
 */
export default function FeatureFlagsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [search, setSearch] = useState('');
  const [newFlag, setNewFlag] = useState({
    key: '',
    name: '',
    description: '',
    isEnabled: false,
    rolloutPercentage: 0,
  });
  const queryClient = useQueryClient();

  // Fetch feature flags
  const { data: flagsData, isLoading } = useQuery({
    queryKey: ['admin.feature.list'],
    queryFn: () => api.admin.feature.list.query(),
  });

  // Create feature flag mutation
  const createMutation = useMutation({
    mutationFn: () =>
      api.admin.feature.create.mutate({
        key: newFlag.key,
        name: newFlag.name,
        description: newFlag.description,
        isEnabled: newFlag.isEnabled,
        rolloutPercentage: newFlag.rolloutPercentage,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.feature.list'] });
      setShowCreateModal(false);
      setNewFlag({
        key: '',
        name: '',
        description: '',
        isEnabled: false,
        rolloutPercentage: 0,
      });
    },
  });

  // Toggle feature flag mutation
  const toggleMutation = useMutation({
    mutationFn: (id: string) =>
      api.admin.feature.toggle.mutate({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.feature.list'] });
    },
  });

  // Update rollout mutation
  const updateRolloutMutation = useMutation({
    mutationFn: ({ id, percentage }: { id: string; percentage: number }) =>
      api.admin.feature.update.mutate({
        id,
        rolloutPercentage: percentage,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.feature.list'] });
    },
  });

  const filteredFlags = flagsData?.filter(
    (flag) =>
      flag.name.toLowerCase().includes(search.toLowerCase()) ||
      flag.key.toLowerCase().includes(search.toLowerCase())
  );

  const enabledCount = flagsData?.filter((f) => f.isEnabled).length || 0;
  const totalCount = flagsData?.length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Feature Flags
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Control feature rollout and A/B testing
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Feature Flag
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Total Flags
          </p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
            {totalCount}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Enabled
          </p>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
            {enabledCount}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Disabled
          </p>
          <p className="text-3xl font-bold text-gray-600 dark:text-gray-400 mt-2">
            {totalCount - enabledCount}
          </p>
        </Card>
      </div>

      {/* Search */}
      <Card className="p-6">
        <Input
          placeholder="Search by name or key..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </Card>

      {/* Feature Flags List - Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          <Card className="p-6 col-span-full text-center">
            Loading feature flags...
          </Card>
        ) : filteredFlags?.length ? (
          filteredFlags.map((flag) => (
            <FeatureFlagToggle
              key={flag.id}
              flag={flag}
              onToggle={(id) => toggleMutation.mutate(id)}
              onRolloutChange={(id, percentage) =>
                updateRolloutMutation.mutate({ id, percentage })
              }
            />
          ))
        ) : (
          <Card className="p-6 col-span-full text-center">
            {search ? 'No flags match your search' : 'No feature flags found'}
          </Card>
        )}
      </div>

      {/* Create Feature Flag Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setNewFlag({
            key: '',
            name: '',
            description: '',
            isEnabled: false,
            rolloutPercentage: 0,
          });
        }}
        title="Create Feature Flag"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Key (unique identifier)
            </label>
            <Input
              value={newFlag.key}
              onChange={(e) => setNewFlag({ ...newFlag, key: e.target.value })}
              placeholder="e.g., feature_new_dashboard"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Use lowercase with underscores. Cannot be changed after creation.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Display Name
            </label>
            <Input
              value={newFlag.name}
              onChange={(e) => setNewFlag({ ...newFlag, name: e.target.value })}
              placeholder="e.g., New Dashboard UI"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <Input
              value={newFlag.description}
              onChange={(e) =>
                setNewFlag({ ...newFlag, description: e.target.value })
              }
              placeholder="Describe what this feature does"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              onClick={() => createMutation.mutate()}
              disabled={
                !newFlag.key.trim() ||
                !newFlag.name.trim() ||
                createMutation.isPending
              }
            >
              Create Flag
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateModal(false);
                setNewFlag({
                  key: '',
                  name: '',
                  description: '',
                  isEnabled: false,
                  rolloutPercentage: 0,
                });
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
