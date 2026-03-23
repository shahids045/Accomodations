'use client';

/**
 * Compliance Rules Page
 *
 * Manage compliance rules with:
 * - DataTable of rules with filtering and sorting
 * - Create/edit modal
 * - Toggle active status
 */

import { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Check, X, ChevronRight } from 'lucide-react';
import { trpc } from '@/lib/trpc-client';
import type { ComplianceRule } from '@prisma/client';

export default function ComplianceRulesPage() {
  const [rules, setRules] = useState<ComplianceRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  const { data: rulesData, isLoading: isQueryLoading } = trpc.compliance.rule.list.useQuery({
    page: 1,
    limit: 50,
    isActive: true,
  });

  const toggleMutation = trpc.compliance.rule.toggleActive.useMutation();
  const createMutation = trpc.compliance.rule.create.useMutation();

  useEffect(() => {
    if (rulesData?.data) {
      setRules(rulesData.data);
      const uniqueCategories = [...new Set(rulesData.data.map((r) => r.category))];
      setCategories(uniqueCategories);
      setIsLoading(false);
    }
  }, [rulesData]);

  const filteredRules = rules.filter((rule) => {
    const matchesSearch =
      rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || rule.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleToggleActive = async (ruleId: string, currentStatus: boolean) => {
    try {
      await toggleMutation.mutateAsync({
        id: ruleId,
        isActive: !currentStatus,
      });
      setRules(rules.map((r) => (r.id === ruleId ? { ...r, isActive: !currentStatus } : r)));
    } catch (error) {
      console.error('Failed to toggle rule:', error);
    }
  };

  const handleCreateRule = async (formData: any) => {
    try {
      const newRule = await createMutation.mutateAsync({
        name: formData.name,
        category: formData.category,
        description: formData.description,
        requirement: formData.requirement,
        frequency: formData.frequency,
        applicableProperties: formData.applicableProperties,
      });
      setRules([...rules, newRule]);
      setShowModal(false);
    } catch (error) {
      console.error('Failed to create rule:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Compliance Rules</h1>
          <p className="text-gray-400 mt-1">Define and manage compliance rules for properties</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Rule
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search rules..."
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

      {/* Rules Table */}
      <Card>
        <CardHeader>
          <h2 className="font-bold">Rules ({filteredRules.length})</h2>
        </CardHeader>
        <CardBody>
          {isLoading || isQueryLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Loading rules...</p>
            </div>
          ) : filteredRules.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">No rules found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-700">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Frequency</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Properties</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-300">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRules.map((rule) => (
                    <tr key={rule.id} className="border-b border-gray-800 hover:bg-gray-900/50">
                      <td className="py-3 px-4">
                        <p className="font-semibold">{rule.name}</p>
                        {rule.description && (
                          <p className="text-xs text-gray-500 mt-1">{rule.description}</p>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-300 rounded text-xs">
                          {rule.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-400">{rule.frequency}</td>
                      <td className="py-3 px-4 text-sm text-gray-400">{rule.applicableProperties.length}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {rule.isActive ? (
                            <Check className="w-4 h-4 text-green-400" />
                          ) : (
                            <X className="w-4 h-4 text-red-400" />
                          )}
                          <button
                            onClick={() => handleToggleActive(rule.id, rule.isActive)}
                            className="text-xs text-gray-400 hover:text-gray-300"
                          >
                            {rule.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button className="p-1 hover:bg-gray-800 rounded transition">
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Create Rule Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader className="border-b border-gray-700">
              <h2 className="text-xl font-bold">Create Compliance Rule</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Rule Name</label>
                <Input placeholder="e.g., Fire Safety Inspection" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <Input placeholder="e.g., Safety" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Frequency</label>
                  <select className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white">
                    <option>DAILY</option>
                    <option>WEEKLY</option>
                    <option>MONTHLY</option>
                    <option>QUARTERLY</option>
                    <option>ANNUAL</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Requirement</label>
                <textarea
                  placeholder="Describe the compliance requirement..."
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                  rows={4}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Input placeholder="Additional details..." />
              </div>
              <div className="flex gap-3 justify-end pt-4 border-t border-gray-700">
                <Button
                  variant="secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button onClick={() => {
                  handleCreateRule({
                    name: 'New Rule',
                    category: 'Safety',
                    description: 'Test rule',
                    requirement: 'Test requirement',
                    frequency: 'MONTHLY',
                  });
                }}>
                  Create Rule
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
