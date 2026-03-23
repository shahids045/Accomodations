'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { ChevronDown } from 'lucide-react';

/**
 * Admin Audit Log Page
 *
 * Displays and filters admin activities including:
 * - Audit trail for all admin actions
 * - Timestamps and user information
 * - Action type and entity details
 * - Before/after change diffs
 */
export default function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filters, setFilters] = useState({
    action: '',
    adminUser: '',
  });

  const limit = 20;

  // Note: This would typically fetch from a dedicated audit log endpoint
  // For now, we'll show the structure with placeholder data
  const auditLogs = [
    {
      id: '1',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      adminUser: { name: 'Admin User', email: 'admin@example.com' },
      action: 'ROLE_CREATED',
      target: 'Editor Role',
      details: 'Created new role with permissions for content editing',
      entityId: 'role_123',
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      adminUser: { name: 'Admin User', email: 'admin@example.com' },
      action: 'USER_ROLE_ASSIGNED',
      target: 'john@example.com',
      details: 'Assigned Editor role to user',
      entityId: 'user_456',
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      adminUser: { name: 'System Admin', email: 'sysadmin@example.com' },
      action: 'CONFIG_UPDATED',
      target: 'email_server',
      details: 'Updated email configuration settings',
      entityId: 'config_789',
    },
  ];

  const getActionBadge = (action: string) => {
    const actionMap: Record<string, { label: string; variant: any }> = {
      ROLE_CREATED: { label: 'Role Created', variant: 'default' },
      ROLE_UPDATED: { label: 'Role Updated', variant: 'default' },
      ROLE_DELETED: { label: 'Role Deleted', variant: 'destructive' },
      USER_ROLE_ASSIGNED: { label: 'Role Assigned', variant: 'secondary' },
      USER_ROLE_REVOKED: { label: 'Role Revoked', variant: 'destructive' },
      CONFIG_UPDATED: { label: 'Config Updated', variant: 'secondary' },
      USER_DEACTIVATED: { label: 'User Deactivated', variant: 'destructive' },
      SESSION_REVOKED: { label: 'Session Revoked', variant: 'destructive' },
      FEATURE_FLAG_TOGGLED: { label: 'Flag Toggled', variant: 'secondary' },
      BACKUP_TRIGGERED: { label: 'Backup Triggered', variant: 'default' },
    };

    const info = actionMap[action] || { label: action, variant: 'outline' };
    return <Badge variant={info.variant}>{info.label}</Badge>;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const calculateTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Admin Audit Log
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Track all administrative actions and system changes
        </p>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Action Type
            </label>
            <Input
              placeholder="Filter by action..."
              value={filters.action}
              onChange={(e) =>
                setFilters({ ...filters, action: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Admin User
            </label>
            <Input
              placeholder="Filter by admin..."
              value={filters.adminUser}
              onChange={(e) =>
                setFilters({ ...filters, adminUser: e.target.value })
              }
            />
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() => setFilters({ action: '', adminUser: '' })}
              className="w-full"
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Audit Log Table */}
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>Admin User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Details</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {auditLogs.length ? (
              auditLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatDate(log.timestamp)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {calculateTimeAgo(log.timestamp)}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {log.adminUser.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {log.adminUser.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getActionBadge(log.action)}
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-900 dark:text-white">
                      {log.target}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {log.details}
                    </p>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedAction(log.id);
                        setShowDetailsModal(true);
                      }}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-4">
                  No audit logs found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Showing {auditLogs.length} of {auditLogs.length} audit logs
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
          <span className="text-sm font-medium">Page {page}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={auditLogs.length < limit}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedAction(null);
        }}
        title="Audit Log Details"
      >
        {selectedAction && auditLogs.length > 0 && (
          <div className="space-y-4">
            {/* Placeholder for detailed audit log view */}
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Full audit trail details would be displayed here, including
              before/after values for configuration changes, affected entities,
              and related logs.
            </p>
            <Button
              onClick={() => {
                setShowDetailsModal(false);
                setSelectedAction(null);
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
