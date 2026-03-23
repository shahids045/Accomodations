'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface Permission {
  userId: string;
  userName: string;
  propertyId: string;
  propertyName: string;
  accessLevel: 'GUEST' | 'STAFF' | 'MANAGER' | 'ADMIN' | 'MAINTENANCE';
}

interface PermissionMatrixProps {
  permissions: Permission[];
  onRevokePermission?: (userId: string, propertyId: string) => void;
}

/**
 * PermissionMatrix Component
 * Displays user x property access level grid
 */
export default function PermissionMatrix({
  permissions,
  onRevokePermission,
}: PermissionMatrixProps) {
  const users = Array.from(
    new Map(permissions.map((p) => [p.userId, p.userName])).entries()
  );
  const properties = Array.from(
    new Map(permissions.map((p) => [p.propertyId, p.propertyName])).entries()
  );

  const getPermissionForUserProperty = (userId: string, propertyId: string) => {
    return permissions.find((p) => p.userId === userId && p.propertyId === propertyId);
  };

  const getAccessLevelColor = (level: string) => {
    switch (level) {
      case 'ADMIN':
        return 'bg-red-900 text-red-100';
      case 'MANAGER':
        return 'bg-orange-900 text-orange-100';
      case 'STAFF':
        return 'bg-blue-900 text-blue-100';
      case 'MAINTENANCE':
        return 'bg-purple-900 text-purple-100';
      case 'GUEST':
        return 'bg-green-900 text-green-100';
      default:
        return 'bg-slate-800 text-slate-400';
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            <th className="text-left px-4 py-3 text-sm font-semibold text-slate-300 bg-slate-900">
              User
            </th>
            {properties.map(([propertyId, propertyName]) => (
              <th
                key={propertyId}
                className="text-center px-4 py-3 text-sm font-semibold text-slate-300 bg-slate-900 min-w-[200px]"
              >
                <span className="block truncate">{propertyName}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map(([userId, userName]) => (
              <tr key={userId} className="border-b border-slate-700 hover:bg-slate-800/50">
                <td className="px-4 py-3 text-sm font-medium text-white bg-slate-850">
                  {userName}
                </td>
                {properties.map(([propertyId]) => {
                  const permission = getPermissionForUserProperty(userId, propertyId);

                  return (
                    <td
                      key={`${userId}-${propertyId}`}
                      className="px-4 py-3 text-center"
                    >
                      {permission ? (
                        <div className="flex items-center justify-center gap-2">
                          <Badge
                            className={`${getAccessLevelColor(
                              permission.accessLevel
                            )} cursor-default`}
                          >
                            {permission.accessLevel}
                          </Badge>
                          {onRevokePermission && (
                            <button
                              onClick={() =>
                                onRevokePermission(userId, propertyId)
                              }
                              className="p-1 rounded hover:bg-red-900/20 transition-colors text-red-400 hover:text-red-300"
                              title="Revoke permission"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500 text-sm">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={properties.length + 1} className="px-4 py-8 text-center">
                <span className="text-slate-400">No permissions assigned</span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
