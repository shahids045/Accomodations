/**
 * Role-Based Access Control (RBAC) Service
 *
 * Manages:
 * - Role CRUD operations with permission definitions
 * - Permission checking across modules (M1-M12)
 * - Pre-built system roles with hierarchies
 * - UserRole assignment and revocation
 * - Permission inheritance and scoping
 * - Active session management
 */

import { prisma } from '@/lib/prisma';
import { TRPCError } from '@trpc/server';

/**
 * Permission type
 */
export enum PermissionType {
  READ = 'READ',
  WRITE = 'WRITE',
  DELETE = 'DELETE',
  ADMIN = 'ADMIN',
}

/**
 * Module type
 */
export enum ModuleType {
  M1 = 'M1', // Booking
  M2 = 'M2', // Guest & Employee
  M3 = 'M3', // Property Management
  M4 = 'M4', // Financial
  M5 = 'M5', // Maintenance
  M6 = 'M6', // Security
  M7 = 'M7', // Messaging
  M8 = 'M8', // Reporting
  M9 = 'M9', // Clubhouse
  M10 = 'M10', // Compliance
  M11 = 'M11', // Integration
  M12 = 'M12', // Admin
}

/**
 * Scope type
 */
export enum ScopeType {
  GLOBAL = 'GLOBAL',
  PROPERTY = 'PROPERTY',
  DEPARTMENT = 'DEPARTMENT',
}

/**
 * Permission string format: MODULE:ACTION
 */
type PermissionString = string;

/**
 * Role creation input
 */
export interface CreateRoleInput {
  name: string;
  description?: string;
  permissions: PermissionString[];
}

/**
 * Role update input
 */
export interface UpdateRoleInput {
  id: string;
  name?: string;
  description?: string;
  permissions?: PermissionString[];
}

/**
 * UserRole assignment input
 */
export interface AssignRoleInput {
  userId: string;
  roleId: string;
  scope?: ScopeType;
  scopeId?: string;
  grantedBy: string;
}

/**
 * Permission check input
 */
export interface CheckPermissionInput {
  userId: string;
  module: ModuleType;
  action: PermissionType;
  scopeId?: string;
}

/**
 * RBAC Service
 */
class RBACService {
  /**
   * Pre-built system roles
   */
  private readonly SYSTEM_ROLES = {
    SUPER_ADMIN: {
      name: 'Super Admin',
      description: 'Full system access',
      permissions: this.getAllPermissions(),
    },
    ADMIN: {
      name: 'Admin',
      description: 'All access except system configuration',
      permissions: this.getAllPermissions().filter((p) => !p.includes('M12')),
    },
    PROPERTY_MANAGER: {
      name: 'Property Manager',
      description: 'Property and operations management',
      permissions: [
        ...this.getModulePermissions('M1', [PermissionType.READ, PermissionType.WRITE]),
        ...this.getModulePermissions('M2', [PermissionType.READ, PermissionType.WRITE]),
        ...this.getModulePermissions('M3', [PermissionType.READ, PermissionType.WRITE]),
        ...this.getModulePermissions('M4', [PermissionType.READ, PermissionType.WRITE]),
        ...this.getModulePermissions('M5', [PermissionType.READ, PermissionType.WRITE]),
        ...this.getModulePermissions('M9', [PermissionType.READ, PermissionType.WRITE]),
      ],
    },
    STAFF: {
      name: 'Staff',
      description: 'Basic operations access',
      permissions: [
        ...this.getModulePermissions('M1', [PermissionType.READ, PermissionType.WRITE]),
        ...this.getModulePermissions('M2', [PermissionType.READ]),
        ...this.getModulePermissions('M3', [PermissionType.READ]),
        ...this.getModulePermissions('M7', [PermissionType.READ, PermissionType.WRITE]),
      ],
    },
    GUEST: {
      name: 'Guest',
      description: 'Read-only basic access',
      permissions: [
        ...this.getModulePermissions('M1', [PermissionType.READ]),
        ...this.getModulePermissions('M2', [PermissionType.READ]),
      ],
    },
  };

  /**
   * Generate all permissions for all modules
   */
  private getAllPermissions(): PermissionString[] {
    const permissions: PermissionString[] = [];
    const modules = Object.values(ModuleType);

    for (const module of modules) {
      for (const action of Object.values(PermissionType)) {
        permissions.push(`${module}:${action}`);
      }
    }

    return permissions;
  }

  /**
   * Generate permissions for a specific module and actions
   */
  private getModulePermissions(module: string, actions: PermissionType[]): PermissionString[] {
    return actions.map((action) => `${module}:${action}`);
  }

  /**
   * Initialize system roles
   */
  async initializeSystemRoles() {
    try {
      for (const [key, role] of Object.entries(this.SYSTEM_ROLES)) {
        await prisma.role.upsert({
          where: { name: role.name },
          update: {
            permissions: role.permissions,
          },
          create: {
            name: role.name,
            description: role.description,
            permissions: role.permissions,
            isSystem: true,
          },
        });
      }
    } catch (error) {
      console.error('Failed to initialize system roles:', error);
    }
  }

  /**
   * Create a custom role
   */
  async createRole(input: CreateRoleInput) {
    try {
      // Check if role name already exists
      const existing = await prisma.role.findUnique({ where: { name: input.name } });
      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Role with this name already exists',
        });
      }

      return await prisma.role.create({
        data: {
          name: input.name,
          description: input.description,
          permissions: input.permissions,
          isSystem: false,
        },
        include: {
          userRoles: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
        },
      });
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to create role',
        cause: error,
      });
    }
  }

  /**
   * Update role
   */
  async updateRole(input: UpdateRoleInput) {
    try {
      const role = await prisma.role.findUnique({ where: { id: input.id } });
      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      if (role.isSystem) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Cannot modify system roles',
        });
      }

      return await prisma.role.update({
        where: { id: input.id },
        data: {
          name: input.name,
          description: input.description,
          permissions: input.permissions,
        },
        include: {
          userRoles: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
        },
      });
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to update role',
        cause: error,
      });
    }
  }

  /**
   * Delete role
   */
  async deleteRole(id: string) {
    try {
      const role = await prisma.role.findUnique({ where: { id } });
      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      if (role.isSystem) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Cannot delete system roles',
        });
      }

      // Check if role is in use
      const userCount = await prisma.userRole.count({ where: { roleId: id } });
      if (userCount > 0) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: `Cannot delete role that is assigned to ${userCount} users`,
        });
      }

      return await prisma.role.delete({ where: { id } });
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to delete role',
        cause: error,
      });
    }
  }

  /**
   * List all roles
   */
  async listRoles() {
    try {
      return await prisma.role.findMany({
        include: {
          userRoles: {
            select: { userId: true },
          },
        },
        orderBy: { name: 'asc' },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to list roles',
        cause: error,
      });
    }
  }

  /**
   * Get role by ID
   */
  async getRoleById(id: string) {
    try {
      const role = await prisma.role.findUnique({
        where: { id },
        include: {
          userRoles: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
        },
      });

      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      return role;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to retrieve role',
        cause: error,
      });
    }
  }

  /**
   * Assign role to user
   */
  async assignRoleToUser(input: AssignRoleInput) {
    try {
      return await prisma.userRole.create({
        data: {
          userId: input.userId,
          roleId: input.roleId,
          scope: input.scope || ScopeType.GLOBAL,
          scopeId: input.scopeId,
          grantedBy: input.grantedBy,
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
          role: { select: { id: true, name: true } },
        },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to assign role to user',
        cause: error,
      });
    }
  }

  /**
   * Revoke role from user
   */
  async revokeRoleFromUser(userId: string, roleId: string) {
    try {
      await prisma.userRole.deleteMany({
        where: { userId, roleId },
      });
      return { success: true };
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to revoke role from user',
        cause: error,
      });
    }
  }

  /**
   * Get user roles
   */
  async getUserRoles(userId: string) {
    try {
      return await prisma.userRole.findMany({
        where: { userId },
        include: {
          role: { select: { id: true, name: true, description: true, permissions: true } },
        },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to retrieve user roles',
        cause: error,
      });
    }
  }

  /**
   * Check if user has permission
   */
  async hasPermission(input: CheckPermissionInput): Promise<boolean> {
    try {
      // Get user roles
      const userRoles = await this.getUserRoles(input.userId);

      // Flatten all permissions from all roles
      const allPermissions = new Set<string>();
      for (const userRole of userRoles) {
        const permissions = userRole.role.permissions as string[];
        for (const perm of permissions) {
          allPermissions.add(perm);
        }
      }

      // Check if user has the required permission
      const requiredPermission = `${input.module}:${input.action}`;
      return allPermissions.has(requiredPermission);
    } catch (error) {
      console.error('Permission check failed:', error);
      return false;
    }
  }

  /**
   * List active sessions
   */
  async listActiveSessions(limit = 50) {
    try {
      return await prisma.session.findMany({
        where: { expires: { gt: new Date() } },
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to list active sessions',
        cause: error,
      });
    }
  }

  /**
   * Revoke session
   */
  async revokeSession(sessionId: string) {
    try {
      await prisma.session.delete({ where: { id: sessionId } });
      return { success: true };
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to revoke session',
        cause: error,
      });
    }
  }

  /**
   * Bulk assign roles
   */
  async bulkAssignRoles(userIds: string[], roleId: string, grantedBy: string) {
    try {
      const results = [];
      for (const userId of userIds) {
        const result = await this.assignRoleToUser({
          userId,
          roleId,
          grantedBy,
        });
        results.push(result);
      }
      return results;
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to bulk assign roles',
        cause: error,
      });
    }
  }
}

export const rbacService = new RBACService();
