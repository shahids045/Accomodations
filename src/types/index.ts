import type { Prisma } from '@prisma/client';

// ============================================================================
// Prisma Generated Types (Re-exports)
// ============================================================================
export type {
  User,
  Property,
  Room,
  Booking,
  Review,
  Payment,
  Prisma,
} from '@prisma/client';

// ============================================================================
// API Response Wrapper Types
// ============================================================================

/**
 * Standard API response wrapper for all endpoints
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  metadata?: {
    timestamp: string;
    version: string;
  };
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
}

/**
 * API Error response
 */
export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
  timestamp: string;
}

// ============================================================================
// Filter and Sort Types for List Endpoints
// ============================================================================

export type SortOrder = 'asc' | 'desc';

export interface ListQuery {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export interface PropertyFilter extends ListQuery {
  city?: string;
  country?: string;
  minRating?: number;
  searchTerm?: string;
  ownerId?: string;
}

export interface BookingFilter extends ListQuery {
  userId?: string;
  propertyId?: string;
  status?: string;
  checkInAfter?: Date;
  checkInBefore?: Date;
}

export interface ReviewFilter extends ListQuery {
  propertyId?: string;
  userId?: string;
  minRating?: number;
  maxRating?: number;
}

// ============================================================================
// User-Related Types
// ============================================================================

export enum UserRole {
  ADMIN = 'ADMIN',
  PROPERTY_OWNER = 'PROPERTY_OWNER',
  GUEST = 'GUEST',
  STAFF = 'STAFF',
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  image?: string;
  role: UserRole;
}

// ============================================================================
// Booking Status Type
// ============================================================================

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}
