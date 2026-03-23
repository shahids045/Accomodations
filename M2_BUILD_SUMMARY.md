# Module M2: Guest & Employee Portal - Build Summary

## Overview
Successfully built a complete Guest & Employee Portal module for the AMS Next.js 15 application with service layers, tRPC routers, validation schemas, frontend pages, and reusable components.

## Project Structure

### 1. Service Layer (Backend Business Logic)

#### `/src/server/services/employee.service.ts` (6.6 KB)
Core employee profile and entitlement management service.

**Key Methods:**
- `getEmployeeProfile(userId)` - Fetch full employee profile
- `updateEmployeeProfile(userId, data)` - Update profile fields
- `getEntitlementBalance(userId)` - Get current night entitlement remaining
- `getEntitlementHistory(userId, limit)` - Fetch booking history with nights used
- `syncFromHCM(employeeId)` - Stub for HCM system integration
- `getTeamMembers(managerId, limit, offset)` - List direct reports with pagination
- `getDepartmentStats(department)` - Utilization stats, averages, top utilizers

#### `/src/server/services/guest.service.ts` (4.6 KB)
Guest profile and loyalty program management service.

**Key Methods:**
- `getGuestProfile(userId)` - Fetch guest profile with preferences
- `updateGuestProfile(userId, data)` - Update preferences, dietary, accessibility needs
- `getStayHistory(userId, limit)` - Past bookings with reviews and ratings
- `getLoyaltyPoints(userId)` - Points balance, tier, and next tier progress
- `addLoyaltyPoints(userId, points, reason)` - Award points with reason tracking
- `incrementVisitCount(userId)` - Track guest visit frequency

#### `/src/server/services/notification.service.ts` (4.1 KB)
Notification creation, retrieval, and management service.

**Key Methods:**
- `createNotification(data)` - Create new notification with metadata
- `listNotifications(userId, filters)` - Paginated list with type/read filtering
- `markAsRead(notificationId)` - Mark single notification as read
- `markAllAsRead(userId)` - Bulk mark all as read for user
- `getUnreadCount(userId)` - Badge count for header bell icon
- `deleteNotification(notificationId)` - Remove notification
- `deleteNotifications(notificationIds)` - Bulk delete
- `cleanupOldNotifications(daysOld)` - Maintenance cleanup task

### 2. tRPC Routers (API Endpoints)

#### `/src/server/routers/employee.ts` (4.2 KB)
Protected employee procedures with manager authorization checks.

**Procedures:**
- `employee.getProfile` - Get current user's profile
- `employee.updateProfile` - Update profile fields (validated)
- `employee.getEntitlementBalance` - Current balance display
- `employee.getEntitlementHistory` - Booking history with pagination
- `employee.getTeamMembers` - Manager-only team member listing
- `employee.getDepartmentStats` - Manager-only department statistics
- `employee.syncFromHCM` - Admin-only HCM sync trigger

#### `/src/server/routers/guest.ts` (2.5 KB)
Protected guest procedures with self-service and admin authorization.

**Procedures:**
- `guest.getProfile` - Get guest profile
- `guest.updateProfile` - Update preferences (validated)
- `guest.getStayHistory` - Booking and review history
- `guest.getLoyaltyPoints` - Loyalty tier and points display
- `guest.addLoyaltyPoints` - Admin/self loyalty point awards

#### `/src/server/routers/notification.ts` (3.8 KB)
Protected notification procedures with ownership verification.

**Procedures:**
- `notification.list` - Paginated filtered notifications
- `notification.markAsRead` - Mark single as read
- `notification.markAllAsRead` - Bulk mark as read
- `notification.getUnreadCount` - Unread badge count
- `notification.delete` - Delete single notification
- `notification.create` - Admin-only notification creation

### 3. Validation Schemas

#### Updated `/src/lib/validations/index.ts`
Added comprehensive Zod schemas:

**Schemas:**
- `employeeProfileUpdateSchema` - Employee profile updates
- `guestProfileUpdateSchema` - Guest preferences updates
- `notificationListSchema` - List filtering parameters
- `notificationCreateSchema` - Notification creation validation

### 4. Frontend Pages

#### `/src/app/(dashboard)/profile/page.tsx` (12 KB)
Comprehensive user profile management page with tabbed interface.

**Features:**
- Tab navigation: Personal Info, Employee Details, Guest Preferences
- Personal information display with profile picture upload area
- Employee section: ID, department, grade, years of service, entitlement balance
- Guest section: Dietary requirements, accessibility needs, loyalty points
- Edit mode toggle for profile updates
- Visual entitlement meter and statistics
- Loyalty tier display with progress to next tier
- Real-time form state management

**Components Used:**
- `ProfileCard`, `EntitlementMeter`, `PreferencesForm`

#### `/src/app/(dashboard)/profile/entitlements/page.tsx` (7.5 KB)
Dedicated entitlement tracker and policy documentation.

**Features:**
- Large visual entitlement gauge (circular progress)
- Statistics grid: available nights, used nights, total entitlement
- Usage percentage calculation
- Entitlement policy documentation section
- Complete booking history table with sorting
- Nights consumed per booking calculation
- Status badges for booking completion

#### `/src/app/(dashboard)/team/page.tsx` (3.8 KB)
Manager dashboard for team member monitoring.

**Features:**
- Team member grid with avatars
- Sort by name (A-Z) or utilization (highest first)
- Member count summary
- Team member pagination (20 per page)
- Department and grade display per member
- Entitlement utilization indicators
- Responsive grid layout (1-3 columns)

#### `/src/app/(dashboard)/notifications/page.tsx` (6.8 KB)
Notification center with comprehensive filtering.

**Features:**
- Notifications grouped by date (today, yesterday, etc.)
- Filter by notification type (9 types supported)
- Filter by status: All, Unread, Read
- Mark all as read functionality
- Individual mark as read / delete actions
- Pagination (20 per page)
- Empty state handling
- Time-ago formatting (just now, 5m ago, etc.)

### 5. Reusable Components

#### Profile Components

**`/src/components/profile/ProfileCard.tsx`** (3.7 KB)
Displays user profile card with gradient header and profile sections.
- User avatar with fallback initials
- Name and email display
- Conditional employee details section
- Conditional guest preferences section
- Shadow and hover effects

**`/src/components/profile/EntitlementMeter.tsx`** (2.5 KB)
Circular SVG gauge showing entitlement usage with animation.
- Configurable size (small/large)
- SVG-based circular progress
- Percentage display
- Legend for used/available nights
- Smooth stroke dash animation

**`/src/components/profile/PreferencesForm.tsx`** (4.1 KB)
Form for editing guest profile preferences.
- Textarea inputs for dietary and accessibility needs
- Character count display (500 max per field)
- Real-time error clearing
- Validation support
- Loading state handling
- Submit error display

#### Notification Components

**`/src/components/notifications/NotificationBell.tsx`** (1.7 KB)
Header bell icon with unread count badge and auto-refresh.
- Icon SVG from Heroicons pattern
- Dynamic unread badge (9+ format)
- Auto-refetch every 30 seconds
- Links to notifications page
- Responsive positioning

**`/src/components/notifications/NotificationItem.tsx`** (5.5 KB)
Individual notification row with type-based styling and actions.
- Type-based color coding (booking, payment, security, etc.)
- Time-ago formatter (just now, 5m ago, 3d ago, etc.)
- Status indicator (read/unread)
- Mark as read and delete action buttons
- Optional action link to related item
- Hover effects and transitions
- Border-left accent for visual hierarchy

#### Team Component

**`/src/components/team/TeamMemberCard.tsx`** (4.5 KB)
Team member summary card with utilization metrics.
- Avatar display with initials fallback
- Member name, email, employee ID
- Department and grade level
- Entitlement utilization progress bar
- Three-column stats grid (used, available, rate)
- Utilization rate color coding (green/yellow/red)
- Active status indicator
- Hover shadow enhancement

### 6. Integration Updates

#### `/src/server/routers/_app.ts`
Updated app router to include new modules:
```typescript
export const appRouter = router({
  property: propertyRouter,
  booking: bookingRouter,
  review: reviewRouter,
  employee: employeeRouter,    // NEW
  guest: guestRouter,           // NEW
  notification: notificationRouter, // NEW
});
```

## Database Models Used

The implementation leverages these Prisma models from the existing schema:

### Core Models
- **User** - Extended with employee and guest profile relations
- **EmployeeProfile** - Employee data with entitlement tracking
- **GuestProfile** - Guest preferences and loyalty tracking
- **Notification** - User notifications with type and metadata

### Supporting Models
- **Booking** - For entitlement history and stay history
- **Review** - For guest stay reviews
- **Property** - Property details in stay history
- **Room** - Room type information

## Key Features

### Authorization & Security
- All procedures use `protectedProcedure` for authentication
- Manager-only procedures for team and department stats
- Admin-only procedures for HCM sync and batch operations
- Ownership verification for notification operations
- Role-based access control checks

### Data Validation
- Zod schema validation on all inputs
- Type-safe tRPC inference throughout
- Optional fields properly typed
- Enum validation for notification types and status

### User Experience
- Pagination support (default 20 items, max 100)
- Real-time form state management
- Loading states and disabled button handling
- Error messages with user-friendly formatting
- Time-ago formatting for recent items
- Empty state messaging

### Performance Considerations
- Indexed database queries on frequently filtered fields
- Pagination to prevent large data loads
- Refetch intervals (30 seconds) for notifications
- Efficient select queries to fetch only needed fields
- Memoization in components where appropriate

## Usage Examples

### Using Employee Service
```typescript
// Get employee profile
const profile = await EmployeeService.getEmployeeProfile(userId);

// Get entitlement balance
const balance = await EmployeeService.getEntitlementBalance(userId);

// Get team members
const members = await EmployeeService.getTeamMembers(managerId, 50, 0);

// Get department statistics
const stats = await EmployeeService.getDepartmentStats('Engineering');
```

### Using Guest Service
```typescript
// Get guest profile
const profile = await GuestService.getGuestProfile(userId);

// Update preferences
await GuestService.updateGuestProfile(userId, {
  dietaryRequirements: 'Vegetarian',
  accessibilityNeeds: 'Wheelchair access'
});

// Get loyalty points
const loyalty = await GuestService.getLoyaltyPoints(userId);

// Award loyalty points
await GuestService.addLoyaltyPoints(userId, 100, 'Booking completion');
```

### Using Notification Service
```typescript
// Create notification
const notif = await NotificationService.createNotification({
  userId,
  type: 'BOOKING_CONFIRMATION',
  title: 'Booking Confirmed',
  message: 'Your booking for property X is confirmed',
  actionUrl: '/bookings/123'
});

// Get user notifications
const { items, pagination } = await NotificationService.listNotifications(userId, {
  page: 1,
  limit: 20,
  type: 'BOOKING_CONFIRMATION',
  isRead: false
});

// Mark as read
await NotificationService.markAsRead(notificationId);

// Get unread count for badge
const count = await NotificationService.getUnreadCount(userId);
```

### Using tRPC in React Components
```typescript
// Query
const { data, isLoading } = trpc.employee.getProfile.useQuery();

// Mutation
const mutation = trpc.employee.updateProfile.useMutation({
  onSuccess: () => refetch()
});

await mutation.mutateAsync({ department: 'Sales' });

// Pagination
const { data: { items, pagination } } = trpc.employee.getTeamMembers.useQuery({
  page: 1,
  limit: 20
});
```

## File Locations Summary

| Type | Path | File |
|------|------|------|
| Service | `/src/server/services/` | `employee.service.ts`, `guest.service.ts`, `notification.service.ts` |
| Router | `/src/server/routers/` | `employee.ts`, `guest.ts`, `notification.ts` |
| Validation | `/src/lib/validations/` | `index.ts` (updated) |
| Pages | `/src/app/(dashboard)/` | `profile/page.tsx`, `profile/entitlements/page.tsx`, `team/page.tsx`, `notifications/page.tsx` |
| Components | `/src/components/` | `profile/*`, `notifications/*`, `team/*` |

## Total Lines of Code
- Services: ~440 lines
- Routers: ~280 lines
- Components: ~400 lines
- Pages: ~800 lines
- **Total: ~1,920 lines of production code**

## Next Steps for Integration

1. **Test the routers** in tRPC Playground at `/api/trpc`
2. **Update header** to include `<NotificationBell />` component
3. **Add navigation links** to profile, team, and notifications pages
4. **Create seeding script** to populate employee/guest profiles for testing
5. **Implement HCM sync** in `EmployeeService.syncFromHCM()` with actual API calls
6. **Add push notifications** integration (FCM, Pusher, etc.)
7. **Set up notification triggers** on booking events
8. **Implement loyalty point automation** on booking completion

## Dependencies Used
- `@prisma/client` - Database ORM
- `@trpc/server` - tRPC server
- `@trpc/client` - tRPC client
- `zod` - Schema validation
- `next` - React framework
- `next-auth` - Authentication
- `tailwindcss` - Styling
- `next/image` - Image optimization

All files are fully typed with TypeScript and follow the established project patterns.
