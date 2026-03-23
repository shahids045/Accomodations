/**
 * Re-export and extend eligibility types for easier import
 * This file centralizes all type definitions for the eligibility engine
 */

export {
  DateRange,
  EligibilityCondition,
  EntitlementConfig,
  RestrictionConfig,
  EligibilityRule,
  EligibilityCheckRequest,
  RemainingEntitlement,
  EligibilityViolation,
  EligibilityResult,
  EntitlementBalance,
  PropertyFilter,
  DateValidation,
} from './eligibility-engine';

export {
  EligibilityEngine,
  GRADE_A_RULES,
  GRADE_B_RULES,
  GRADE_C_RULES,
  GRADE_D_RULES,
  CONTRACTOR_RULES,
  FAM_TRIP_RULES,
  DEFAULT_RULES,
} from './eligibility-engine';

/**
 * Zod schemas for validation (optional, can be added if using Zod)
 * These are examples for use with tRPC validation
 */

// Example Zod import (if Zod is available):
// import { z } from 'zod';

/**
 * Example validation schema for EligibilityCheckRequest
 * Uncomment and customize based on your validation library
 *
 * export const EligibilityCheckRequestSchema = z.object({
 *   employeeId: z.string().min(1),
 *   gradeLevel: z.enum(['A', 'B', 'C', 'D']),
 *   yearsOfService: z.number().min(0),
 *   department: z.string().min(1),
 *   employeeType: z.enum(['PERMANENT', 'CONTRACTOR']),
 *   region: z.string().min(1),
 *   propertyId: z.string().min(1),
 *   propertyType: z.enum(['HOTEL', 'APARTMENT', 'VILLA', 'RESORT', 'CLUBHOUSE']),
 *   roomType: z.string().min(1),
 *   dailyRate: z.number().min(0),
 *   checkInDate: z.coerce.date(),
 *   checkOutDate: z.coerce.date(),
 *   guestCount: z.number().min(0),
 *   currentYearUsedNights: z.number().min(0),
 *   activeConcurrentBookings: z.number().min(0),
 *   lastBookingEndDate: z.date().optional(),
 * });
 */
