'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Modal } from '@/components/ui/modal';
import { Mail, Shield, LogOut, UserX } from 'lucide-react';

/**
 * User Management Page
 *
 * Displays and manages users including:
 * - User list with pagination
 * - Search and filter capabilities
 * - Role assignment
 * - Session management
 * - User deactivation
 */
export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showSessionsModal, setShowSessionsModal] = useState(false);
  const queryClient = useQueryClient();

  const limit = 20;

  // Fetch users
  const { data: usersData, isLoading } = useQuery({
    queryKey: ['admin.user.list', page, search],
    queryFn: () =>
      api.admin.user.list.query({
        page,
        limit,
        search: search || undefined,
      }),
  });

  // Fetch user details
  const { data: userData } = useQuery({
    queryKey: ['admin.user.getById', selectedUser],
    queryFn: () =>
      selectedUser ? api.admin.user.getById.query({ id: selectedUser }) : null,
    enabled: !!selectedUser,
  });

  // Deactivate user mutation
  const deactivateMutation = useMutation({
    mutationFn: (userId: string) =>
      api.admin.user.deactivate.mutate({ id: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin.user.list'] });
      setSelectedUser(null);
    },
  });

  // Revoke session mutation
  const revokeMutation = useMutation({
    mutationFn: (sessionId: string) =>
      api.admin.user.revokeSession.mutate({ sessionId }),
    onSuccess: () => {
      if (selectedUser) {
        queryClient.invalidateQueries({ queryKey: ['admin.user.getById', selectedUser] });
      }
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            User Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage users, assign roles, and control access
          </p>
        </div>
        <Button asChild>
          <a href="/admin/users/new">Invite User</a>
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="p-6">
        <Input
          placeholder="Search users by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-md"
        />
      </Card>

      {/* Users Table */}
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Active Sessions</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-4">
                  Loading users...
                </TableCell>
              </TableRow>
            ) : usersData?.users?.length ? (
              usersData.users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.name || 'Unnamed User'}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{user.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {user.userRoles?.length ? (
                        user.userRoles.map((ur) => (
                          <Badge key={ur.role.name} variant="secondary">
                            {ur.role.name}
                          </Badge>
                        ))
                      ) : (
                        <Badge variant="outline">No roles</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">0</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedUser(user.id);
                        setShowRoleModal(true);
                      }}
                    >
                      <Shield className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedUser(user.id);
                        setShowSessionsModal(true);
                      }}
                    >
                      <LogOut className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => {
                        if (confirm('Are you sure you want to deactivate this user?')) {
                          deactivateMutation.mutate(user.id);
                        }
                      }}
                    >
                      <UserX className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-4">
                  No users found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Pagination */}
      {usersData && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing {usersData.users?.length || 0} of {usersData.total || 0} users
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <span className="text-sm font-medium">
              Page {page} of {Math.ceil((usersData.total || 0) / limit)}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={!usersData.users?.length || page * limit >= (usersData.total || 0)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Role Assignment Modal */}
      <Modal
        isOpen={showRoleModal}
        onClose={() => {
          setShowRoleModal(false);
          setSelectedUser(null);
        }}
        title="Assign Roles"
      >
        {selectedUser && userData && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Currently assigned roles:
            </p>
            <div className="flex flex-wrap gap-2">
              {userData.userRoles?.length ? (
                userData.userRoles.map((ur) => (
                  <Badge key={ur.role.name} variant="secondary">
                    {ur.role.name}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-gray-500">No roles assigned</p>
              )}
            </div>
            <Button
              onClick={() => {
                setShowRoleModal(false);
                setSelectedUser(null);
              }}
            >
              Close
            </Button>
          </div>
        )}
      </Modal>

      {/* Active Sessions Modal */}
      <Modal
        isOpen={showSessionsModal}
        onClose={() => {
          setShowSessionsModal(false);
          setSelectedUser(null);
        }}
        title="Active Sessions"
      >
        {selectedUser && userData && (
          <div className="space-y-4">
            {userData.sessions?.length ? (
              <div className="space-y-2">
                {userData.sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {new Date(session.createdAt).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Expires: {new Date(session.expires).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => revokeMutation.mutate(session.id)}
                    >
                      Revoke
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No active sessions</p>
            )}
            <Button
              onClick={() => {
                setShowSessionsModal(false);
                setSelectedUser(null);
              }}
            >
              Close
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
