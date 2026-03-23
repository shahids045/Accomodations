import { router, publicProcedure, protectedProcedure } from '@/server/trpc';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const reviewRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        propertyId: z.string(),
        rating: z.number().min(1).max(5),
        comment: z.string().min(10).max(1000),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const review = await prisma.review.create({
        data: {
          userId: ctx.session.user.id,
          propertyId: input.propertyId,
          rating: input.rating,
          comment: input.comment,
        },
      });
      return review;
    }),

  list: publicProcedure
    .input(
      z.object({
        propertyId: z.string(),
        skip: z.number().optional().default(0),
        take: z.number().optional().default(10),
      }),
    )
    .query(async ({ input }) => {
      const reviews = await prisma.review.findMany({
        where: { propertyId: input.propertyId },
        skip: input.skip,
        take: input.take,
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return reviews;
    }),
});
