import { z } from 'zod';
import { VALIDATION } from '@/lib/constants';

// ============================================================================
// Pagination Schemas
// ============================================================================

export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// ============================================================================
// Date Range Schema
// ============================================================================

export const dateRangeSchema = z
  .object({
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
  })
  .refine(
    (data) => data.startDate <= data.endDate,
    'Start date must be before end date'
  );

export type DateRangeInput = z.infer<typeof dateRangeSchema>;

// ============================================================================
// ID Schema (CUID)
// ============================================================================

export const idSchema = z.string().cuid2('Invalid ID format');

export type IdInput = z.infer<typeof idSchema>;

// ============================================================================
// Email & Phone Schemas
// ============================================================================

export const emailSchema = z.string().email('Invalid email address');

export const phoneSchema = z
  .string()
  .regex(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, {
    message: 'Invalid phone number',
  });

// ============================================================================
// User Schemas
// ============================================================================

export const userCreateSchema = z.object({
  email: emailSchema,
  name: z.string().min(VALIDATION.MIN_NAME_LENGTH).max(VALIDATION.MAX_NAME_LENGTH),
  password: z
    .string()
    .min(VALIDATION.MIN_PASSWORD_LENGTH, 'Password must be at least 8 characters')
    .max(VALIDATION.MAX_PASSWORD_LENGTH),
  role: z.enum(['ADMIN', 'PROPERTY_OWNER', 'GUEST', 'STAFF']).default('GUEST'),
});

export type UserCreateInput = z.infer<typeof userCreateSchema>;

export const userUpdateSchema = z.object({
  id: idSchema,
  email: emailSchema.optional(),
  name: z.string().min(VALIDATION.MIN_NAME_LENGTH).max(VALIDATION.MAX_NAME_LENGTH).optional(),
  image: z.string().url().optional(),
  role: z.enum(['ADMIN', 'PROPERTY_OWNER', 'GUEST', 'STAFF']).optional(),
});

export type UserUpdateInput = z.infer<typeof userUpdateSchema>;

// ============================================================================
// Property Schemas
// ============================================================================

export const propertyCreateSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(VALIDATION.MAX_DESCRIPTION_LENGTH),
  address: z.string().min(5),
  city: z.string().min(2),
  country: z.string().min(2),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  images: z.array(z.string().url()).default([]),
  amenities: z.array(z.string()).max(VALIDATION.MAX_AMENITIES).default([]),
});

export type PropertyCreateInput = z.infer<typeof propertyCreateSchema>;

export const propertyUpdateSchema = z.object({
  id: idSchema,
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(VALIDATION.MAX_DESCRIPTION_LENGTH).optional(),
  address: z.string().min(5).optional(),
  city: z.string().min(2).optional(),
  country: z.string().min(2).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  images: z.array(z.string().url()).optional(),
  amenities: z.array(z.string()).max(VALIDATION.MAX_AMENITIES).optional(),
});

export type PropertyUpdateInput = z.infer<typeof propertyUpdateSchema>;

export const propertyFilterSchema = paginationSchema.extend({
  city: z.string().optional(),
  country: z.string().optional(),
  propertyType: z.enum(['HOTEL', 'APARTMENT', 'VILLA', 'RESORT', 'CLUBHOUSE']).optional(),
  status: z.enum(['ACTIVE', 'MAINTENANCE', 'DECOMMISSIONED']).optional(),
  searchTerm: z.string().optional(),
  ownerId: idSchema.optional(),
  minRating: z.number().min(0).max(5).optional(),
});

export type PropertyFilterInput = z.infer<typeof propertyFilterSchema>;

export const propertyFullCreateSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(VALIDATION.MAX_DESCRIPTION_LENGTH),
  address: z.string().min(5),
  city: z.string().min(2),
  country: z.string().min(2),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  propertyType: z.enum(['HOTEL', 'APARTMENT', 'VILLA', 'RESORT', 'CLUBHOUSE']),
  managerId: idSchema.optional(),
  images: z.array(z.string().url()).default([]),
  amenities: z.array(z.string()).max(VALIDATION.MAX_AMENITIES).default([]),
  contractDetails: z.record(z.unknown()).optional(),
  complianceCertifications: z.record(z.unknown()).optional(),
});

export type PropertyFullCreateInput = z.infer<typeof propertyFullCreateSchema>;

// ============================================================================
// Room Schemas
// ============================================================================

export const roomCreateSchema = z.object({
  propertyId: idSchema,
  name: z.string().min(2).max(100),
  type: z.enum(['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE', 'STANDARD', 'PENTHOUSE']),
  price: z.number().positive(),
  capacity: z.number().int().positive(),
  amenities: z.array(z.string()).default([]),
});

export type RoomCreateInput = z.infer<typeof roomCreateSchema>;

export const roomUpdateSchema = z.object({
  id: idSchema,
  name: z.string().min(2).max(100).optional(),
  type: z.enum(['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE', 'STANDARD', 'PENTHOUSE']).optional(),
  price: z.number().positive().optional(),
  capacity: z.number().int().positive().optional(),
  available: z.boolean().optional(),
  amenities: z.array(z.string()).optional(),
});

export type RoomUpdateInput = z.infer<typeof roomUpdateSchema>;

export const roomFilterSchema = paginationSchema.extend({
  type: z.enum(['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE', 'STANDARD', 'PENTHOUSE']).optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  minCapacity: z.number().int().optional(),
  available: z.boolean().optional(),
});

export type RoomFilterInput = z.infer<typeof roomFilterSchema>;

export const inventoryUpdateSchema = z.object({
  dates: z.array(z.coerce.date()),
  isAvailable: z.boolean().optional(),
  isBlocked: z.boolean().optional(),
  blockReason: z.string().optional(),
  price: z.number().positive().optional(),
});

export type InventoryUpdateInput = z.infer<typeof inventoryUpdateSchema>;

// ============================================================================
// Inspection Schemas
// ============================================================================

export const inspectionCreateSchema = z.object({
  propertyId: idSchema,
  inspectorId: idSchema,
  inspectionDate: z.coerce.date(),
  type: z.string().min(2),
});

export type InspectionCreateInput = z.infer<typeof inspectionCreateSchema>;

export const inspectionCompleteSchema = z.object({
  id: idSchema,
  findings: z.record(z.unknown()).optional(),
  overallRating: z.number().min(0).max(5).optional(),
  photos: z.array(z.string().url()).optional(),
});

export type InspectionCompleteInput = z.infer<typeof inspectionCompleteSchema>;

export const inspectionFilterSchema = paginationSchema.extend({
  propertyId: idSchema.optional(),
  inspectorId: idSchema.optional(),
  status: z.enum(['PENDING', 'COMPLETED']).optional(),
  type: z.string().optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
});

export type InspectionFilterInput = z.infer<typeof inspectionFilterSchema>;

// ============================================================================
// Property Document Schemas
// ============================================================================

export const propertyDocumentUploadSchema = z.object({
  propertyId: idSchema,
  name: z.string().min(2).max(200),
  type: z.string().min(2).max(50),
  fileUrl: z.string().url(),
  expiryDate: z.coerce.date().optional(),
});

export type PropertyDocumentUploadInput = z.infer<typeof propertyDocumentUploadSchema>;

// ============================================================================
// Booking Schemas
// ============================================================================

export const bookingCreateSchema = z
  .object({
    userId: idSchema,
    roomId: idSchema,
    propertyId: idSchema,
    checkIn: z.coerce.date(),
    checkOut: z.coerce.date(),
    totalPrice: z.number().positive(),
  })
  .refine(
    (data) => data.checkIn < data.checkOut,
    'Check-out date must be after check-in date'
  );

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;

export const bookingUpdateSchema = z.object({
  id: idSchema,
  checkIn: z.coerce.date().optional(),
  checkOut: z.coerce.date().optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  totalPrice: z.number().positive().optional(),
});

export type BookingUpdateInput = z.infer<typeof bookingUpdateSchema>;

export const bookingFilterSchema = paginationSchema.extend({
  userId: idSchema.optional(),
  propertyId: idSchema.optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  checkInAfter: z.coerce.date().optional(),
  checkInBefore: z.coerce.date().optional(),
});

export type BookingFilterInput = z.infer<typeof bookingFilterSchema>;

// ============================================================================
// Review Schemas
// ============================================================================

export const reviewCreateSchema = z.object({
  userId: idSchema,
  propertyId: idSchema,
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000),
});

export type ReviewCreateInput = z.infer<typeof reviewCreateSchema>;

export const reviewUpdateSchema = z.object({
  id: idSchema,
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional(),
});

export type ReviewUpdateInput = z.infer<typeof reviewUpdateSchema>;

export const reviewFilterSchema = paginationSchema.extend({
  propertyId: idSchema.optional(),
  userId: idSchema.optional(),
  minRating: z.number().int().min(1).max(5).optional(),
  maxRating: z.number().int().min(1).max(5).optional(),
});

export type ReviewFilterInput = z.infer<typeof reviewFilterSchema>;

// ============================================================================
// Payment Schemas
// ============================================================================

export const paymentCreateSchema = z.object({
  bookingId: idSchema,
  amount: z.number().positive(),
  currency: z.string().length(3).default('USD'),
  method: z.string().min(2),
});

export type PaymentCreateInput = z.infer<typeof paymentCreateSchema>;

export const paymentUpdateSchema = z.object({
  id: idSchema,
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED']),
  transactionId: z.string().optional(),
});

export type PaymentUpdateInput = z.infer<typeof paymentUpdateSchema>;

// ============================================================================
// Employee Profile Schemas
// ============================================================================

export const employeeProfileUpdateSchema = z.object({
  department: z.string().min(1).optional(),
  gradeLevel: z.string().min(1).optional(),
  yearsOfService: z.number().int().nonnegative().optional(),
  entitlementBalance: z.number().nonnegative().optional(),
  entitlementUsed: z.number().nonnegative().optional(),
});

export type EmployeeProfileUpdateInput = z.infer<typeof employeeProfileUpdateSchema>;

// ============================================================================
// Guest Profile Schemas
// ============================================================================

export const guestProfileUpdateSchema = z.object({
  preferences: z.record(z.unknown()).optional(),
  dietaryRequirements: z.string().max(500).optional(),
  accessibilityNeeds: z.string().max(500).optional(),
});

export type GuestProfileUpdateInput = z.infer<typeof guestProfileUpdateSchema>;

// ============================================================================
// Notification Schemas
// ============================================================================

export const notificationListSchema = paginationSchema.extend({
  type: z.enum([
    'BOOKING_CONFIRMATION',
    'BOOKING_CANCELLATION',
    'PAYMENT_RECEIVED',
    'MAINTENANCE_UPDATE',
    'SECURITY_ALERT',
    'SYSTEM_ANNOUNCEMENT',
    'TASK_ASSIGNMENT',
    'REMINDER',
    'OTHER',
  ]).optional(),
  isRead: z.boolean().optional(),
});

export type NotificationListInput = z.infer<typeof notificationListSchema>;

export const notificationCreateSchema = z.object({
  type: z.enum([
    'BOOKING_CONFIRMATION',
    'BOOKING_CANCELLATION',
    'PAYMENT_RECEIVED',
    'MAINTENANCE_UPDATE',
    'SECURITY_ALERT',
    'SYSTEM_ANNOUNCEMENT',
    'TASK_ASSIGNMENT',
    'REMINDER',
    'OTHER',
  ]),
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
  actionUrl: z.string().url().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type NotificationCreateInput = z.infer<typeof notificationCreateSchema>;

// ============================================================================
// Clubhouse & Amenities Schemas
// ============================================================================

export const amenityCreateSchema = z.object({
  propertyId: idSchema,
  name: z.string().min(2).max(100),
  type: z.enum([
    'GYM',
    'POOL',
    'SPA',
    'RESTAURANT',
    'CONFERENCE_ROOM',
    'LOUNGE',
    'PARKING',
    'LAUNDRY',
  ]),
  description: z.string().max(1000).optional(),
  capacity: z.number().int().positive().optional(),
  operatingHours: z
    .object({
      openTime: z.string().regex(/^\d{2}:\d{2}$/),
      closeTime: z.string().regex(/^\d{2}:\d{2}$/),
      closedDays: z.array(z.number().int().min(0).max(6)).optional(),
    })
    .optional(),
  pricing: z
    .object({
      type: z.enum(['per_hour', 'per_session', 'included_in_membership']),
      price: z.number().positive().optional(),
      currency: z.string().length(3).optional(),
      sessionDuration: z.number().positive().optional(),
    })
    .optional(),
  photos: z.array(z.string().url()).optional(),
});

export type AmenityCreateInput = z.infer<typeof amenityCreateSchema>;

export const amenityUpdateSchema = z.object({
  id: idSchema,
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(1000).optional(),
  capacity: z.number().int().positive().optional(),
  operatingHours: z
    .object({
      openTime: z.string().regex(/^\d{2}:\d{2}$/),
      closeTime: z.string().regex(/^\d{2}:\d{2}$/),
      closedDays: z.array(z.number().int().min(0).max(6)).optional(),
    })
    .optional(),
  pricing: z
    .object({
      type: z.enum(['per_hour', 'per_session', 'included_in_membership']),
      price: z.number().positive().optional(),
      currency: z.string().length(3).optional(),
      sessionDuration: z.number().positive().optional(),
    })
    .optional(),
  photos: z.array(z.string().url()).optional(),
  isActive: z.boolean().optional(),
});

export type AmenityUpdateInput = z.infer<typeof amenityUpdateSchema>;

export const amenityBookingSchema = z.object({
  amenityId: idSchema,
  date: z.coerce.date(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  guestCount: z.number().int().positive().default(1),
  specialRequests: z.string().max(500).optional(),
});

export type AmenityBookingInput = z.infer<typeof amenityBookingSchema>;

export const membershipCreateSchema = z.object({
  membershipType: z.enum(['GOLD', 'SILVER', 'BRONZE', 'STANDARD']),
  durationMonths: z.number().int().positive().default(12),
});

export type MembershipCreateInput = z.infer<typeof membershipCreateSchema>;

export const membershipRenewSchema = z.object({
  durationMonths: z.number().int().positive().default(12),
});

export type MembershipRenewInput = z.infer<typeof membershipRenewSchema>;
