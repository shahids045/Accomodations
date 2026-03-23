import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import { AmenityService } from '@/server/services/amenity.service';
import { MembershipService } from '@/server/services/membership.service';
import { TRPCError } from '@trpc/server';
import { AmenityType, MembershipType, MembershipStatus } from '@prisma/client';

/**
 * Clubhouse Router
 * Handles amenities and memberships operations
 */

export const clubhouseRouter = router({
  // ============================================================================
  // AMENITY OPERATIONS
  // ============================================================================

  /**
   * Create amenity (admin only)
   */
  amenity: router({
    create: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2(),
          name: z.string().min(1).max(100),
          type: z.nativeEnum(AmenityType),
          description: z.string().max(1000).optional(),
          capacity: z.number().int().positive().optional(),
          operatingHours: z
            .object({
              openTime: z.string().regex(/^\d{2}:\d{2}$/),
              closeTime: z.string().regex(/^\d{2}:\d{2}$/),
              closedDays: z.array(z.number().int().min(0).max(6)).optional(),
            })
            .optional(),
          pricing: z
            .object({
              type: z.enum(['per_hour', 'per_session', 'included_in_membership']),
              price: z.number().positive().optional(),
              currency: z.string().length(3).optional(),
              sessionDuration: z.number().positive().optional(),
            })
            .optional(),
          photos: z.array(z.string().url()).optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const amenity = await AmenityService.createAmenity(input.propertyId, {
            name: input.name,
            type: input.type,
            description: input.description,
            capacity: input.capacity,
            operatingHours: input.operatingHours,
            pricing: input.pricing,
            photos: input.photos,
          });

          return {
            success: true,
            amenity,
          };
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create amenity',
          });
        }
      }),

    /**
     * Update amenity
     */
    update: protectedProcedure
      .input(
        z.object({
          id: z.string().cuid2(),
          name: z.string().min(1).max(100).optional(),
          description: z.string().max(1000).optional(),
          capacity: z.number().int().positive().optional(),
          operatingHours: z
            .object({
              openTime: z.string().regex(/^\d{2}:\d{2}$/),
              closeTime: z.string().regex(/^\d{2}:\d{2}$/),
              closedDays: z.array(z.number().int().min(0).max(6)).optional(),
            })
            .optional(),
          pricing: z
            .object({
              type: z.enum(['per_hour', 'per_session', 'included_in_membership']),
              price: z.number().positive().optional(),
              currency: z.string().length(3).optional(),
              sessionDuration: z.number().positive().optional(),
            })
            .optional(),
          photos: z.array(z.string().url()).optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        try {
          const amenity = await AmenityService.updateAmenity(id, data);
          return {
            success: true,
            amenity,
          };
        } catch (error) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Amenity not found',
          });
        }
      }),

    /**
     * Get amenity by ID
     */
    getById: protectedProcedure
      .input(z.object({ id: z.string().cuid2() }))
      .query(async ({ input }) => {
        const amenity = await AmenityService.getAmenityById(input.id);
        if (!amenity) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Amenity not found',
          });
        }
        return amenity;
      }),

    /**
     * List amenities by property
     */
    list: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2(),
          type: z.nativeEnum(AmenityType).optional(),
          isActive: z.boolean().optional(),
          limit: z.number().int().positive().max(100).default(50),
          offset: z.number().int().nonnegative().default(0),
        })
      )
      .query(async ({ input }) => {
        const amenities = await AmenityService.listAmenities(input.propertyId, {
          type: input.type,
          isActive: input.isActive,
          limit: input.limit,
          offset: input.offset,
        });
        return { items: amenities, total: amenities.length };
      }),

    /**
     * Get available slots for a date
     */
    getAvailability: protectedProcedure
      .input(
        z.object({
          amenityId: z.string().cuid2(),
          date: z.coerce.date(),
          slotDuration: z.number().int().positive().default(60),
        })
      )
      .query(async ({ input }) => {
        const slots = await AmenityService.getAvailableSlots(
          input.amenityId,
          input.date,
          input.slotDuration
        );
        return { slots };
      }),

    /**
     * Book an amenity slot
     */
    bookSlot: protectedProcedure
      .input(
        z.object({
          amenityId: z.string().cuid2(),
          date: z.coerce.date(),
          startTime: z.string().regex(/^\d{2}:\d{2}$/),
          endTime: z.string().regex(/^\d{2}:\d{2}$/),
          guestCount: z.number().int().positive().default(1),
          specialRequests: z.string().max(500).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // Check membership eligibility
          const amenity = await AmenityService.getAmenityById(input.amenityId);
          if (!amenity) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Amenity not found',
            });
          }

          const eligibility = await MembershipService.canUserBookAmenity(
            ctx.user.id,
            amenity.type
          );

          if (!eligibility.eligible) {
            throw new TRPCError({
              code: 'FORBIDDEN',
              message: eligibility.reason || 'Not eligible to book this amenity',
            });
          }

          const booking = await AmenityService.bookSlot(input.amenityId, ctx.user.id, {
            date: input.date,
            startTime: input.startTime,
            endTime: input.endTime,
            guestCount: input.guestCount,
            specialRequests: input.specialRequests,
          });

          return {
            success: true,
            booking,
          };
        } catch (error) {
          if (error instanceof TRPCError) {
            throw error;
          }
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: (error as Error).message || 'Failed to book slot',
          });
        }
      }),

    /**
     * Cancel booking
     */
    cancelBooking: protectedProcedure
      .input(z.object({ bookingId: z.string().cuid2() }))
      .mutation(async ({ input }) => {
        try {
          const booking = await AmenityService.cancelBooking(input.bookingId);
          return {
            success: true,
            booking,
          };
        } catch (error) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Booking not found',
          });
        }
      }),

    /**
     * Get current user's bookings
     */
    getMyBookings: protectedProcedure.query(async ({ ctx }) => {
      const bookings = await AmenityService.getUserUpcomingBookings(ctx.user.id);
      return { items: bookings };
    }),

    /**
     * Get upcoming bookings
     */
    getUpcoming: protectedProcedure
      .input(
        z.object({
          days: z.number().int().positive().default(7),
        })
      )
      .query(async ({ ctx, input }) => {
        const bookings = await AmenityService.getUserUpcomingBookings(ctx.user.id);
        const now = new Date();
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + input.days);

        const filtered = bookings.filter((b) => b.date <= futureDate);
        return { items: filtered };
      }),

    /**
     * Get amenity statistics
     */
    getStats: protectedProcedure
      .input(z.object({ amenityId: z.string().cuid2() }))
      .query(async ({ input }) => {
        const stats = await AmenityService.getAmenityStats(input.amenityId);
        if (!stats) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Amenity not found',
          });
        }
        return stats;
      }),

    /**
     * Get popular amenities
     */
    getPopular: protectedProcedure
      .input(
        z.object({
          propertyId: z.string().cuid2().optional(),
          limit: z.number().int().positive().max(50).default(10),
        })
      )
      .query(async ({ input }) => {
        const amenities = await AmenityService.getPopularAmenities(input.propertyId, input.limit);
        return { items: amenities };
      }),
  }),

  // ============================================================================
  // MEMBERSHIP OPERATIONS
  // ============================================================================

  membership: router({
    /**
     * Create membership
     */
    create: protectedProcedure
      .input(
        z.object({
          membershipType: z.nativeEnum(MembershipType),
          durationMonths: z.number().int().positive().default(12),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          const membership = await MembershipService.createMembership(
            ctx.user.id,
            input.membershipType,
            new Date(),
            input.durationMonths
          );

          return {
            success: true,
            membership,
          };
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create membership',
          });
        }
      }),

    /**
     * Get current user's membership
     */
    getByUser: protectedProcedure.query(async ({ ctx }) => {
      const membership = await MembershipService.getUserMembership(ctx.user.id);
      if (!membership) {
        return null;
      }

      const status = MembershipService.getMembershipStatus(membership);
      const benefits = MembershipService.getBenefits(membership.membershipType);

      return {
        ...membership,
        status,
        benefits,
      };
    }),

    /**
     * Renew membership
     */
    renew: protectedProcedure
      .input(
        z.object({
          durationMonths: z.number().int().positive().default(12),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          const membership = await MembershipService.getUserMembership(ctx.user.id);
          if (!membership) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Membership not found',
            });
          }

          const renewed = await MembershipService.renewMembership(
            membership.id,
            input.durationMonths
          );

          return {
            success: true,
            membership: renewed,
          };
        } catch (error) {
          if (error instanceof TRPCError) {
            throw error;
          }
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to renew membership',
          });
        }
      }),

    /**
     * Suspend membership
     */
    suspend: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        const membership = await MembershipService.getUserMembership(ctx.user.id);
        if (!membership) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Membership not found',
          });
        }

        const suspended = await MembershipService.suspendMembership(membership.id);

        return {
          success: true,
          membership: suspended,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to suspend membership',
        });
      }
    }),

    /**
     * List memberships (admin)
     */
    list: protectedProcedure
      .input(
        z.object({
          status: z.nativeEnum(MembershipStatus).optional(),
          membershipType: z.nativeEnum(MembershipType).optional(),
          limit: z.number().int().positive().max(100).default(50),
          offset: z.number().int().nonnegative().default(0),
        })
      )
      .query(async ({ input }) => {
        const memberships = await MembershipService.listMemberships({
          status: input.status,
          membershipType: input.membershipType,
          limit: input.limit,
          offset: input.offset,
        });
        return { items: memberships };
      }),

    /**
     * Get membership statistics
     */
    stats: protectedProcedure.query(async () => {
      const stats = await MembershipService.getMembershipStats();
      const annualRevenue = await MembershipService.getAnnualRevenue();
      const monthlyRevenue = await MembershipService.getMonthlyRevenue();

      return {
        ...stats,
        annualRevenue,
        monthlyRevenue,
      };
    }),

    /**
     * Check eligibility for amenity
     */
    checkEligibility: protectedProcedure
      .input(
        z.object({
          amenityType: z.nativeEnum(AmenityType),
        })
      )
      .query(async ({ ctx, input }) => {
        const eligibility = await MembershipService.canUserBookAmenity(
          ctx.user.id,
          input.amenityType
        );
        return eligibility;
      }),

    /**
     * Get benefits by membership type
     */
    getBenefits: protectedProcedure
      .input(
        z.object({
          membershipType: z.nativeEnum(MembershipType),
        })
      )
      .query(async ({ input }) => {
        return MembershipService.getBenefits(input.membershipType);
      }),

    /**
     * Get expiring memberships (admin)
     */
    getExpiring: protectedProcedure
      .input(
        z.object({
          daysUntilExpiry: z.number().int().positive().default(30),
        })
      )
      .query(async ({ input }) => {
        const memberships = await MembershipService.getExpiringMemberships(
          input.daysUntilExpiry
        );
        return { items: memberships };
      }),
  }),
});
