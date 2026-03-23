'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { RoleCard } from '@/components/admin/RoleCard';
import { PermissionMatrix } from '@/components/admin/PermissionMatrix';
import { Plus } from 'lucide-react';

/**
 * Role Management Page
 *
 * Displays and manages roles including:
 * - Role list with statistics
 * - Permission matrix editor
 * - Create/edit/delete roles
 * - System role indicators
 */
export default function RolesPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
  });
  const queryClient = useQueryClient();

  // Fetch roles
  const { data: rolesData, isLoading } = useQuery({
    queryKey: ['admin.role.list'],
    queryFn: () => api.admin.role.list.query(),
  });

  // Fetch role details
  const { data: roleData } = useQuery({
    queryKey: ['admin.role.getById', editingRole],
    queryFn: () =>
      editingRole ? api.admin.role.getById.query({ id: editingRole }) : null,
    enabled: !!editingRole,
  });

  // Create role mutation
  const createMutation = useMutation({
    mutationFn: () =>
      api.admin.role.create.mutate({
        name: newRole.name,
        description: newRole.description,
        permissions: newRole.permissions,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.role.list'] });
      setShowCreateModal(false);
      setNewRole({ name: '', description: '', permissions: [] });
    },
  });

  // Update role mutation
  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editingRole) return Promise.reject();
      return api.admin.role.update.mutate({
        id: editingRole,
        name: newRole.name,
        description: newRole.description,
        permissions: newRole.permissions,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.role.list'] });
      queryClient.invalidateQueries({ queryKey: ['admin.role.getById', editingRole] });
      setEditingRole(null);
      setNewRole({ name: '', description: '', permissions: [] });
    },
  });

  // Delete role mutation
  const deleteMutation = useMutation({
    mutationFn: (roleId: string) =>
      api.admin.role.delete.mutate({ id: roleId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.role.list'] });
    },
  });

  const handleEditRole = (roleId: string) => {
    setEditingRole(roleId);
    if (roleData) {
      setNewRole({
        name: roleData.name,
        description: roleData.description || '',
        permissions: (roleData.permissions as string[]) || [],
      });
    }
  };

  const handleSave = () => {
    if (!newRole.name.trim()) return;
    if (editingRole) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  const getRoleUserCount = (roleId: string) => {
    const role = rolesData?.find((r) => r.id === roleId);
    return role?.userRoles?.length || 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Roles & Permissions
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create and manage roles with fine-grained permissions
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Role
        </Button>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <Card className="p-6 col-span-full text-center">
            Loading roles...
          </Card>
        ) : rolesData?.length ? (
          rolesData.map((role) => (
            <RoleCard
              key={role.id}
              id={role.id}
              name={role.name}
              description={role.description || undefined}
              isSystem={role.isSystem}
              permissionCount={(role.permissions as string[])?.length || 0}
              userCount={getRoleUserCount(role.id)}
              onEdit={() => handleEditRole(role.id)}
              onDelete={(id) => {
                if (confirm('Are you sure you want to delete this role?')) {
                  deleteMutation.mutate(id);
                }
              }}
            />
          ))
        ) : (
          <Card className="p-6 col-span-full text-center">
            No roles found
          </Card>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showCreateModal || !!editingRole}
        onClose={() => {
          setShowCreateModal(false);
          setEditingRole(null);
          setNewRole({ name: '', description: '', permissions: [] });
        }}
        title={editingRole ? 'Edit Role' : 'Create Role'}
      >
        <div className="space-y-6">
          {/* Role Details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Role Name
              </label>
              <Input
                value={newRole.name}
                onChange={(e) =>
                  setNewRole({ ...newRole, name: e.target.value })
                }
                placeholder="e.g., Editor, Reviewer"
                disabled={editingRole ? !!roleData?.isSystem : false}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description
              </label>
              <Input
                value={newRole.description}
                onChange={(e) =>
                  setNewRole({ ...newRole, description: e.target.value })
                }
                placeholder="Describe the purpose of this role"
              />
            </div>
          </div>

          {/* Permission Matrix */}
          <PermissionMatrix
            permissions={newRole.permissions}
            onChange={(perms) =>
              setNewRole({ ...newRole, permissions: perms })
            }
            disabled={editingRole ? !!roleData?.isSystem : false}
          />

          {/* Actions */}
          <div className="flex items-center space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              onClick={handleSave}
              disabled={
                !newRole.name.trim() ||
                createMutation.isPending ||
                updateMutation.isPending
              }
            >
              {editingRole ? 'Update Role' : 'Create Role'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateModal(false);
                setEditingRole(null);
                setNewRole({ name: '', description: '', permissions: [] });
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
