import { router, publicProcedure, protectedProcedure } from '@/server/trpc';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const bookingRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        roomId: z.string(),
        propertyId: z.string(),
        checkIn: z.date(),
        checkOut: z.date(),
        totalPrice: z.number(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const booking = await prisma.booking.create({
        data: {
          userId: ctx.session.user.id,
          roomId: input.roomId,
          propertyId: input.propertyId,
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          totalPrice: input.totalPrice,
          status: 'PENDING',
        },
      });
      return booking;
    }),

  list: protectedProcedure
    .input(
      z.object({
        skip: z.number().optional().default(0),
        take: z.number().optional().default(10),
      }),
    )
    .query(async ({ input, ctx }) => {
      const bookings = await prisma.booking.findMany({
        where: { userId: ctx.session.user.id },
        skip: input.skip,
        take: input.take,
        include: { room: true, property: true },
        orderBy: { createdAt: 'desc' },
      });
      return bookings;
    }),

  getById: protectedProcedure
    .input(z.string())
    .query(async ({ input, ctx }) => {
      const booking = await prisma.booking.findFirst({
        where: { id: input, userId: ctx.session.user.id },
        include: { room: true, property: true, payments: true },
      });
      return booking;
    }),

  cancel: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      const booking = await prisma.booking.findFirst({
        where: { id: input, userId: ctx.session.user.id },
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      const updated = await prisma.booking.update({
        where: { id: input },
        data: { status: 'CANCELLED' },
      });
      return updated;
    }),
});
