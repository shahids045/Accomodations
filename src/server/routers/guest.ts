import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import { GuestService } from '@/server/services/guest.service';
import { guestProfileUpdateSchema } from '@/lib/validations';
import { TRPCError } from '@trpc/server';

/**
 * Guest Router
 * Handles all guest-related tRPC procedures
 */

export const guestRouter = router({
  /**
   * Get current user's guest profile
   */
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const profile = await GuestService.getGuestProfile(ctx.user.id);

    if (!profile) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Guest profile not found',
      });
    }

    return profile;
  }),

  /**
   * Update current user's guest profile preferences
   */
  updateProfile: protectedProcedure
    .input(guestProfileUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const profile = await GuestService.updateGuestProfile(ctx.user.id, input);

      return {
        success: true,
        profile,
      };
    }),

  /**
   * Get stay history for current user
   */
  getStayHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().positive().max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const history = await GuestService.getStayHistory(ctx.user.id, input.limit);

      return {
        items: history,
        total: history.length,
      };
    }),

  /**
   * Get loyalty points balance and tier
   */
  getLoyaltyPoints: protectedProcedure.query(async ({ ctx }) => {
    const loyalty = await GuestService.getLoyaltyPoints(ctx.user.id);

    if (!loyalty) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Guest profile not found',
      });
    }

    return loyalty;
  }),

  /**
   * Add loyalty points (admin/system only)
   */
  addLoyaltyPoints: protectedProcedure
    .input(
      z.object({
        userId: z.string().cuid2(),
        points: z.number().int().positive(),
        reason: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only allow self or admin
      if (ctx.user.id !== input.userId && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to add loyalty points',
        });
      }

      const result = await GuestService.addLoyaltyPoints(
        input.userId,
        input.points,
        input.reason
      );

      return result;
    }),
});
