'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Edit2, Share2, Trash2, Plus, LayoutGrid } from 'lucide-react';
import Link from 'next/link';

/**
 * Dashboard Management Page
 * Create, edit, share, and manage dashboards
 */
export default function DashboardsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDashboardName, setNewDashboardName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Fetch dashboards
  const { data: dashboards, refetch } = useQuery({
    queryKey: ['dashboards.list'],
    queryFn: () => api.reporting['dashboard.list'].query(),
  });

  // Fetch prebuilt templates
  const { data: templates } = useQuery({
    queryKey: ['dashboard.getPrebuilt'],
    queryFn: () => api.reporting['dashboard.getPrebuilt'].query(),
  });

  // Create dashboard mutation
  const createMutation = useMutation({
    mutationFn: async (templateName?: string) => {
      if (templateName) {
        return api.reporting['dashboard.createFromTemplate'].mutate(templateName);
      }
      return api.reporting['dashboard.create'].mutate({
        name: newDashboardName,
      });
    },
    onSuccess: () => {
      refetch();
      setShowCreateModal(false);
      setNewDashboardName('');
      setSelectedTemplate('');
    },
  });

  // Delete dashboard mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.reporting['dashboard.delete'].mutate(id),
    onSuccess: () => refetch(),
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboards</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create and manage custom dashboards
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Dashboard
        </Button>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <Card className="p-6 border-2 border-blue-500">
          <h2 className="text-xl font-bold mb-4">Create New Dashboard</h2>

          {/* Template Selection */}
          {!selectedTemplate ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-3">Start from a template:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {templates &&
                    Object.entries(templates).map(([key, template]: any) => (
                      <button
                        key={key}
                        onClick={() => {
                          createMutation.mutate(key);
                        }}
                        className="p-4 border border-gray-300 dark:border-gray-700 rounded-lg hover:border-blue-500 text-left transition-all"
                      >
                        <div className="font-medium">{template.name}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {template.description}
                        </div>
                      </button>
                    ))}
                </div>
              </div>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300 dark:border-gray-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-slate-950 text-gray-500">
                    or
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Create blank dashboard:</h3>
                <input
                  type="text"
                  placeholder="Dashboard name"
                  value={newDashboardName}
                  onChange={(e) => setNewDashboardName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-900 mb-3"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => createMutation.mutate()}
                    disabled={!newDashboardName || createMutation.isPending}
                    className="flex-1"
                  >
                    Create
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </Card>
      )}

      {/* Dashboards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dashboards && dashboards.length > 0 ? (
          dashboards.map((dashboard) => (
            <Card key={dashboard.id} className="p-4 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3 flex-1">
                  <LayoutGrid className="w-5 h-5 mt-1 text-blue-600" />
                  <div className="flex-1">
                    <h3 className="font-semibold line-clamp-1">{dashboard.name}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {dashboard.owner?.name}
                    </p>
                  </div>
                </div>
                {dashboard.isShared && (
                  <Badge className="ml-2">Shared</Badge>
                )}
              </div>

              <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                {dashboard.widgets
                  ? `${(dashboard.widgets as any[]).length} widgets`
                  : '0 widgets'}
              </div>

              <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Updated {formatDate(dashboard.updatedAt)}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="flex-1"
                >
                  <Link href={`/analytics/dashboards/${dashboard.id}`}>
                    <Edit2 className="w-3 h-3 mr-1" />
                    Edit
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Share2 className="w-3 h-3 mr-1" />
                  Share
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteMutation.mutate(dashboard.id)}
                  disabled={deleteMutation.isPending}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <LayoutGrid className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No dashboards yet</p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="mt-4"
            >
              Create your first dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
