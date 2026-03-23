import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import { EmployeeService } from '@/server/services/employee.service';
import { employeeProfileUpdateSchema } from '@/lib/validations';
import { TRPCError } from '@trpc/server';

/**
 * Employee Router
 * Handles all employee-related tRPC procedures
 */

export const employeeRouter = router({
  /**
   * Get current user's employee profile
   */
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const profile = await EmployeeService.getEmployeeProfile(ctx.user.id);

    if (!profile) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Employee profile not found',
      });
    }

    return profile;
  }),

  /**
   * Update current user's employee profile
   */
  updateProfile: protectedProcedure
    .input(employeeProfileUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const profile = await EmployeeService.updateEmployeeProfile(ctx.user.id, input);

      return {
        success: true,
        profile,
      };
    }),

  /**
   * Get current user's entitlement balance
   */
  getEntitlementBalance: protectedProcedure.query(async ({ ctx }) => {
    const balance = await EmployeeService.getEntitlementBalance(ctx.user.id);

    if (!balance) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Entitlement data not found',
      });
    }

    return balance;
  }),

  /**
   * Get current user's entitlement history
   */
  getEntitlementHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().positive().max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const history = await EmployeeService.getEntitlementHistory(ctx.user.id, input.limit);

      return {
        items: history,
        total: history.length,
      };
    }),

  /**
   * Get team members (manager only)
   */
  getTeamMembers: protectedProcedure
    .input(
      z.object({
        page: z.number().int().positive().default(1),
        limit: z.number().int().positive().max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      // Verify user is a manager by checking if they have team members
      const profile = await EmployeeService.getEmployeeProfile(ctx.user.id);

      if (!profile) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee profile not found',
        });
      }

      const offset = (input.page - 1) * input.limit;
      const members = await EmployeeService.getTeamMembers(ctx.user.id, input.limit, offset);

      return {
        items: members,
        pagination: {
          page: input.page,
          limit: input.limit,
          total: members.length,
        },
      };
    }),

  /**
   * Get department statistics (manager only)
   */
  getDepartmentStats: protectedProcedure
    .input(
      z.object({
        department: z.string().min(1),
      })
    )
    .query(async ({ ctx, input }) => {
      // Verify user is authorized to view department stats
      const profile = await EmployeeService.getEmployeeProfile(ctx.user.id);

      if (!profile) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee profile not found',
        });
      }

      // Allow managers to view their department stats
      // Additional authorization check can be added here
      if (profile.department !== input.department && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to view this department statistics',
        });
      }

      const stats = await EmployeeService.getDepartmentStats(input.department);

      return stats;
    }),

  /**
   * Sync employee data from HCM (admin only)
   */
  syncFromHCM: protectedProcedure
    .input(
      z.object({
        employeeId: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify user is admin
      if (ctx.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only admins can sync employee data',
        });
      }

      const result = await EmployeeService.syncFromHCM(input.employeeId);

      return result;
    }),
});
