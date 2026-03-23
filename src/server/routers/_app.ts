import { router } from '@/server/trpc';
import { propertyRouter } from './property';
import { bookingRouter } from './booking';
import { reviewRouter } from './review';

export const appRouter = router({
  property: propertyRouter,
  booking: bookingRouter,
  review: reviewRouter,
});

export type AppRouter = typeof appRouter;
