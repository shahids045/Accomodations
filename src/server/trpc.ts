import { initTRPC, TRPCError } from '@trpc/server';
import { CreateNextContextOptions } from '@trpc/server/adapters/next';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { USER_ROLES, ROLE_HIERARCHY } from '@/lib/constants';
import { ZodError } from 'zod';

// ============================================================================
// Context Creation
// ============================================================================

export const createContext = async (opts: CreateNextContextOptions) => {
  const session = await getServerSession(authConfig);

  return {
    session,
    prisma,
    req: opts.req,
    res: opts.res,
  };
};

type Context = Awaited<ReturnType<typeof createContext>>;

// ============================================================================
// tRPC Initialization
// ============================================================================

const t = initTRPC.context<Context>().create({
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

// ============================================================================
// Middleware
// ============================================================================

/**
 * Middleware to log all procedure calls in development
 */
const loggerMiddleware = t.middleware(async ({ path, type, next }) => {
  const start = Date.now();
  const result = await next();
  const duration = Date.now() - start;

  if (process.env.NODE_ENV === 'development') {
    console.log(`[tRPC ${type}] ${path} took ${duration}ms`);
  }

  return result;
});

// ============================================================================
// Procedure Creation
// ============================================================================

export const router = t.router;

/**
 * Public procedure - no authentication required
 */
export const publicProcedure = t.procedure.use(loggerMiddleware);

/**
 * Protected procedure - requires authenticated session
 */
export const protectedProcedure = t.procedure
  .use(loggerMiddleware)
  .use(({ next, ctx }) => {
    if (!ctx.session?.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'You must be logged in to perform this action',
      });
    }

    return next({
      ctx: {
        session: ctx.session,
        user: ctx.session.user,
      },
    });
  });

/**
 * Admin procedure - requires ADMIN role
 */
export const adminProcedure = protectedProcedure.use(({ next, ctx }) => {
  if (ctx.user?.role !== USER_ROLES.ADMIN) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'You do not have permission to perform this action',
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

/**
 * Owner procedure - requires PROPERTY_OWNER or ADMIN role
 */
export const ownerProcedure = protectedProcedure.use(({ next, ctx }) => {
  const requiredRoles = [USER_ROLES.PROPERTY_OWNER, USER_ROLES.ADMIN];
  if (!requiredRoles.includes(ctx.user?.role as string)) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'You must be a property owner to perform this action',
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

/**
 * Staff procedure - requires STAFF, PROPERTY_OWNER, or ADMIN role
 */
export const staffProcedure = protectedProcedure.use(({ next, ctx }) => {
  const requiredRoles = [
    USER_ROLES.STAFF,
    USER_ROLES.PROPERTY_OWNER,
    USER_ROLES.ADMIN,
  ];
  if (!requiredRoles.includes(ctx.user?.role as string)) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'You do not have permission to perform this action',
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});
