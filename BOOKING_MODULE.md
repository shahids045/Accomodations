# Module M1: Accommodation Booking & Management

## Overview

Module M1 provides a complete accommodation booking and management system with eligibility checking, multi-level approvals, waitlist management, and calendar views. The system integrates with the eligibility engine for automated entitlement validation and the workflow engine for complex approval workflows.

## Architecture

### Backend Services

#### Booking Service (`src/server/services/booking.service.ts`)
Handles all booking operations:
- **createBooking**: Creates new bookings with eligibility validation
  - Checks room availability
  - Validates employee eligibility using the EligibilityEngine
  - Initializes approval workflow
  - Prevents double-booking

- **getBookingById**: Retrieves booking with full details
  - Includes user, room, property, approvals, and payments

- **listBookings**: Paginated booking list with filters
  - Status, userId, propertyId, bookingType, date range filters
  - Pagination support (page, limit)

- **cancelBooking**: Cancels bookings with refund policy enforcement
  - Full refund: 48+ hours before check-in
  - 50% refund: 24-47 hours before check-in
  - No refund: Less than 24 hours before check-in
  - Processes waitlist for room

- **updateBookingStatus**: Updates booking status through workflow

- **getBookingCalendar**: Calendar view of property occupancy
  - Shows booking status by date
  - Supports date range queries

- **checkAvailability**: Real-time availability checking
  - Detects booking conflicts
  - Returns conflicting bookings

- **getWaitlistPosition**: Gets user's position on property waitlist

- **addToWaitlist**: Adds user to waitlist with priority scoring
  - Priority based on grade level and tenure

- **processWaitlist**: Auto-promotes users from waitlist when room available

#### Approval Service (`src/server/services/approval.service.ts`)
Manages multi-level approval workflows:
- **submitForApproval**: Initiates approval workflow
  - Calculates required approval levels based on booking attributes
  - Creates approval records for each level

- **approveBooking**: Approves booking at specific level
  - Validates approval exists and is pending
  - Updates approval status
  - Checks if all current level approvals are complete
  - Auto-confirms booking if all approvals complete

- **rejectBooking**: Rejects booking at specific level
  - Updates booking status to CANCELLED
  - Rejects all other pending approvals

- **getApprovalQueue**: Gets pending approvals for approver
  - Paginated results with booking details
  - Sortable by date

- **getApprovalHistory**: Full audit trail of approvals/rejections
  - Shows all approval records in order
  - Includes approver comments

- **escalateApproval**: Auto-escalates approvals on timeout
  - 48-hour timeout for escalation
  - Moves to next level or auto-approves

### tRPC Router (`src/server/routers/booking.ts`)

**Booking Operations**:
- `booking.create` - Create new booking
- `booking.list` - List bookings with filters
- `booking.getById` - Get booking details
- `booking.updateStatus` - Update booking status
- `booking.cancel` - Cancel booking with reason

**Availability & Calendar**:
- `booking.checkAvailability` - Check room availability
- `booking.getCalendar` - Get calendar view

**Waitlist Management**:
- `booking.waitlist.getPosition` - Get waitlist position
- `booking.waitlist.add` - Add to waitlist
- `booking.waitlist.process` - Process waitlist (admin)

**Approval Workflows**:
- `booking.approval.submit` - Submit for approval
- `booking.approval.approve` - Approve at level
- `booking.approval.reject` - Reject at level
- `booking.approval.queue` - Get approval queue
- `booking.approval.history` - Get approval history
- `booking.approval.escalate` - Escalate approval (admin)

### Frontend Pages

#### Bookings List (`src/app/(dashboard)/bookings/page.tsx`)
Main bookings management page:
- Server-side initial data fetch with client-side pagination
- Filters: status, booking type, date range
- Sortable table with columns: ID, Guest, Property, Room, Dates, Status, Type, Total, Actions
- Quick action buttons: View, Cancel
- Status badges with color coding
- Pagination controls

#### Booking Details (`src/app/(dashboard)/bookings/[id]/page.tsx`)
Complete booking information view:
- Booking status and metadata
- Property and room details
- Dates and duration calculation
- Guest information
- Special requests display
- Approval timeline with visual workflow
- Payment history with transaction details
- Action buttons: Check In, Check Out, Cancel
- Cancel confirmation modal

#### New Booking Wizard (`src/app/(dashboard)/bookings/new/page.tsx`)
Multi-step booking creation (5 steps):
1. **Property Selection** - Choose from available properties
2. **Room Selection** - Select room with amenities
3. **Date Selection** - Pick check-in and check-out with real-time availability
4. **Booking Details** - Set booking type and special requests
5. **Review** - Final confirmation before submission

Features:
- Progress bar showing current step
- Validation at each step
- Availability checking on step 3
- Price calculation
- Multi-step form state management

#### Calendar View (`src/app/(dashboard)/bookings/calendar/page.tsx`)
Monthly calendar with occupancy visualization:
- Property filter dropdown
- Monthly calendar grid with navigation
- Color-coded booking status cells
- Day number and booking status display
- Status legend (Confirmed, Pending, Checked In, Checked Out, Cancelled)
- Easy month navigation

#### Approvals Queue (`src/app/(dashboard)/approvals/page.tsx`)
Approval management for reviewers:
- Pending approvals table
- Columns: Booking ID, Guest, Property, Dates, Amount, Level, Type, Actions
- Pagination support
- Stats cards: Total pending, current page, total pages
- Approve/Reject action buttons
- Modal dialog for approval actions with optional comments
- Required rejection reason
- Real-time queue updates

### UI Components

#### BookingCard (`src/components/booking/BookingCard.tsx`)
Summary card for displaying booking information:
- Property and room names
- Guest name and email
- Check-in/out dates with night count
- Status badge with color coding
- Total price
- Quick action links

#### ApprovalTimeline (`src/components/booking/ApprovalTimeline.tsx`)
Visual approval workflow timeline:
- Step-by-step timeline with numbered circles
- Color-coded status indicators (Approved: green, Rejected: red, Pending: yellow)
- Approver information and comments
- Timestamp display
- Vertical connector lines between steps

#### AvailabilityChecker (`src/components/booking/AvailabilityChecker.tsx`)
Real-time availability validation component:
- Date range input fields
- Automatic availability checking
- Visual feedback (green/red alerts)
- Night duration calculation
- Shows conflicting booking dates
- Callback on availability change

## Data Flow

### Booking Creation Flow
```
User initiates booking
    ↓
Check room availability
    ↓
Fetch employee profile (if applicable)
    ↓
Calculate year-to-date nights used
    ↓
Run eligibility check via EligibilityEngine
    ↓
Validate pricing and dates
    ↓
Create booking record (status: PENDING)
    ↓
Initialize approval workflow
    ↓
Create approval records for required levels
    ↓
Return booking with approval records
```

### Approval Flow
```
Booking submitted for approval
    ↓
Create Level 1 approval record
    ↓
Approver reviews booking
    ↓
Approver approves/rejects
    ↓
If all Level 1 approved:
    Create Level 2 approval (if required)
    ↓
Continue through levels
    ↓
If all approvals complete:
    Update booking status to CONFIRMED
    Create payment invoice
    ↓
Else if rejected at any level:
    Update booking status to CANCELLED
    Reject all pending approvals
```

### Cancellation Flow
```
User requests cancellation
    ↓
Calculate hours until check-in
    ↓
Determine refund percentage (48hr policy)
    ↓
Update booking status to CANCELLED
    ↓
Create refund payment if eligible
    ↓
Process waitlist for room
    ↓
Notify next waitlist entry if room available
```

## Integration Points

### With Eligibility Engine
- Validates booking against employee entitlements
- Checks annual limits and booking limits
- Validates property type and room type eligibility
- Calculates required approval levels based on eligibility

### With Workflow Engine
- Uses booking approval workflow definition
- Manages approval state transitions
- Tracks workflow history and audit trail

### With Prisma ORM
- Booking, BookingApproval, WaitlistEntry models
- User, Room, Property relations
- Payment and Invoice models

## Authorization & Security

- Users can only view/modify their own bookings
- Admins and staff can view all bookings
- Approvers can only access their approval queue
- Only staff can update booking status directly
- Only admins can process waitlist and escalate approvals

## Validation

**Booking Creation**:
- Check-out > Check-in
- Room availability check
- Eligibility validation
- Price validation

**Approval Actions**:
- Level and booking ID validation
- Status must be PENDING
- Rejection requires reason

**Cancellation**:
- Booking must exist
- User authorization check
- Reason required (5+ characters)

## Error Handling

- Try-catch blocks with meaningful error messages
- TRPCError responses with appropriate codes:
  - `BAD_REQUEST`: Validation or business logic errors
  - `NOT_FOUND`: Booking not found
  - `FORBIDDEN`: Authorization failure
  - `UNAUTHORIZED`: Authentication required

## Performance Considerations

- Pagination for list endpoints (default 20 items)
- Include relations selectively
- Calendar queries optimized with date filters
- Waitlist processing uses batch updates

## Future Enhancements

1. **Email Notifications**
   - Booking confirmation emails
   - Approval reminders and decisions
   - Waitlist notifications

2. **Payment Integration**
   - Payment gateway integration
   - Refund processing
   - Invoice generation

3. **Reporting & Analytics**
   - Booking utilization reports
   - Approval SLA tracking
   - Occupancy forecasting

4. **Mobile App**
   - Native booking interface
   - Push notifications
   - QR code check-in

5. **Advanced Features**
   - Booking modifications
   - Room upgrades/downgrades
   - Group bookings
   - Recurring bookings

## Testing

Key test scenarios:
- Booking creation with various eligibility scenarios
- Multi-level approval workflows
- Cancellation refund calculations
- Waitlist processing
- Availability conflict detection
- Calendar date range queries

## Deployment

Required environment setup:
- Prisma database migrations for booking tables
- Eligibility rules seeded in database
- Approval workflow configuration
- Email templates configured

## Support

For issues or questions:
1. Check validation schemas in `src/lib/validations/index.ts`
2. Review booking service methods in `src/server/services/booking.service.ts`
3. Check tRPC router in `src/server/routers/booking.ts`
4. Review database schema in `prisma/schema.prisma`
