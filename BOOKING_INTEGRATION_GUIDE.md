# Module M1 Booking Integration Guide

## Quick Reference: All Created Files

### Backend Services (2 files)
```
src/server/services/
├── booking.service.ts      (16 KB - 520 lines)
└── approval.service.ts     (11 KB - 380 lines)
```

### tRPC Router (1 file - Updated)
```
src/server/routers/
└── booking.ts              (13 KB - 526 lines) [REPLACED existing]
```

### Frontend Pages (5 files)
```
src/app/(dashboard)/
├── bookings/
│   ├── page.tsx                (9 KB - List with pagination & filters)
│   ├── new/page.tsx            (14 KB - Multi-step wizard)
│   ├── calendar/page.tsx       (6 KB - Calendar view)
│   └── [id]/page.tsx           (13 KB - Detail page with approvals)
└── approvals/
    └── page.tsx                (12 KB - Approval queue)
```

### UI Components (3 files)
```
src/components/booking/
├── BookingCard.tsx             (2.4 KB - Summary card)
├── ApprovalTimeline.tsx        (3.7 KB - Visual workflow timeline)
└── AvailabilityChecker.tsx     (4.3 KB - Real-time availability)
```

### Documentation (2 files)
```
Root directory/
├── BOOKING_MODULE.md           (11 KB - Complete documentation)
└── MODULE_M1_SUMMARY.md        (15 KB - Implementation summary)
```

---

## Integration Checklist

### Step 1: Verify File Structure
```bash
# Check all service files exist
ls -la src/server/services/booking.service.ts
ls -la src/server/services/approval.service.ts

# Check router is updated
ls -la src/server/routers/booking.ts

# Check all pages exist
ls -la src/app/\(dashboard\)/bookings/page.tsx
ls -la src/app/\(dashboard\)/bookings/new/page.tsx
ls -la src/app/\(dashboard\)/bookings/\[id\]/page.tsx
ls -la src/app/\(dashboard\)/bookings/calendar/page.tsx
ls -la src/app/\(dashboard\)/approvals/page.tsx

# Check all components exist
ls -la src/components/booking/BookingCard.tsx
ls -la src/components/booking/ApprovalTimeline.tsx
ls -la src/components/booking/AvailabilityChecker.tsx
```

### Step 2: Verify Imports and Dependencies

**Check that all required imports are available:**
```bash
# Verify tRPC is set up
grep -r "from '@/server/trpc'" src/server/routers/booking.ts

# Verify Prisma is available
grep -r "from '@/lib/prisma'" src/server/services/

# Verify engines are available
grep -r "from '@/lib/engines/" src/server/services/

# Verify UI components exist
grep -r "from '@/components/ui/" src/app/\(dashboard\)/bookings/
```

### Step 3: Database Schema Verification

Ensure these models exist in `prisma/schema.prisma`:
```prisma
✓ model Booking
✓ model BookingApproval
✓ model WaitlistEntry
✓ model EligibilityRule
✓ model Room
✓ model Property
✓ model User
✓ model EmployeeProfile
✓ model Payment
✓ model Invoice
```

### Step 4: Run Migrations
```bash
# Ensure database is up to date
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

### Step 5: Seed Eligibility Rules (Optional)
```bash
# Create a seed file or manually insert test rules:
# INSERT INTO EligibilityRule (id, name, isActive, ...)
# Using the GRADE_A_RULES, GRADE_B_RULES etc from eligibility-engine.ts
```

### Step 6: Build and Test
```bash
# Type check
npm run type-check

# Build
npm run build

# Run development server
npm run dev
```

### Step 7: Verify API Routes
Test the tRPC endpoints:
```bash
# List bookings
curl http://localhost:3000/api/trpc/booking.list

# Get by ID
curl http://localhost:3000/api/trpc/booking.getById

# Check availability
curl http://localhost:3000/api/trpc/booking.checkAvailability
```

### Step 8: Test Frontend Pages
Navigate to:
1. `/bookings` - Should show booking list
2. `/bookings/new` - Should show 5-step wizard
3. `/bookings/[id]` - Should show booking details
4. `/bookings/calendar` - Should show calendar
5. `/approvals` - Should show approval queue

---

## API Endpoint Reference

### Booking Operations
```typescript
// Create booking
POST /api/trpc/booking.create
{
  roomId: string
  propertyId: string
  checkIn: Date
  checkOut: Date
  bookingType?: 'STANDARD' | 'FAM_TRIP' | 'VIP' | 'EMERGENCY'
  specialRequests?: string
  totalPrice: number
}

// List bookings
GET /api/trpc/booking.list
{
  page?: number (default: 1)
  limit?: number (default: 20, max: 100)
  userId?: string
  propertyId?: string
  status?: string
  bookingType?: string
  checkInAfter?: Date
  checkInBefore?: Date
}

// Get booking by ID
GET /api/trpc/booking.getById
{ id: string }

// Cancel booking
POST /api/trpc/booking.cancel
{
  bookingId: string
  reason: string (min: 5 chars)
}

// Update status
POST /api/trpc/booking.updateStatus
{
  id: string
  status: 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED'
}
```

### Availability Endpoints
```typescript
// Check availability
GET /api/trpc/booking.checkAvailability
{
  roomId: string
  checkIn: Date
  checkOut: Date
}

// Get calendar
GET /api/trpc/booking.getCalendar
{
  propertyId: string
  startDate: Date
  endDate: Date
}
```

### Waitlist Endpoints
```typescript
// Get position
GET /api/trpc/booking.waitlist.getPosition
{ propertyId: string }

// Add to waitlist
POST /api/trpc/booking.waitlist.add
{
  propertyId: string
  checkInDesired: Date
  checkOutDesired: Date
}

// Process waitlist (Admin)
POST /api/trpc/booking.waitlist.process
{ roomId: string }
```

### Approval Endpoints
```typescript
// Submit for approval
POST /api/trpc/booking.approval.submit
{ bookingId: string }

// Approve booking
POST /api/trpc/booking.approval.approve
{
  bookingId: string
  level: number (1-3)
  comments?: string
}

// Reject booking
POST /api/trpc/booking.approval.reject
{
  bookingId: string
  level: number (1-3)
  reason: string (min: 10 chars)
}

// Get approval queue
GET /api/trpc/booking.approval.queue
{
  page?: number
  limit?: number
  status?: string
  level?: number
}

// Get approval history
GET /api/trpc/booking.approval.history
{ bookingId: string }

// Escalate approval (Admin)
POST /api/trpc/booking.approval.escalate
{ bookingId: string }
```

---

## Key Integration Points

### With Authentication (`src/lib/auth.ts`)
- Protected procedures require `ctx.session.user`
- User ID from `ctx.session.user.id`
- Role from `ctx.session.user.role`
- Authorization checks in procedures

### With Eligibility Engine (`src/lib/engines/eligibility-engine.ts`)
- Called in `bookingService.createBooking()`
- Returns eligibility violations
- Calculates required approval levels
- Used for waitlist priority scoring

### With Workflow Engine (`src/lib/engines/workflow-engine.ts`)
- Used in `approvalService.submitForApproval()`
- Manages approval state transitions
- Tracks approval history
- Validates workflow rules

### With Prisma (`src/lib/prisma.ts`)
- All database operations use `prisma` client
- Transactions for atomic operations
- Includes for related records
- Index optimization for filters

---

## Testing Scenarios

### Booking Creation Flow
1. Select property → room → dates → details → review → submit
2. Verify eligibility check runs
3. Verify approval workflow initialized
4. Check booking created with PENDING status
5. Verify approvals created for required levels

### Approval Workflow Flow
1. Submit booking for approval
2. Verify approval records created
3. Manager reviews and approves Level 1
4. Verify Level 2 created if needed
5. Final approval should set booking to CONFIRMED

### Cancellation Flow
1. Cancel booking within 48 hours
2. Verify refund calculation correct
3. Check payment record created
4. Verify waitlist processed
5. Check next waitlist entry notified

### Availability Check Flow
1. Select room and date range
2. Verify availability check runs
3. Show conflicting bookings if unavailable
4. Calculate nights correctly
5. Enable booking only if available

### Calendar View
1. Select property
2. Navigate months
3. Verify bookings shown by status
4. Check colors match legend
5. Verify date range calculated correctly

---

## Deployment Checklist

- [ ] All files created and in correct locations
- [ ] Database migrations applied
- [ ] Eligibility rules seeded
- [ ] Type checking passes (`npm run type-check`)
- [ ] Build succeeds (`npm run build`)
- [ ] All tRPC endpoints reachable
- [ ] All frontend pages load
- [ ] Authentication working
- [ ] Authorization rules enforced
- [ ] Error handling tested
- [ ] Performance acceptable
- [ ] No console warnings
- [ ] Database indexes exist

---

## Common Issues & Solutions

### Import Errors
**Problem**: `Cannot find module '@/server/services/booking.service'`
**Solution**: Verify file exists and TypeScript paths in `tsconfig.json` are correct

### Type Errors
**Problem**: `Type 'Session | null' is not assignable to type 'Session'`
**Solution**: Ensure protected procedures check `ctx.session?.user`

### Database Errors
**Problem**: `PrismaClientValidationError: Unknown field`
**Solution**: Run `npx prisma migrate deploy` and `npx prisma generate`

### Component Import Errors
**Problem**: `Module not found: Can't resolve '@/components/ui/button'`
**Solution**: Verify UI component files exist in `src/components/ui/`

### Query Errors
**Problem**: `No data returned from booking.list`
**Solution**: Check filters are optional and defaults work correctly

---

## Performance Optimization Tips

1. **Database**
   - Ensure indexes on `userId`, `propertyId`, `status`, `createdAt`
   - Use pagination limits (max 100)
   - Pre-fetch related records

2. **Frontend**
   - Use React Query for caching
   - Lazy load calendar data
   - Debounce availability checks

3. **API**
   - Cache eligibility rules
   - Use batch operations for waitlist
   - Optimize includes in queries

---

## Maintenance & Monitoring

### Regular Tasks
- Monitor approval queue length
- Check for stale pending approvals
- Review error logs
- Clean up expired eligibility rules
- Archive old bookings

### Metrics to Track
- Booking creation rate
- Approval cycle time
- Cancellation rate by reason
- Waitlist conversion rate
- Average booking duration

---

## Support Resources

1. **Code Documentation**
   - `BOOKING_MODULE.md` - Complete feature documentation
   - `MODULE_M1_SUMMARY.md` - Implementation overview
   - Inline code comments in services

2. **Database Schema**
   - `prisma/schema.prisma` - All model definitions
   - Field descriptions in schema

3. **Type Definitions**
   - `src/types/index.ts` - API response types
   - Service interface types in `.service.ts` files

---

## Contact & Questions

For issues:
1. Check the relevant service file
2. Review the API endpoint definition
3. Check database schema
4. Review component implementation
5. Check test scenarios

---

**Module M1 is ready for integration! All files are in place and documented.**
