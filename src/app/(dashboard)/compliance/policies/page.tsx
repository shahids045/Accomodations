'use client';

/**
 * Policy Management Page
 *
 * Manage policy documents with:
 * - Policy list with version, category, status
 * - Create/edit form
 * - Version history viewer
 * - Acknowledgement tracker
 */

import { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Archive, Eye, Users, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc-client';
import type { PolicyDocument } from '@prisma/client';

interface PolicyData extends PolicyDocument {
  approvedBy?: { name?: string; email?: string };
}

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<PolicyData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  const { data: policiesData, isLoading: isQueryLoading } = trpc.compliance.policy.list.useQuery({
    page: 1,
    limit: 50,
  });

  const { data: categoriesData } = trpc.compliance.policy.getCategories.useQuery();
  const createMutation = trpc.compliance.policy.create.useMutation();
  const publishMutation = trpc.compliance.policy.publish.useMutation();
  const archiveMutation = trpc.compliance.policy.archive.useMutation();

  useEffect(() => {
    if (policiesData?.data) {
      setPolicies(policiesData.data);
      setIsLoading(false);
    }
  }, [policiesData]);

  useEffect(() => {
    if (categoriesData) {
      setCategories(categoriesData);
    }
  }, [categoriesData]);

  const filteredPolicies = policies.filter((policy) => {
    const matchesSearch = policy.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || policy.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const expiringPolicies = policies.filter((p) => {
    if (!p.expiryDate) return false;
    const daysUntilExpiry =
      (new Date(p.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  });

  const expiredPolicies = policies.filter((p) => {
    if (!p.expiryDate) return false;
    return new Date(p.expiryDate) < new Date();
  });

  const handlePublish = async (policyId: string) => {
    try {
      await publishMutation.mutateAsync({ id: policyId });
      setPolicies(
        policies.map((p) =>
          p.id === policyId ? { ...p, status: 'ACTIVE' } : p
        )
      );
    } catch (error) {
      console.error('Failed to publish policy:', error);
    }
  };

  const handleArchive = async (policyId: string) => {
    try {
      await archiveMutation.mutateAsync({ id: policyId });
      setPolicies(
        policies.map((p) =>
          p.id === policyId ? { ...p, status: 'ARCHIVED' } : p
        )
      );
    } catch (error) {
      console.error('Failed to archive policy:', error);
    }
  };

  const handleCreatePolicy = async (formData: any) => {
    try {
      const newPolicy = await createMutation.mutateAsync({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        effectiveDate: formData.effectiveDate,
        expiryDate: formData.expiryDate,
      });
      setPolicies([...policies, newPolicy]);
      setShowModal(false);
    } catch (error) {
      console.error('Failed to create policy:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Policy Documents</h1>
          <p className="text-gray-400 mt-1">Manage organizational policies and compliance documents</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Policy
        </Button>
      </div>

      {/* Alerts */}
      {(expiringPolicies.length > 0 || expiredPolicies.length > 0) && (
        <div className="space-y-3">
          {expiredPolicies.length > 0 && (
            <Card className="border-red-500/20 bg-red-500/10">
              <CardBody className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-300">{expiredPolicies.length} Expired Policies</p>
                  <p className="text-sm text-red-200">Please update these policies</p>
                </div>
              </CardBody>
            </Card>
          )}
          {expiringPolicies.length > 0 && (
            <Card className="border-yellow-500/20 bg-yellow-500/10">
              <CardBody className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-yellow-300">{expiringPolicies.length} Expiring Soon</p>
                  <p className="text-sm text-yellow-200">These policies expire within 30 days</p>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-72 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search policies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className="px-4 py-2 bg-gray-900 border border-gray-700 rounded text-white"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </CardBody>
      </Card>

      {/* Policies Table */}
      <Card>
        <CardHeader>
          <h2 className="font-bold">Policies ({filteredPolicies.length})</h2>
        </CardHeader>
        <CardBody>
          {isLoading || isQueryLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Loading policies...</p>
            </div>
          ) : filteredPolicies.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">No policies found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-700">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Title</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Version</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Effective Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPolicies.map((policy) => {
                    const isExpiring =
                      policy.expiryDate &&
                      new Date(policy.expiryDate).getTime() - new Date().getTime() < 30 * 24 * 60 * 60 * 1000;
                    const isExpired = policy.expiryDate && new Date(policy.expiryDate) < new Date();

                    return (
                      <tr key={policy.id} className="border-b border-gray-800 hover:bg-gray-900/50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-semibold">{policy.title}</p>
                            {isExpired && (
                              <p className="text-xs text-red-400 mt-1">Expired</p>
                            )}
                            {isExpiring && !isExpired && (
                              <p className="text-xs text-yellow-400 mt-1">Expiring soon</p>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-1 bg-blue-500/10 text-blue-300 rounded text-xs">
                            {policy.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-400">{policy.version}</td>
                        <td className="py-3 px-4 text-sm text-gray-400">
                          {new Intl.DateTimeFormat('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          }).format(new Date(policy.effectiveDate))}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              policy.status === 'ACTIVE'
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-gray-500/20 text-gray-300'
                            }`}
                          >
                            {policy.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 flex justify-end">
                          <Button size="sm" variant="secondary" className="gap-1">
                            <Eye className="w-4 h-4" />
                            View
                          </Button>
                          {policy.status === 'DRAFT' && (
                            <Button
                              size="sm"
                              onClick={() => handlePublish(policy.id)}
                              disabled={publishMutation.isPending}
                            >
                              Publish
                            </Button>
                          )}
                          {policy.status === 'ACTIVE' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleArchive(policy.id)}
                              disabled={archiveMutation.isPending}
                              className="gap-1"
                            >
                              <Archive className="w-4 h-4" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Create Policy Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader className="border-b border-gray-700">
              <h2 className="text-xl font-bold">Create Policy Document</h2>
            </CardHeader>
            <CardBody className="space-y-4 max-h-96 overflow-y-auto">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <Input placeholder="Policy title..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white">
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Effective Date</label>
                  <Input type="date" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Expiry Date (Optional)</label>
                <Input type="date" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Content</label>
                <textarea
                  placeholder="Policy content..."
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                  rows={6}
                />
              </div>
              <div className="flex gap-3 justify-end pt-4 border-t border-gray-700">
                <Button
                  variant="secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    handleCreatePolicy({
                      title: 'New Policy',
                      category: 'General',
                      content: 'Policy content',
                      effectiveDate: new Date(),
                    });
                  }}
                  disabled={createMutation.isPending}
                >
                  Create
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
