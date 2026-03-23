'use client';

import React, { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Card } from '@/components/ui/card';

interface PermissionMatrixProps {
  permissions: string[];
  onChange: (permissions: string[]) => void;
  disabled?: boolean;
}

const MODULES = [
  { id: 'M1', name: 'Booking & Management' },
  { id: 'M2', name: 'Guest & Employee Portal' },
  { id: 'M3', name: 'Property & Room Management' },
  { id: 'M4', name: 'Financial Management' },
  { id: 'M5', name: 'Maintenance & Facilities' },
  { id: 'M6', name: 'Security & Access' },
  { id: 'M7', name: 'Communications' },
  { id: 'M8', name: 'Reporting & Analytics' },
  { id: 'M9', name: 'Clubhouse & Amenities' },
  { id: 'M10', name: 'Compliance & Audit' },
  { id: 'M11', name: 'Integration Hub' },
  { id: 'M12', name: 'System Administration' },
];

const ACTIONS = ['READ', 'WRITE', 'DELETE', 'ADMIN'];

/**
 * Permission Matrix Component
 *
 * Displays a matrix of modules (rows) × actions (columns) with checkboxes
 * for managing role permissions
 */
export const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  permissions,
  onChange,
  disabled = false,
}) => {
  const hasPermission = (module: string, action: string) => {
    return permissions.includes(`${module}:${action}`);
  };

  const togglePermission = (module: string, action: string) => {
    const permission = `${module}:${action}`;
    const newPermissions = permissions.includes(permission)
      ? permissions.filter((p) => p !== permission)
      : [...permissions, permission];
    onChange(newPermissions);
  };

  const toggleModuleAll = (module: string, checked: boolean) => {
    let newPermissions = permissions.filter((p) => !p.startsWith(`${module}:`));
    if (checked) {
      for (const action of ACTIONS) {
        newPermissions.push(`${module}:${action}`);
      }
    }
    onChange(newPermissions);
  };

  const isModuleAllChecked = (module: string) => {
    return ACTIONS.every((action) => hasPermission(module, action));
  };

  return (
    <Card className="p-6 overflow-x-auto">
      <div className="space-y-4">
        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Permission Matrix
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                  Module
                </th>
                {ACTIONS.map((action) => (
                  <th
                    key={action}
                    className="text-center px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-medium"
                  >
                    {action}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((module) => (
                <tr key={module.id}>
                  <td className="px-4 py-3 border border-gray-200 dark:border-gray-700 font-medium text-sm">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={isModuleAllChecked(module.id)}
                        onCheckedChange={(checked) =>
                          toggleModuleAll(module.id, checked as boolean)
                        }
                        disabled={disabled}
                      />
                      <span>{module.name}</span>
                    </div>
                  </td>
                  {ACTIONS.map((action) => (
                    <td
                      key={`${module.id}-${action}`}
                      className="text-center px-4 py-3 border border-gray-200 dark:border-gray-700"
                    >
                      <Checkbox
                        checked={hasPermission(module.id, action)}
                        onCheckedChange={() =>
                          togglePermission(module.id, action)
                        }
                        disabled={disabled}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
};
