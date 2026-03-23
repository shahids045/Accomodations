import { router } from '@/server/trpc';
import { propertyRouter } from './property';
import { bookingRouter } from './booking';
import { reviewRouter } from './review';
import { employeeRouter } from './employee';
import { guestRouter } from './guest';
import { notificationRouter } from './notification';
import { maintenanceRouter } from './maintenance';
import { securityRouter } from './security';
import { messagingRouter } from './messaging';
import { financialRouter } from './financial';
import { reportingRouter } from './reporting';
import { clubhouseRouter } from './clubhouse';
import { complianceRouter } from './compliance';
import { adminRouter } from './admin';
import { integrationRouter } from './integration';

export const appRouter = router({
  property: propertyRouter,
  booking: bookingRouter,
  review: reviewRouter,
  employee: employeeRouter,
  guest: guestRouter,
  notification: notificationRouter,
  maintenance: maintenanceRouter,
  security: securityRouter,
  messaging: messagingRouter,
  financial: financialRouter,
  reporting: reportingRouter,
  clubhouse: clubhouseRouter,
  compliance: complianceRouter,
  admin: adminRouter,
  integration: integrationRouter,
});

export type AppRouter = typeof appRouter;
