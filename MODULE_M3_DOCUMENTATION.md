# Module M3: Property & Room Management

## Overview

Module M3 provides comprehensive property and room management capabilities for the Accommodation Management System (AMS). It includes service layers, tRPC routers, validation schemas, React components, and frontend pages for managing properties, rooms, inspections, and property documents.

---

## Service Layer Architecture

### 1. Property Service (`src/server/services/property.service.ts`)

**Core Responsibilities:**
- Property creation, reading, updating
- Property listing with advanced filtering (city, country, type, status, search)
- Property decommissioning (soft delete)
- Property statistics (occupancy, bookings, revenue, ratings)
- Occupancy tracking over date ranges

**Key Methods:**
- `createProperty(input)` - Create new property with full details
- `getPropertyById(id)` - Retrieve property with all relations
- `listProperties(filters)` - Paginated list with filtering and sorting
- `updateProperty(id, data)` - Update property details
- `decommissionProperty(id, reason)` - Soft decommission with reason
- `getPropertyStats(id)` - Calculate occupancy rate, revenue, ratings
- `getPropertyOccupancy(id, startDate, endDate)` - Daily occupancy data

**Data Structure:**
```typescript
interface PropertyStats {
  totalRooms: number;
  occupiedRooms: number;
  occupancyRate: number;
  averageRating: number;
  totalBookings: number;
  totalRevenue: number;
  upcomingCheckIns: number;
  upcomingCheckOuts: number;
}
```

---

### 2. Room Service (`src/server/services/room.service.ts`)

**Core Responsibilities:**
- Room creation and management
- Room listing with filtering (type, price range, capacity)
- Availability management and calendar views
- Room inventory updates (price overrides, blocks)
- Occupancy reports

**Key Methods:**
- `createRoom(input)` - Add room to property
- `getRoomById(id)` - Get room with bookings and inventory
- `listRooms(propertyId, filters)` - Paginated room list with filters
- `updateRoom(id, data)` - Update room details and pricing
- `toggleAvailability(id, available)` - Block/unblock room
- `getRoomAvailability(id, month)` - 30-day calendar with pricing
- `updateInventory(id, input)` - Bulk inventory updates (date ranges, prices, blocks)
- `getOccupancyReport(propertyId, startDate, endDate)` - Room-level occupancy stats

**Data Structure:**
```typescript
interface RoomOccupancyReport {
  roomId: string;
  roomName: string;
  totalNights: number;
  occupiedNights: number;
  blockedNights: number;
  availableNights: number;
  occupancyRate: number;
  revenue: number;
}

interface AvailabilityCalendarEntry {
  date: Date;
  available: boolean;
  blocked: boolean;
  blockReason?: string;
  price?: number;
  bookingId?: string;
}
```

---

### 3. Inspection Service (`src/server/services/inspection.service.ts`)

**Core Responsibilities:**
- Inspection scheduling
- Inspection completion with findings
- Inspection history and filtering
- Upcoming inspections tracking

**Key Methods:**
- `createInspection(input)` - Schedule new inspection
- `completeInspection(id, findings)` - Mark inspection complete with findings and photos
- `getInspectionById(id)` - Get full inspection details
- `listInspections(filters)` - Paginated list with filtering
- `getUpcomingInspections(propertyId, days)` - Get pending inspections

**Data Structure:**
```typescript
interface PropertyInspection {
  id: string;
  propertyId: string;
  inspectorId: string;
  inspectionDate: Date;
  type: string; // ROUTINE, CHECKIN, CHECKOUT, ANNUAL
  findings?: Record<string, unknown>;
  overallRating?: number;
  status: string; // PENDING, COMPLETED
  photos?: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Validation Schemas (`src/lib/validations/index.ts`)

New schemas added to support M3 operations:

```typescript
// Property schemas
propertyFullCreateSchema      // Full property creation with all fields
propertyFilterSchema          // Property filtering with pagination

// Room schemas
roomFilterSchema              // Room filtering with price/capacity ranges
inventoryUpdateSchema         // Bulk inventory updates

// Inspection schemas
inspectionCreateSchema        // Inspection scheduling
inspectionCompleteSchema      // Inspection completion with findings
inspectionFilterSchema        // Inspection filtering

// Document schemas
propertyDocumentUploadSchema  // Document upload with metadata
```

---

## tRPC Router (`src/server/routers/property.ts`)

Complete rewrite of property router with nested routes:

### Property Routes (Admin/Owner-only)
```
POST   /property.create              - Create new property
GET    /property.getById/:id         - Get property details
GET    /property.list                - List properties (paginated, filtered)
POST   /property.update/:id          - Update property
POST   /property.decommission/:id    - Decommission property
GET    /property.getStats/:id        - Get property statistics
GET    /property.getOccupancy        - Get occupancy data for date range
```

### Room Routes (Staff/Owner-only)
```
POST   /property.room.create                    - Create room
GET    /property.room.getById/:id              - Get room details
GET    /property.room.list/:propertyId         - List rooms
POST   /property.room.update/:id               - Update room
POST   /property.room.toggleAvailability       - Toggle room availability
GET    /property.room.getAvailability          - Get 30-day calendar
POST   /property.room.updateInventory          - Bulk inventory update
GET    /property.room.getOccupancyReport       - Get occupancy stats
```

### Inspection Routes (Staff-only)
```
POST   /property.inspection.create              - Schedule inspection
POST   /property.inspection.complete            - Complete inspection
GET    /property.inspection.getById/:id        - Get inspection details
GET    /property.inspection.list                - List inspections
GET    /property.inspection.getUpcoming        - Get upcoming inspections
```

### Document Routes (Staff-only)
```
POST   /property.document.upload                - Upload document
GET    /property.document.list                  - List documents
DELETE /property.document.delete/:id            - Delete document
```

---

## Frontend Components

### PropertyStats (`src/components/property/PropertyStats.tsx`)
Displays key property metrics in a 4-column grid:
- Occupancy Rate (%)
- Total Rooms
- Active Bookings
- Average Rating

### RoomGrid (`src/components/property/RoomGrid.tsx`)
Cards-based room display with:
- Room name, type, capacity
- Price per night
- Availability status badge
- Responsive grid layout

### AvailabilityGrid (`src/components/property/AvailabilityGrid.tsx`)
30-day calendar view with:
- Color-coded availability status
- Price display per date
- Block reason tooltips
- Month navigation controls

### InspectionCard (`src/components/property/InspectionCard.tsx`)
Inspection summary card showing:
- Inspection type and date
- Status badge
- Inspector name
- Overall rating (if completed)

### PropertyForm (`src/components/property/PropertyForm.tsx`)
Multi-section form for property creation:
- Basic information (name, type, description)
- Location (address, city, country, coordinates)
- Amenities (dynamic list)
- Form validation with React Hook Form + Zod

---

## Frontend Pages

### Properties Management Dashboard
**Path:** `src/app/(dashboard)/properties/`

Main properties listing page with:
- Search and filtering sidebar
- Property grid (cards view)
- Pagination controls
- Filter by: name, city, type, status
- "New Property" button (admin-only)

### Create Property
**Path:** `src/app/(dashboard)/properties/new/`

Property creation form with:
- Multi-section form layout
- Property type selector
- Amenities management
- Form validation and error handling
- Success redirect to property detail page

### Property Detail
**Path:** `src/app/(dashboard)/properties/[id]/`

Property overview with:
- Hero image carousel (placeholder)
- Property stats dashboard
- Tab navigation (Overview, Rooms, Documents, Inspections, Analytics)
- Owner information
- Description and amenities display
- Quick action buttons

### Room Management
**Path:** `src/app/(dashboard)/properties/[id]/rooms/`

Room management interface with:
- Room grid/list view
- Filter sidebar (type, price range)
- Availability calendar (30-day view)
- Room details (capacity, amenities)
- Add/Edit room buttons
- Pagination

### Property Inspections
**Path:** `src/app/(dashboard)/properties/[id]/inspections/`

Inspection management with:
- Upcoming inspections section
- Complete inspection history
- Filter sidebar (status, type)
- Inspection cards (type, date, status, rating)
- Schedule inspection button
- Pagination

---

## Database Schema Integration

The following Prisma models are fully utilized:

### Property Model
- Core fields: name, description, address, city, country
- Enums: PropertyType, PropertyStatus
- Relations: owner, manager, rooms, documents, inspections

### Room Model
- Core fields: name, type, price, capacity, available, amenities
- Relations: property, bookings, inventories

### RoomInventory Model
- Tracks daily availability, blocks, and price overrides
- Fields: date, isAvailable, isBlocked, blockReason, price

### PropertyInspection Model
- Fields: type, findings (JSON), overallRating, status, photos
- Relations: property, inspector (User)

### PropertyDocument Model
- Document storage with expiry tracking
- Fields: name, type, fileUrl, uploadedBy, expiryDate

---

## Security & Authorization

### Role-Based Access Control

**Public Procedures:**
- Property listing and details (read-only)
- Property statistics (aggregated data)
- Room availability views

**Owner Procedures:**
- Create/update own properties
- Update property details (not ownership)
- Cannot delete (decommission instead)

**Staff Procedures:**
- Room management (CRUD)
- Inspection scheduling and completion
- Document uploads
- Inventory management

**Admin Procedures:**
- Full access to all operations
- Property decommissioning
- User/role management override

---

## API Usage Examples

### Create Property
```typescript
const property = await trpc.property.create.mutate({
  name: "Luxury Beach Villa",
  description: "Beautiful beachfront property",
  address: "123 Ocean Lane",
  city: "Miami",
  country: "USA",
  propertyType: "VILLA",
  amenities: ["Wi-Fi", "Pool", "Gym"],
});
```

### List Properties with Filters
```typescript
const { properties, meta } = await trpc.property.list.query({
  page: 1,
  limit: 20,
  city: "Miami",
  propertyType: "VILLA",
  searchTerm: "beach",
});
```

### Create Room
```typescript
const room = await trpc.property.room.create.mutate({
  propertyId: "property-id",
  name: "Master Suite",
  type: "SUITE",
  price: 350,
  capacity: 2,
  amenities: ["Ocean View", "Hot Tub"],
});
```

### Update Room Inventory (Price Override & Blocking)
```typescript
await trpc.property.room.updateInventory.mutate({
  roomId: "room-id",
  data: {
    dates: [new Date("2024-12-25"), new Date("2024-12-26")],
    price: 500, // Holiday premium
    isBlocked: false,
  },
});
```

### Schedule Inspection
```typescript
const inspection = await trpc.property.inspection.create.mutate({
  propertyId: "property-id",
  inspectorId: "user-id",
  inspectionDate: new Date("2024-04-15"),
  type: "ANNUAL",
});
```

### Complete Inspection
```typescript
await trpc.property.inspection.complete.mutate({
  id: "inspection-id",
  data: {
    overallRating: 4.5,
    findings: {
      plumbing: "Good",
      electrical: "Needs attention",
      cleaning: "Excellent",
    },
    photos: ["https://example.com/photo1.jpg"],
  },
});
```

---

## File Structure

```
src/
├── server/
│   ├── services/
│   │   ├── property.service.ts          (PropertyService class)
│   │   ├── room.service.ts              (RoomService class)
│   │   ├── inspection.service.ts        (InspectionService class)
│   │   └── booking.service.ts           (existing)
│   └── routers/
│       ├── property.ts                  (tRPC property router - UPDATED)
│       ├── booking.ts                   (existing)
│       └── _app.ts                      (router aggregation)
│
├── components/
│   └── property/
│       ├── PropertyStats.tsx
│       ├── RoomGrid.tsx
│       ├── AvailabilityGrid.tsx
│       ├── InspectionCard.tsx
│       └── PropertyForm.tsx
│
├── app/
│   └── (dashboard)/
│       └── properties/
│           ├── page.tsx                 (Property list)
│           ├── new/page.tsx             (Create property)
│           └── [id]/
│               ├── page.tsx             (Property detail)
│               ├── rooms/page.tsx       (Room management)
│               └── inspections/page.tsx (Inspection management)
│
└── lib/
    └── validations/
        └── index.ts                     (Zod schemas - UPDATED)
```

---

## Key Features Implemented

### Property Management
- ✅ CRUD operations
- ✅ Status tracking (ACTIVE, MAINTENANCE, DECOMMISSIONED)
- ✅ Occupancy analytics
- ✅ Revenue tracking
- ✅ Average rating calculation
- ✅ Contract details storage
- ✅ Compliance certifications tracking

### Room Management
- ✅ Room types (SINGLE, DOUBLE, SUITE, DELUXE, STANDARD, PENTHOUSE)
- ✅ Dynamic pricing per room
- ✅ Capacity tracking
- ✅ Amenities per room
- ✅ Availability status
- ✅ 30-day calendar view
- ✅ Price overrides by date
- ✅ Date range blocking

### Inventory Management
- ✅ Daily availability tracking
- ✅ Block reasons
- ✅ Price overrides
- ✅ Occupancy reports

### Inspection Management
- ✅ Inspection scheduling
- ✅ Multiple inspection types
- ✅ Inspector assignment
- ✅ Findings documentation
- ✅ Rating system
- ✅ Photo uploads
- ✅ Status tracking

### Property Documents
- ✅ Document uploads
- ✅ Document types
- ✅ Expiry tracking
- ✅ Uploader tracking
- ✅ Pagination

---

## Testing & Validation

All services include:
- Input validation via Zod schemas
- Error handling with descriptive messages
- Database constraint checks
- Authorization validation
- Pagination support

---

## Performance Considerations

- Indexing on: propertyId, ownerId, status, city, type
- Efficient date-range queries for occupancy
- Relation loading optimized with Prisma `include`
- Pagination with cursor support (optional future enhancement)

---

## Future Enhancements

1. **Analytics Dashboard**
   - Revenue trend charts
   - Occupancy heatmaps
   - Booking source analytics

2. **Advanced Filtering**
   - Amenity-based search
   - Custom date range filters
   - Booking pattern analysis

3. **Automation**
   - Auto-pricing based on demand
   - Automatic inspection reminders
   - Document expiry notifications

4. **Integration**
   - Calendar sync (Google, Outlook)
   - Channel manager integrations
   - Payment gateway connections

5. **Reporting**
   - PDF report generation
   - Excel exports
   - Custom report builder

---

## Conclusion

Module M3 provides a production-ready property management system with comprehensive CRUD operations, real-time occupancy tracking, inspection management, and a polished user interface. All components are fully typed with TypeScript and validated with Zod schemas.
