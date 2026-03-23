/**
 * Booking tRPC Router
 *
 * Comprehensive booking management endpoints including:
 * - Booking CRUD operations
 * - Availability checking and calendars
 * - Waitlist management
 * - Multi-level approval workflows
 */

import { router, protectedProcedure } from '@/server/trpc';
import { z } from 'zod';
import { bookingService } from '@/server/services/booking.service';
import { approvalService } from '@/server/services/approval.service';
import { TRPCError } from '@trpc/server';

/**
 * Booking filter schema
 */
const bookingFilterSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  userId: z.string().optional(),
  propertyId: z.string().optional(),
  status: z.string().optional(),
  bookingType: z.string().optional(),
  checkInAfter: z.coerce.date().optional(),
  checkInBefore: z.coerce.date().optional(),
});

/**
 * Create booking schema
 */
const createBookingSchema = z
  .object({
    roomId: z.string().cuid('Invalid room ID'),
    propertyId: z.string().cuid('Invalid property ID'),
    checkIn: z.coerce.date(),
    checkOut: z.coerce.date(),
    bookingType: z.enum(['STANDARD', 'FAM_TRIP', 'VIP', 'EMERGENCY']).default('STANDARD'),
    specialRequests: z.string().max(500).optional(),
    totalPrice: z.number().positive('Price must be positive'),
  })
  .refine(
    (data) => data.checkOut > data.checkIn,
    'Check-out date must be after check-in date'
  );

/**
 * Availability check schema
 */
const checkAvailabilitySchema = z.object({
  roomId: z.string().cuid('Invalid room ID'),
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
});

/**
 * Calendar view schema
 */
const getCalendarSchema = z.object({
  propertyId: z.string().cuid('Invalid property ID'),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

/**
 * Waitlist schema
 */
const addWaitlistSchema = z.object({
  propertyId: z.string().cuid('Invalid property ID'),
  checkInDesired: z.coerce.date(),
  checkOutDesired: z.coerce.date(),
});

/**
 * Cancel booking schema
 */
const cancelBookingSchema = z.object({
  bookingId: z.string().cuid('Invalid booking ID'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
});

/**
 * Approval action schemas
 */
const submitApprovalSchema = z.object({
  bookingId: z.string().cuid('Invalid booking ID'),
});

const approveBookingSchema = z.object({
  bookingId: z.string().cuid('Invalid booking ID'),
  level: z.number().int().min(1).max(3),
  comments: z.string().optional(),
});

const rejectBookingSchema = z.object({
  bookingId: z.string().cuid('Invalid booking ID'),
  level: z.number().int().min(1).max(3),
  reason: z.string().min(10, 'Rejection reason must be at least 10 characters'),
});

/**
 * Booking Router
 */
export const bookingRouter = router({
  // ========================================================================
  // BOOKING CRUD OPERATIONS
  // ========================================================================

  /**
   * Create a new booking
   */
  create: protectedProcedure
    .input(createBookingSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const booking = await bookingService.createBooking({
          userId: ctx.session.user.id,
          ...input,
        });

        return {
          success: true,
          booking,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to create booking';
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message,
        });
      }
    }),

  /**
   * Get booking by ID
   */
  getById: protectedProcedure
    .input(z.object({ id: z.string().cuid('Invalid booking ID') }))
    .query(async ({ input, ctx }) => {
      const booking = await bookingService.getBookingById(input.id);

      if (!booking) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Booking not found',
        });
      }

      // Check authorization (user can view own bookings or staff/admin can view all)
      if (
        booking.userId !== ctx.session.user.id &&
        !['ADMIN', 'STAFF'].includes(ctx.session.user.role || '')
      ) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to view this booking',
        });
      }

      return booking;
    }),

  /**
   * List bookings with filters
   */
  list: protectedProcedure
    .input(bookingFilterSchema)
    .query(async ({ input, ctx }) => {
      // Regular users can only see their own bookings
      const userId = ['ADMIN', 'STAFF'].includes(ctx.session.user.role || '')
        ? input.userId
        : ctx.session.user.id;

      const result = await bookingService.listBookings({
        ...input,
        userId,
      });

      return result;
    }),

  /**
   * Update booking status
   */
  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.string().cuid('Invalid booking ID'),
        status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED']),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const booking = await bookingService.getBookingById(input.id);

      if (!booking) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Booking not found',
        });
      }

      // Only staff/admin can update status directly
      if (!['ADMIN', 'STAFF'].includes(ctx.session.user.role || '')) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only staff can update booking status',
        });
      }

      const updated = await bookingService.updateBookingStatus(input.id, input.status);

      return {
        success: true,
        booking: updated,
      };
    }),

  /**
   * Cancel booking with refund calculation
   */
  cancel: protectedProcedure
    .input(cancelBookingSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const booking = await bookingService.getBookingById(input.bookingId);

        if (!booking) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Booking not found',
          });
        }

        // Check authorization
        if (
          booking.userId !== ctx.session.user.id &&
          !['ADMIN', 'STAFF'].includes(ctx.session.user.role || '')
        ) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You do not have permission to cancel this booking',
          });
        }

        const cancelled = await bookingService.cancelBooking(input.bookingId, input.reason);

        return {
          success: true,
          booking: cancelled,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to cancel booking';
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message,
        });
      }
    }),

  // ========================================================================
  // AVAILABILITY & CALENDAR
  // ========================================================================

  /**
   * Check room availability for date range
   */
  checkAvailability: protectedProcedure
    .input(checkAvailabilitySchema)
    .query(async ({ input }) => {
      const availability = await bookingService.checkAvailability(
        input.roomId,
        input.checkIn,
        input.checkOut
      );

      return availability;
    }),

  /**
   * Get calendar view of bookings for property
   */
  getCalendar: protectedProcedure
    .input(getCalendarSchema)
    .query(async ({ input }) => {
      const calendar = await bookingService.getBookingCalendar(
        input.propertyId,
        input.startDate,
        input.endDate
      );

      return {
        propertyId: input.propertyId,
        startDate: input.startDate,
        endDate: input.endDate,
        days: calendar,
      };
    }),

  // ========================================================================
  // WAITLIST MANAGEMENT
  // ========================================================================

  /**
   * Get user's waitlist position
   */
  waitlist: router({
    getPosition: protectedProcedure
      .input(z.object({ propertyId: z.string().cuid('Invalid property ID') }))
      .query(async ({ input, ctx }) => {
        const position = await bookingService.getWaitlistPosition(
          ctx.session.user.id,
          input.propertyId
        );

        return position;
      }),

    /**
     * Add user to waitlist
     */
    add: protectedProcedure
      .input(addWaitlistSchema)
      .mutation(async ({ input, ctx }) => {
        try {
          const entry = await bookingService.addToWaitlist(
            ctx.session.user.id,
            input.propertyId,
            input.checkInDesired,
            input.checkOutDesired
          );

          return {
            success: true,
            entry,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to add to waitlist';
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message,
          });
        }
      }),

    /**
     * Process waitlist for room (admin only)
     */
    process: protectedProcedure
      .input(z.object({ roomId: z.string().cuid('Invalid room ID') }))
      .mutation(async ({ input, ctx }) => {
        // Admin only
        if (ctx.session.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only administrators can process waitlist',
          });
        }

        try {
          await bookingService.processWaitlist(input.roomId);

          return {
            success: true,
            message: 'Waitlist processed successfully',
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to process waitlist';
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message,
          });
        }
      }),
  }),

  // ========================================================================
  // APPROVAL WORKFLOWS
  // ========================================================================

  approval: router({
    /**
     * Submit booking for approval
     */
    submit: protectedProcedure
      .input(submitApprovalSchema)
      .mutation(async ({ input, ctx }) => {
        try {
          const result = await approvalService.submitForApproval({
            bookingId: input.bookingId,
            submittedBy: ctx.session.user.id,
          });

          return {
            success: true,
            ...result,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to submit for approval';
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message,
          });
        }
      }),

    /**
     * Approve booking at specific level
     */
    approve: protectedProcedure
      .input(approveBookingSchema)
      .mutation(async ({ input, ctx }) => {
        try {
          const approval = await approvalService.approveBooking({
            bookingId: input.bookingId,
            approverId: ctx.session.user.id,
            level: input.level,
            comments: input.comments,
          });

          return {
            success: true,
            approval,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to approve booking';
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message,
          });
        }
      }),

    /**
     * Reject booking at specific level
     */
    reject: protectedProcedure
      .input(rejectBookingSchema)
      .mutation(async ({ input, ctx }) => {
        try {
          const approval = await approvalService.rejectBooking({
            bookingId: input.bookingId,
            approverId: ctx.session.user.id,
            level: input.level,
            comments: input.reason,
          });

          return {
            success: true,
            approval,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to reject booking';
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message,
          });
        }
      }),

    /**
     * Get approval queue for current user
     */
    queue: protectedProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().positive().max(100).default(20),
          status: z.string().optional(),
          level: z.number().int().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const queue = await approvalService.getApprovalQueue(ctx.session.user.id, {
          ...input,
        });

        return queue;
      }),

    /**
     * Get approval history for booking
     */
    history: protectedProcedure
      .input(z.object({ bookingId: z.string().cuid('Invalid booking ID') }))
      .query(async ({ input }) => {
        const history = await approvalService.getApprovalHistory(input.bookingId);

        return {
          bookingId: input.bookingId,
          history,
        };
      }),

    /**
     * Escalate approval if timeout exceeded
     */
    escalate: protectedProcedure
      .input(z.object({ bookingId: z.string().cuid('Invalid booking ID') }))
      .mutation(async ({ input, ctx }) => {
        // Admin only
        if (ctx.session.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only administrators can escalate approvals',
          });
        }

        try {
          const result = await approvalService.escalateApproval(input.bookingId);

          return {
            success: true,
            nextApproval: result,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to escalate approval';
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message,
          });
        }
      }),
  }),
});
