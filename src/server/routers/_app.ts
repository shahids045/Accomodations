import { router } from '@/server/trpc';
import { propertyRouter } from './property';
import { bookingRouter } from './booking';
import { reviewRouter } from './review';
import { employeeRouter } from './employee';
import { guestRouter } from './guest';
import { notificationRouter } from './notification';

export const appRouter = router({
  property: propertyRouter,
  booking: bookingRouter,
  review: reviewRouter,
  employee: employeeRouter,
  guest: guestRouter,
  notification: notificationRouter,
});

export type AppRouter = typeof appRouter;
