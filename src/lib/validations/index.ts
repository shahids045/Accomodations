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
  minRating: z.number().min(0).max(5).optional(),
  searchTerm: z.string().optional(),
  ownerId: idSchema.optional(),
});

export type PropertyFilterInput = z.infer<typeof propertyFilterSchema>;

// ============================================================================
// Room Schemas
// ============================================================================

export const roomCreateSchema = z.object({
  propertyId: idSchema,
  name: z.string().min(2).max(100),
  type: z.string().min(2),
  price: z.number().positive(),
  capacity: z.number().int().positive(),
  amenities: z.array(z.string()).default([]),
});

export type RoomCreateInput = z.infer<typeof roomCreateSchema>;

export const roomUpdateSchema = z.object({
  id: idSchema,
  name: z.string().min(2).max(100).optional(),
  type: z.string().min(2).optional(),
  price: z.number().positive().optional(),
  capacity: z.number().int().positive().optional(),
  available: z.boolean().optional(),
  amenities: z.array(z.string()).optional(),
});

export type RoomUpdateInput = z.infer<typeof roomUpdateSchema>;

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
