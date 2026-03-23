# Module M9: Clubhouse & Amenities

Comprehensive clubhouse and amenities management system for the AMS project, including amenity booking, membership management, and facilities operations.

## Overview

This module provides:

- **Amenity Management**: CRUD operations, capacity management, operating hours validation
- **Availability & Booking**: Time slot generation, availability checking, booking confirmation
- **Membership System**: Tier-based memberships with benefits, pricing, and eligibility rules
- **User Booking Dashboard**: Track upcoming and past bookings, manage reservations
- **Statistics & Analytics**: Booking analytics, membership revenue tracking

## Architecture

### Prisma Models

```prisma
model Amenity {
  id               String           @id @default(cuid())
  propertyId       String
  name             String
  type             AmenityType      // GYM, POOL, SPA, etc.
  description      String?
  capacity         Int?
  operatingHours   Json?            // { openTime, closeTime, closedDays }
  pricing          Json?            // { type, price, currency, sessionDuration }
  isActive         Boolean          @default(true)
  photos           String[]         @default([])
  createdAt        DateTime         @default(now())
  updatedAt        DateTime         @updatedAt

  property         Property         @relation(...)
  bookings         AmenityBooking[]
}

model AmenityBooking {
  id               String   @id @default(cuid())
  amenityId        String
  userId           String
  date             DateTime @db.Date
  startTime        String   // HH:mm format
  endTime          String   // HH:mm format
  status           String   @default("CONFIRMED")
  guestCount       Int?
  specialRequests  String?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  amenity          Amenity  @relation(...)
  user             User     @relation(...)
}

model ClubhouseMembership {
  id               String           @id @default(cuid())
  userId           String           @unique
  membershipType   MembershipType   // GOLD, SILVER, BRONZE, STANDARD
  startDate        DateTime
  endDate          DateTime?
  status           MembershipStatus // ACTIVE, INACTIVE, SUSPENDED, EXPIRED
  benefits         Json?
  createdAt        DateTime         @default(now())
  updatedAt        DateTime         @updatedAt

  user             User             @relation(...)
}
```

### Enums

```prisma
enum AmenityType {
  GYM
  POOL
  SPA
  RESTAURANT
  CONFERENCE_ROOM
  LOUNGE
  PARKING
  LAUNDRY
}

enum MembershipType {
  GOLD
  SILVER
  BRONZE
  STANDARD
}

enum MembershipStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  EXPIRED
}
```

## Backend Services

### AmenityService (`src/server/services/amenity.service.ts`)

Core amenity management operations:

```typescript
// Create amenity with operating hours and pricing
const amenity = await AmenityService.createAmenity(propertyId, {
  name: "Community Gym",
  type: AmenityType.GYM,
  capacity: 50,
  operatingHours: {
    openTime: "06:00",
    closeTime: "22:00",
    closedDays: []
  },
  pricing: {
    type: "per_hour",
    price: 10,
    currency: "USD"
  }
});

// Generate available time slots
const slots = await AmenityService.getAvailableSlots(
  amenityId,
  new Date("2026-03-25"),
  60 // 60-minute slots
);

// Check slot availability and capacity
const available = await AmenityService.isSlotAvailable(
  amenityId,
  date,
  "10:00",
  "11:00",
  2 // guest count
);

// Book an amenity slot
const booking = await AmenityService.bookSlot(userId, amenityId, {
  date,
  startTime: "10:00",
  endTime: "11:00",
  guestCount: 2,
  specialRequests: "Need yoga mats"
});

// Get user's upcoming bookings
const bookings = await AmenityService.getUserUpcomingBookings(userId);

// Get popular amenities by booking count
const popular = await AmenityService.getPopularAmenities(propertyId, 10);

// Get amenity statistics
const stats = await AmenityService.getAmenityStats(amenityId);
```

### MembershipService (`src/server/services/membership.service.ts`)

Membership and benefit management:

```typescript
// Create membership
const membership = await MembershipService.createMembership(
  userId,
  MembershipType.GOLD,
  new Date(),
  12 // months
);

// Membership benefits (predefined)
const benefits = MembershipService.getBenefits(MembershipType.GOLD);
// Returns: {
//   amenitiesIncluded: [GYM, POOL, SPA, RESTAURANT, LOUNGE],
//   monthlyBookingLimit: 50,
//   discountPercentage: 50,
//   priorityBooking: true,
//   guestPasses: 5
// }

// Check amenity eligibility
const eligible = await MembershipService.canUserBookAmenity(
  userId,
  AmenityType.SPA
); // { eligible: true, reason?: string }

// Renew membership
const renewed = await MembershipService.renewMembership(membershipId, 12);

// Suspend/reactivate membership
await MembershipService.suspendMembership(membershipId);
await MembershipService.reactivateMembership(membershipId);

// Get membership statistics
const stats = await MembershipService.getMembershipStats();
// Returns: {
//   totalMembers: 100,
//   activeMembers: 85,
//   byType: { GOLD: 15, SILVER: 30, BRONZE: 40, STANDARD: 15 }
// }

// Get annual/monthly revenue
const annual = await MembershipService.getAnnualRevenue();
const monthly = await MembershipService.getMonthlyRevenue();

// Get expiring memberships (30-day warning)
const expiring = await MembershipService.getExpiringMemberships(30);
```

#### Membership Tiers & Pricing

| Tier | Annual | Monthly | Bookings | Discount | Benefits |
|------|--------|---------|----------|----------|----------|
| **Gold** | $1,200 | $120 | Unlimited | 50% | All amenities, priority booking, 5 guest passes |
| **Silver** | $600 | $65 | 30/month | 30% | Gym, Pool, Lounge, 2 guest passes |
| **Bronze** | $300 | $35 | 15/month | 15% | Gym, Lounge, 1 guest pass |
| **Standard** | Free | Free | 5/month | — | Limited access |

## tRPC Router

### `src/server/routers/clubhouse.ts`

#### Amenity Operations

```typescript
// Create amenity
api.clubhouse.amenity.create.mutate({
  propertyId: "...",
  name: "Swimming Pool",
  type: "POOL",
  capacity: 100,
  operatingHours: { ... }
})

// Get amenities for property
api.clubhouse.amenity.list.query({
  propertyId: "...",
  type: "POOL", // optional filter
  limit: 50
})

// Get amenity details
api.clubhouse.amenity.getById.query({
  id: "amenityId"
})

// Get available time slots
api.clubhouse.amenity.getAvailability.query({
  amenityId: "...",
  date: new Date("2026-03-25"),
  slotDuration: 60
})

// Book a slot
api.clubhouse.amenity.bookSlot.mutate({
  amenityId: "...",
  date: new Date(),
  startTime: "10:00",
  endTime: "11:00",
  guestCount: 2,
  specialRequests: "Need mats"
})

// Cancel booking
api.clubhouse.amenity.cancelBooking.mutate({
  bookingId: "..."
})

// Get user's upcoming bookings
api.clubhouse.amenity.getMyBookings.query()

// Get popular amenities
api.clubhouse.amenity.getPopular.query({
  limit: 10
})
```

#### Membership Operations

```typescript
// Create membership for current user
api.clubhouse.membership.create.mutate({
  membershipType: "GOLD",
  durationMonths: 12
})

// Get current user's membership
api.clubhouse.membership.getByUser.query()

// Renew membership
api.clubhouse.membership.renew.mutate({
  durationMonths: 12
})

// Suspend membership
api.clubhouse.membership.suspend.mutate()

// List all memberships (admin)
api.clubhouse.membership.list.query({
  status: "ACTIVE",
  membershipType: "GOLD",
  limit: 50
})

// Get membership statistics
api.clubhouse.membership.stats.query()

// Check eligibility for amenity
api.clubhouse.membership.checkEligibility.query({
  amenityType: "SPA"
})

// Get benefits for tier
api.clubhouse.membership.getBenefits.query({
  membershipType: "GOLD"
})

// Get expiring memberships (admin)
api.clubhouse.membership.getExpiring.query({
  daysUntilExpiry: 30
})
```

## Frontend Pages

### `/clubhouse` - Clubhouse Dashboard
- Overview stats (total amenities, today's bookings, active members)
- Upcoming bookings timeline
- Popular amenities grid
- Membership status card
- Quick action buttons

### `/clubhouse/amenities` - Browse Amenities
- Filterable grid by amenity type
- Search bar
- Amenity cards with availability indicators
- Capacity and operating hours info

### `/clubhouse/amenities/[id]` - Amenity Detail & Booking
- Full amenity information
- Operating hours and capacity details
- Interactive date picker
- Time slot grid with availability visualization
- Guest count selector
- Special requests textarea
- Booking confirmation modal

### `/clubhouse/memberships` - Membership Management
- Membership tier comparison cards
- Member statistics
- Annual/monthly revenue
- Benefits comparison table
- Upgrade/renew buttons
- Current membership status

### `/clubhouse/my-bookings` - User's Bookings
- Upcoming bookings list
- Past bookings history
- Cancel booking with confirmation
- Quick navigation to amenity pages
- Empty state messaging

## Frontend Components

### `AmenityCard.tsx`
Displays amenity information in grid layouts:
- Type icon and badge
- Capacity information
- Operating hours
- Availability status
- Click to view details

### `TimeSlotGrid.tsx`
Interactive time slot picker:
- 60-minute time slots
- Visual feedback for available/booked/selected states
- Responsive grid layout
- Loading skeleton state

### `MembershipTierCard.tsx`
Membership tier comparison:
- Price and duration information
- Checkmark benefits list
- Member count badge
- Select/upgrade button
- Highlighted "Most Popular" badge

### `BookingConfirmation.tsx`
Confirmation modal dialog:
- Booking details summary
- Date, time, guest count
- Special requests display
- Cancellation and confirmation buttons
- Error message display

## Operating Hours Validation

Operating hours support flexible scheduling:

```typescript
interface OperatingHours {
  openTime: string;      // "06:00"
  closeTime: string;     // "22:00"
  closedDays?: number[]; // [0, 6] = Sunday, Saturday
}
```

The service validates:
- Time slot is within operating hours
- Date is not a closed day
- Booking doesn't exceed operating hours boundaries

## Availability & Capacity Management

**Time Slot Generation**:
1. Generate slots based on duration (default 60 min)
2. Check for overlapping bookings
3. Verify capacity availability
4. Return slots with availability status

**Capacity Checking**:
1. Sum guest count from overlapping bookings
2. Compare against amenity capacity
3. Return error if capacity exceeded

## Membership Eligibility

Users can only book amenities included in their membership tier:

```typescript
// Gold members can book anything
// Silver members: GYM, POOL, LOUNGE
// Bronze members: GYM, LOUNGE
// Standard members: Limited access

// Check before allowing booking
const eligible = await MembershipService.canUserBookAmenity(
  userId,
  amenityType
);
if (!eligible.eligible) {
  throw error(eligible.reason);
}
```

## Validation Schemas

```typescript
// Amenity
amenityCreateSchema
amenityUpdateSchema

// Amenity Booking
amenityBookingSchema

// Membership
membershipCreateSchema
membershipRenewSchema
```

## Error Handling

- `NOT_FOUND`: Amenity or membership doesn't exist
- `FORBIDDEN`: User not eligible for amenity
- `BAD_REQUEST`: Invalid time slot, date in past, etc.
- Custom messages for capacity and time conflicts

## Data Flow

### Booking Flow
1. User selects date → fetch available slots
2. User selects time slot → validate availability
3. User enters guest count → check capacity
4. User confirms → create booking with eligibility check
5. Booking created → return confirmation

### Membership Flow
1. User selects tier → fetch benefits
2. User confirms → create membership
3. Can renew, suspend, or check expiry
4. Eligibility checked on each booking

## Analytics & Reporting

**Amenity Stats**:
- Total bookings
- Confirmed vs cancelled
- Upcoming bookings
- Utilization rate

**Membership Stats**:
- Total members by type
- Active/inactive/suspended/expired counts
- Annual and monthly revenue
- Expiring memberships (30-day warning)

## Integration Points

- Booking module: Integrate with user bookings
- Notification module: Send booking confirmations, expiry warnings
- Payment module: Handle membership payments
- Security module: Track facility access

## Future Enhancements

- Waitlist management for full slots
- Recurring bookings (monthly memberships)
- Guest checkout and rate limiting
- Photo gallery for amenities
- Reviews and ratings for amenities
- Email notifications for upcoming bookings
- SMS reminders
- Automated expiry notifications
- Group bookings with cost splitting
- Membership pause functionality
- Referral discounts
