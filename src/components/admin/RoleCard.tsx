'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2, Lock } from 'lucide-react';

interface RoleCardProps {
  id: string;
  name: string;
  description?: string;
  isSystem?: boolean;
  permissionCount: number;
  userCount: number;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

/**
 * Role Card Component
 *
 * Displays a role summary card with:
 * - Role name and description
 * - Permission count badge
 * - User count badge
 * - System role indicator
 * - Edit/Delete actions
 */
export const RoleCard: React.FC<RoleCardProps> = ({
  id,
  name,
  description,
  isSystem = false,
  permissionCount,
  userCount,
  onEdit,
  onDelete,
}) => {
  return (
    <Card className="p-4 flex flex-col h-full">
      <div className="flex-1 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {name}
              </h3>
              {isSystem && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <Lock className="w-3 h-3" />
                  <span>System</span>
                </Badge>
              )}
            </div>
            {description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
              Permissions
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
              {permissionCount}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
              Users
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
              {userCount}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit?.(id)}
          className="flex-1"
        >
          <Edit2 className="w-4 h-4 mr-2" />
          Edit
        </Button>
        {!isSystem && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete?.(id)}
            className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        )}
      </div>
    </Card>
  );
};
