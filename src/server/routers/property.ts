import { router, publicProcedure } from '@/server/trpc';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const propertyRouter = router({
  list: publicProcedure
    .input(
      z.object({
        skip: z.number().optional().default(0),
        take: z.number().optional().default(10),
        city: z.string().optional(),
      }),
    )
    .query(async ({ input }) => {
      const properties = await prisma.property.findMany({
        where: input.city ? { city: { contains: input.city, mode: 'insensitive' } } : {},
        skip: input.skip,
        take: input.take,
        orderBy: { createdAt: 'desc' },
      });
      return properties;
    }),

  getById: publicProcedure
    .input(z.string())
    .query(async ({ input }) => {
      const property = await prisma.property.findUnique({
        where: { id: input },
        include: {
          rooms: true,
          reviews: {
            include: { user: true },
          },
          owner: { select: { id: true, name: true, email: true } },
        },
      });
      return property;
    }),

  search: publicProcedure
    .input(
      z.object({
        query: z.string(),
        limit: z.number().optional().default(20),
      }),
    )
    .query(async ({ input }) => {
      const results = await prisma.property.findMany({
        where: {
          OR: [
            { name: { contains: input.query, mode: 'insensitive' } },
            { city: { contains: input.query, mode: 'insensitive' } },
            { country: { contains: input.query, mode: 'insensitive' } },
          ],
        },
        take: input.limit,
      });
      return results;
    }),
});
