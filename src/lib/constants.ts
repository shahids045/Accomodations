export const APP_NAME = 'Accommodation';
export const APP_DESCRIPTION = 'Enterprise Hospitality Platform';

export const BOOKING_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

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
] as const;
