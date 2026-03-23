import { initTRPC } from '@trpc/server';
import { CreateNextContextOptions } from '@trpc/server/adapters/next';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/lib/auth';

export const createContext = async (opts: CreateNextContextOptions) => {
  const session = await getServerSession(authConfig);
  return {
    session,
    req: opts.req,
    res: opts.res,
  };
};

type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ next, ctx }) => {
  if (!ctx.session) {
    throw new Error('Unauthorized');
  }
  return next({
    ctx: {
      session: ctx.session,
    },
  });
});
