// ============================================================================
// Application Constants
// ============================================================================

export const APP_NAME = 'Accommodation Management System';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Enterprise-grade Accommodation Management Platform';
export const APP_AUTHOR = 'Accommodation Team';

// ============================================================================
// Pagination Defaults
// ============================================================================

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

// ============================================================================
// Date Format Constants
// ============================================================================

export const DATE_FORMAT = 'MMM dd, yyyy';
export const DATETIME_FORMAT = 'MMM dd, yyyy h:mm a';
export const TIME_FORMAT = 'h:mm a';
export const DATE_ISO_FORMAT = 'yyyy-MM-dd';

// ============================================================================
// Status Constants
// ============================================================================

export const BOOKING_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
} as const;

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
};

export const BOOKING_STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-blue-100 text-blue-800',
};

export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
};

export const PAYMENT_STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-blue-100 text-blue-800',
};

// ============================================================================
// Room & Property Constants
// ============================================================================

export const ROOM_TYPES = [
  'Single',
  'Double',
  'Suite',
  'Deluxe',
  'Penthouse',
  'Villa',
] as const;

export const AMENITIES = [
  'Wi-Fi',
  'Air Conditioning',
  'Pool',
  'Gym',
  'Parking',
  'Kitchen',
  'Washer/Dryer',
  'TV',
  'Heating',
  'Pet Friendly',
  'Hot Tub',
  'Balcony',
  'Room Service',
  'Concierge',
] as const;

// ============================================================================
// User Roles and Permissions
// ============================================================================

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  PROPERTY_OWNER: 'PROPERTY_OWNER',
  GUEST: 'GUEST',
  STAFF: 'STAFF',
} as const;

export const ROLE_HIERARCHY: Record<string, number> = {
  ADMIN: 4,
  PROPERTY_OWNER: 3,
  STAFF: 2,
  GUEST: 1,
};

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrator',
  PROPERTY_OWNER: 'Property Owner',
  GUEST: 'Guest',
  STAFF: 'Staff',
};

// ============================================================================
// API Constants
// ============================================================================

export const API_VERSION = 'v1';
export const API_TIMEOUT = 30000; // milliseconds

// ============================================================================
// Navigation Constants
// ============================================================================

export const NAVIGATION_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Properties', href: '/properties', icon: 'Building2' },
  { label: 'Bookings', href: '/bookings', icon: 'Calendar' },
  { label: 'Reviews', href: '/reviews', icon: 'MessageSquare' },
  { label: 'Payments', href: '/payments', icon: 'CreditCard' },
  { label: 'Users', href: '/users', icon: 'Users' },
  { label: 'Settings', href: '/settings', icon: 'Settings' },
] as const;

// ============================================================================
// Validation Constants
// ============================================================================

export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 5000,
  MAX_AMENITIES: 20,
} as const;
