# Module M2: Guest & Employee Portal - Quick Start Guide

## Overview
Module M2 is a complete Guest & Employee Portal system with profiles, entitlements, loyalties, and notifications.

## Quick Integration Checklist

### 1. Verify Database Setup
```bash
# Run Prisma migrations if needed
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
```

### 2. Test tRPC Endpoints
```bash
# Start dev server
npm run dev

# Visit http://localhost:3000/api/trpc in browser
# Try these procedures (when authenticated):
- employee.getProfile
- guest.getProfile
- notification.list
- notification.getUnreadCount
```

### 3. Add NotificationBell to Header
In your header/navigation component:
```typescript
import { NotificationBell } from '@/components/notifications/NotificationBell';

export function Header() {
  return (
    <div className="flex gap-4">
      <NotificationBell />
      {/* other header items */}
    </div>
  );
}
```

### 4. Add Navigation Links
In your sidebar/navigation:
```typescript
const navLinks = [
  { href: '/profile', label: 'My Profile' },
  { href: '/profile/entitlements', label: 'Entitlements' },
  { href: '/team', label: 'Team' }, // Managers only
  { href: '/notifications', label: 'Notifications' },
];
```

### 5. Create Test Data (Optional)
```typescript
// Create an employee profile for testing
const employee = await prisma.employeeProfile.create({
  data: {
    userId: 'user123',
    employeeId: 'EMP001',
    department: 'Engineering',
    gradeLevel: 'Senior',
    yearsOfService: 5,
    entitlementBalance: 20,
    entitlementUsed: 5,
    managerId: 'user456',
    isActive: true,
  },
});

// Create a guest profile
const guest = await prisma.guestProfile.create({
  data: {
    userId: 'user123',
    dietaryRequirements: 'Vegetarian',
    accessibilityNeeds: 'Wheelchair access',
    loyaltyPoints: 500,
    visitHistory: 3,
  },
});

// Create a test notification
const notification = await prisma.notification.create({
  data: {
    userId: 'user123',
    type: 'BOOKING_CONFIRMATION',
    title: 'Booking Confirmed',
    message: 'Your accommodation booking has been confirmed.',
    actionUrl: '/bookings/123',
  },
});
```

## API Usage Examples

### Employee API
```typescript
// In a client component
const { data: profile } = trpc.employee.getProfile.useQuery();
const { data: balance } = trpc.employee.getEntitlementBalance.useQuery();
const { data: team } = trpc.employee.getTeamMembers.useQuery({ page: 1, limit: 20 });
const { data: stats } = trpc.employee.getDepartmentStats.useQuery({
  department: 'Engineering'
});

// Mutations
const updateMutation = trpc.employee.updateProfile.useMutation();
await updateMutation.mutateAsync({
  department: 'Sales',
  gradeLevel: 'Principal'
});
```

### Guest API
```typescript
// Queries
const { data: profile } = trpc.guest.getProfile.useQuery();
const { data: history } = trpc.guest.getStayHistory.useQuery({ limit: 50 });
const { data: loyalty } = trpc.guest.getLoyaltyPoints.useQuery();

// Mutations
const updateMutation = trpc.guest.updateProfile.useMutation();
await updateMutation.mutateAsync({
  dietaryRequirements: 'Vegetarian, Gluten-free',
  accessibilityNeeds: 'Ground floor room'
});

const pointsMutation = trpc.guest.addLoyaltyPoints.useMutation();
await pointsMutation.mutateAsync({
  userId: 'user123',
  points: 100,
  reason: 'Booking completion'
});
```

### Notification API
```typescript
// Queries
const { data: notifications } = trpc.notification.list.useQuery({
  page: 1,
  limit: 20,
  type: 'BOOKING_CONFIRMATION',
  isRead: false
});
const { data: count } = trpc.notification.getUnreadCount.useQuery();

// Mutations
const markMutation = trpc.notification.markAsRead.useMutation();
await markMutation.mutateAsync({ notificationId: 'notif123' });

const markAllMutation = trpc.notification.markAllAsRead.useMutation();
await markAllMutation.mutateAsync();

const deleteMutation = trpc.notification.delete.useMutation();
await deleteMutation.mutateAsync({ notificationId: 'notif123' });
```

## Page Routes

| Route | Purpose | Auth Level |
|-------|---------|-----------|
| `/profile` | User profile management | Authenticated |
| `/profile/entitlements` | Entitlement tracker (Employees) | Authenticated |
| `/team` | Team management dashboard | Manager+ |
| `/notifications` | Notification center | Authenticated |

## Component Usage

### ProfileCard
```typescript
<ProfileCard
  user={user}
  employeeProfile={employee}
  guestProfile={guest}
  isEditing={false}
/>
```

### EntitlementMeter
```typescript
<EntitlementMeter
  used={5}
  available={20}
  total={25}
  size="large"
/>
```

### NotificationItem
```typescript
<NotificationItem
  notification={notification}
  onMarkAsRead={() => markAsRead()}
  onDelete={() => deleteNotification()}
/>
```

### TeamMemberCard
```typescript
<TeamMemberCard
  member={member}
  onSelect={(memberId) => navigate(`/team/${memberId}`)}
/>
```

## Authorization Rules

### Employee Router
- `getProfile`: User + employees only
- `updateProfile`: User + employees only
- `getTeamMembers`: Managers only
- `getDepartmentStats`: Managers + admins
- `syncFromHCM`: Admins only

### Guest Router
- `getProfile`: User + guests only
- `updateProfile`: User + guests only
- `getLoyaltyPoints`: User + guests only
- `addLoyaltyPoints`: Self or admin

### Notification Router
- `list`: User's own notifications
- `markAsRead`: Own notification only
- `markAllAsRead`: User's own
- `delete`: Own notification only
- `create`: Admin only
- `getUnreadCount`: User's own

## Database Indexes
The following database queries are optimized with indexes:
- Notifications by userId and createdAt
- Employees by department and isActive
- Bookings by userId and status
- Guest profiles by userId

## Estimated Time to Integrate
- Add NotificationBell to header: 5 minutes
- Add navigation links: 5 minutes
- Test with dev database: 10 minutes
- Create test data: 5 minutes
- **Total: ~25 minutes**

## Common Customizations

### Change Notification Refetch Interval
In `NotificationBell.tsx`, update:
```typescript
refetchInterval: 60000 // 1 minute instead of 30 seconds
```

### Change Page Limits
In routers, update the `limit` validation:
```typescript
limit: z.number().int().positive().max(200).default(50) // New default 50
```

### Add More Notification Types
1. Add to Prisma enum `NotificationType`
2. Update validation in `notificationCreateSchema`
3. Add color case to `getTypeColor()` in `NotificationItem`

### Customize Entitlement Calculation
In `EntitlementMeter.tsx`, update the SVG radius/dimensions or in `EmployeeService`, update `getEntitlementBalance()` logic.

## Troubleshooting

### "Employee profile not found"
- Ensure employee has an `EmployeeProfile` record in database
- Check that `userId` matches the authenticated user

### "You do not have permission"
- Verify user's role (manager/admin) for authorization checks
- Check authorization middleware in router procedures

### Notifications not appearing
- Ensure notifications exist in database for the user
- Check `userId` field matches authenticated user
- Verify notification `createdAt` timestamp is correct

### Team members not showing
- User must have `EmployeeProfile` with manager role
- Check `managerId` field points to current user
- Verify team members have `isActive: true`

## Production Checklist

Before deploying to production:

- [ ] Test all tRPC endpoints are working
- [ ] Verify authorization rules are correct
- [ ] Test notification creation on booking events
- [ ] Set up HCM sync job (cronjob or scheduler)
- [ ] Configure push notification service
- [ ] Audit database indexes for performance
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Test all pagination edge cases
- [ ] Verify avatar image handling
- [ ] Load test notification queries

## Support & Maintenance

### Regular Maintenance Tasks
1. **Clean old notifications** - Run cleanup job weekly
   ```typescript
   await NotificationService.cleanupOldNotifications(90); // Keep 90 days
   ```

2. **Sync HCM data** - Run daily/weekly
   ```typescript
   await EmployeeService.syncFromHCM(employeeId);
   ```

3. **Monitor performance** - Check query times
   ```sql
   EXPLAIN ANALYZE SELECT * FROM "Notification" WHERE "userId" = '...' ORDER BY "createdAt" DESC LIMIT 20;
   ```

## Next Phase Recommendations

After M2 is stable:
1. Implement push notifications
2. Add email notifications
3. Create admin dashboard for stats
4. Implement loyalty point rules engine
5. Add team member performance analytics
6. Create booking approval workflow
7. Add expense tracking for accommodations

---

**Module M2 is production-ready!** 🎉
