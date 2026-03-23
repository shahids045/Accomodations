/**
 * Eligibility Matrix Engine for AMS (Accommodation Management System)
 *
 * Determines which accommodations employees are eligible to book based on:
 * - Grade level
 * - Years of service
 * - Department
 * - Entitlement balance
 * - Business rules
 *
 * @module eligibility-engine
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Date range with start and end dates
 */
export interface DateRange {
  startDate: Date;
  endDate: Date;
  reason?: string;
}

/**
 * Eligibility condition to match against employee profile
 */
export interface EligibilityCondition {
  field: 'gradeLevel' | 'yearsOfService' | 'department' | 'employeeType' | 'region';
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'notIn';
  value: string | number | (string | number)[];
}

/**
 * Entitlement configuration for accommodation benefits
 */
export interface EntitlementConfig {
  /** Maximum nights allowed per calendar year */
  maxNightsPerYear: number;
  /** Maximum consecutive nights in a single booking */
  maxNightsPerBooking: number;
  /** Maximum number of concurrent bookings allowed */
  maxConcurrentBookings: number;
  /** Property types employee can book (HOTEL, APARTMENT, VILLA, RESORT, CLUBHOUSE) */
  allowedPropertyTypes: string[];
  /** Room types allowed (SINGLE, DOUBLE, SUITE, DELUXE, etc.) */
  allowedRoomTypes: string[];
  /** Maximum daily rate employee is entitled to */
  maxDailyRate: number;
  /** How many days in advance can book (e.g., 365 for 1 year) */
  advanceBookingDays: number;
  /** Whether FAM trips are allowed */
  allowFAMTrips: boolean;
  /** Whether guest accompaniment is allowed */
  allowGuestAccompaniment: boolean;
  /** Maximum number of guests allowed per booking */
  maxGuests: number;
}

/**
 * Restriction configuration limiting booking behavior
 */
export interface RestrictionConfig {
  /** Dates when no bookings are allowed */
  blackoutDates: DateRange[];
  /** Specific properties that cannot be booked */
  blackoutProperties: string[];
  /** Required approval level (1=Manager, 2=Senior Manager, 3=Director) */
  requiredApprovalLevel: 1 | 2 | 3;
  /** Minimum days required between booking end and next booking start */
  coolingPeriodDays: number;
  /** Percentage reduction in entitlement during peak season (0-100) */
  peakSeasonReduction: number;
}

/**
 * Complete eligibility rule combining conditions with entitlements and restrictions
 */
export interface EligibilityRule {
  id: string;
  name: string;
  description: string;
  /** Higher priority = evaluated first */
  priority: number;
  /** All conditions must match (AND logic) */
  conditions: EligibilityCondition[];
  entitlements: EntitlementConfig;
  restrictions: RestrictionConfig;
  isActive: boolean;
  /** Rule effective date range */
  effectiveFrom: Date;
  effectiveUntil: Date;
}

/**
 * Eligibility check request containing employee and booking details
 */
export interface EligibilityCheckRequest {
  employeeId: string;
  gradeLevel: string;
  yearsOfService: number;
  department: string;
  employeeType: string;
  region: string;
  propertyId: string;
  propertyType: string;
  roomType: string;
  dailyRate: number;
  checkInDate: Date;
  checkOutDate: Date;
  guestCount: number;
  currentYearUsedNights: number;
  activeConcurrentBookings: number;
  lastBookingEndDate?: Date;
}

/**
 * Remaining entitlement summary
 */
export interface RemainingEntitlement {
  nightsRemaining: number;
  maxBookableNights: number;
  concurrentBookingsRemaining: number;
}

/**
 * Individual eligibility violation
 */
export interface EligibilityViolation {
  code: string;
  field: string;
  message: string;
  severity: 'ERROR' | 'WARNING';
}

/**
 * Complete eligibility check result
 */
export interface EligibilityResult {
  isEligible: boolean;
  matchedRule: EligibilityRule | null;
  violations: EligibilityViolation[];
  warnings: string[];
  remainingEntitlement: RemainingEntitlement;
  requiredApprovalLevel: 1 | 2 | 3;
  recommendations: string[];
}

/**
 * Entitlement balance summary
 */
export interface EntitlementBalance {
  totalNightsPerYear: number;
  usedNightsThisYear: number;
  remainingNights: number;
  percentageUsed: number;
}

/**
 * Property filter for search results
 */
export interface PropertyFilter {
  allowedPropertyTypes: string[];
  allowedRoomTypes: string[];
  maxDailyRate: number;
  blacklistedPropertyIds: string[];
}

/**
 * Date validation result
 */
export interface DateValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  nights: number;
}

// ============================================================================
// ELIGIBILITY ENGINE CLASS
// ============================================================================

/**
 * Production-grade eligibility engine for accommodation bookings
 *
 * Evaluates employee eligibility based on configurable rules, entitlements,
 * and business restrictions. Supports complex conditions, approval workflows,
 * and dynamic entitlement calculations.
 */
export class EligibilityEngine {
  private rules: EligibilityRule[];
  private peakSeasonRanges: DateRange[] = [
    { startDate: new Date(2024, 11, 20), endDate: new Date(2025, 0, 5), reason: 'Christmas/New Year' },
    { startDate: new Date(2025, 6, 1), endDate: new Date(2025, 8, 30), reason: 'Summer' },
  ];

  /**
   * Initialize the engine with eligibility rules
   * @param rules - Array of eligibility rules sorted by priority
   */
  constructor(rules: EligibilityRule[]) {
    this.rules = rules.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Check if an employee is eligible to make a booking
   *
   * @param request - Eligibility check request with employee and booking details
   * @returns Detailed eligibility result with violations and recommendations
   */
  checkEligibility(request: EligibilityCheckRequest): EligibilityResult {
    const violations: EligibilityViolation[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];

    // Find matching rule
    const matchedRule = this.findMatchingRule(request);
    if (!matchedRule) {
      violations.push({
        code: 'NO_MATCHING_RULE',
        field: 'general',
        message: 'No eligibility rule matches this employee profile',
        severity: 'ERROR',
      });
      return this.createResult(false, null, violations, warnings, recommendations);
    }

    // Check rule is currently active
    const now = new Date();
    if (now < matchedRule.effectiveFrom || now > matchedRule.effectiveUntil) {
      violations.push({
        code: 'RULE_INACTIVE',
        field: 'general',
        message: 'Matched rule is not currently active',
        severity: 'ERROR',
      });
      return this.createResult(false, null, violations, warnings, recommendations);
    }

    // Validate booking dates
    const dateValidation = this.validateBookingDates(request, matchedRule);
    if (!dateValidation.isValid) {
      dateValidation.errors.forEach((error) => {
        violations.push({
          code: 'INVALID_DATES',
          field: 'dates',
          message: error,
          severity: 'ERROR',
        });
      });
    }
    warnings.push(...dateValidation.warnings);

    // Validate entitlements
    const nights = this.calculateNights(request.checkInDate, request.checkOutDate);
    const entitlementViolations = this.validateEntitlements(
      request,
      nights,
      matchedRule.entitlements,
    );
    violations.push(...entitlementViolations);

    // Validate property eligibility
    const propertyViolations = this.validateProperty(request, matchedRule);
    violations.push(...propertyViolations);

    // Validate guests
    if (request.guestCount > matchedRule.entitlements.maxGuests) {
      violations.push({
        code: 'GUEST_LIMIT_EXCEEDED',
        field: 'guestCount',
        message: `Maximum ${matchedRule.entitlements.maxGuests} guests allowed, requested ${request.guestCount}`,
        severity: 'ERROR',
      });
    }

    // Calculate remaining entitlements
    const remainingEntitlement = this.calculateRemainingEntitlement(
      request,
      nights,
      matchedRule.entitlements,
      matchedRule.restrictions,
    );

    // Determine if eligible
    const isEligible = violations.length === 0;

    // Calculate approval level
    const requiredApprovalLevel = this.calculateApprovalLevel(request, matchedRule);

    // Generate recommendations
    if (!isEligible) {
      recommendations.push(...this.generateRecommendations(violations, matchedRule));
    }

    return this.createResult(
      isEligible,
      matchedRule,
      violations,
      warnings,
      recommendations,
      remainingEntitlement,
      requiredApprovalLevel,
    );
  }

  /**
   * Get entitlement balance for an employee
   *
   * @param employeeId - Employee identifier
   * @param gradeLevel - Employee grade level
   * @param yearUsedNights - Nights already used this year
   * @returns Entitlement balance summary
   */
  getEntitlementBalance(
    employeeId: string,
    gradeLevel: string,
    yearUsedNights: number,
  ): EntitlementBalance {
    const rule = this.rules.find((r) => {
      const gradeLevelCondition = r.conditions.find((c) => c.field === 'gradeLevel');
      return (
        r.isActive &&
        gradeLevelCondition &&
        ((typeof gradeLevelCondition.value === 'string' &&
          gradeLevelCondition.value === gradeLevel) ||
          (Array.isArray(gradeLevelCondition.value) &&
            gradeLevelCondition.value.includes(gradeLevel)))
      );
    });

    const totalNights = rule?.entitlements.maxNightsPerYear || 15;
    const remainingNights = Math.max(0, totalNights - yearUsedNights);
    const percentageUsed = (yearUsedNights / totalNights) * 100;

    return {
      totalNightsPerYear: totalNights,
      usedNightsThisYear: yearUsedNights,
      remainingNights,
      percentageUsed,
    };
  }

  /**
   * Get property filters based on employee profile
   *
   * @param gradeLevel - Employee grade level
   * @param employeeType - Type of employment
   * @returns Property filters for search
   */
  getAvailableProperties(gradeLevel: string, employeeType: string): PropertyFilter {
    const matchedRule = this.rules.find((r) => {
      if (!r.isActive) return false;
      const gradeCondition = r.conditions.find((c) => c.field === 'gradeLevel');
      const employeeTypeCondition = r.conditions.find((c) => c.field === 'employeeType');

      const gradeMatch =
        !gradeCondition ||
        (typeof gradeCondition.value === 'string'
          ? gradeCondition.value === gradeLevel
          : Array.isArray(gradeCondition.value) &&
            gradeCondition.value.includes(gradeLevel));

      const empTypeMatch =
        !employeeTypeCondition ||
        (typeof employeeTypeCondition.value === 'string'
          ? employeeTypeCondition.value === employeeType
          : Array.isArray(employeeTypeCondition.value) &&
            employeeTypeCondition.value.includes(employeeType));

      return gradeMatch && empTypeMatch;
    });

    if (!matchedRule) {
      return {
        allowedPropertyTypes: [],
        allowedRoomTypes: [],
        maxDailyRate: 0,
        blacklistedPropertyIds: [],
      };
    }

    return {
      allowedPropertyTypes: matchedRule.entitlements.allowedPropertyTypes,
      allowedRoomTypes: matchedRule.entitlements.allowedRoomTypes,
      maxDailyRate: matchedRule.entitlements.maxDailyRate,
      blacklistedPropertyIds: matchedRule.restrictions.blackoutProperties,
    };
  }

  /**
   * Validate booking dates against blackouts and cooling periods
   *
   * @param request - Eligibility check request
   * @param rule - The matched eligibility rule
   * @returns Date validation result
   */
  validateBookingDates(request: EligibilityCheckRequest, rule: EligibilityRule): DateValidation {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check if within advance booking window
    const now = new Date();
    const daysUntilCheckIn = Math.floor(
      (request.checkInDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysUntilCheckIn < 0) {
      errors.push('Check-in date cannot be in the past');
    } else if (daysUntilCheckIn > rule.entitlements.advanceBookingDays) {
      errors.push(
        `Cannot book more than ${rule.entitlements.advanceBookingDays} days in advance`,
      );
    }

    // Check blackout dates
    for (const blackout of rule.restrictions.blackoutDates) {
      if (this.dateRangesOverlap(request.checkInDate, request.checkOutDate, blackout)) {
        errors.push(
          `Booking overlaps with blackout period${blackout.reason ? `: ${blackout.reason}` : ''}`,
        );
      }
    }

    // Check cooling period
    if (request.lastBookingEndDate) {
      const daysSinceLastBooking = Math.floor(
        (request.checkInDate.getTime() - request.lastBookingEndDate.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (daysSinceLastBooking < rule.restrictions.coolingPeriodDays) {
        errors.push(
          `Must wait ${rule.restrictions.coolingPeriodDays} days between bookings, only ${daysSinceLastBooking} days have passed`,
        );
      }
    }

    // Check if dates in future
    if (request.checkOutDate <= request.checkInDate) {
      errors.push('Check-out date must be after check-in date');
    }

    const nights = errors.length === 0 ? this.calculateNights(request.checkInDate, request.checkOutDate) : 0;

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      nights,
    };
  }

  /**
   * Calculate required approval level for booking
   *
   * @param request - Eligibility check request
   * @param rule - The matched eligibility rule
   * @returns Approval level (1, 2, or 3)
   */
  calculateApprovalLevel(request: EligibilityCheckRequest, rule: EligibilityRule): number {
    let approvalLevel = rule.restrictions.requiredApprovalLevel;

    // Higher approval needed for peak season
    if (this.isPeakSeason(request.checkInDate)) {
      approvalLevel = Math.min(3, approvalLevel + 1);
    }

    // Higher approval needed if near entitlement limit
    const nightsRequested = this.calculateNights(request.checkInDate, request.checkOutDate);
    const percentageOfAnnual =
      (nightsRequested / rule.entitlements.maxNightsPerYear) * 100;
    if (percentageOfAnnual > 50) {
      approvalLevel = Math.min(3, approvalLevel + 1);
    }

    return approvalLevel;
  }

  // ========================================================================
  // PRIVATE HELPER METHODS
  // ========================================================================

  /**
   * Find first matching rule for employee profile
   */
  private findMatchingRule(request: EligibilityCheckRequest): EligibilityRule | null {
    for (const rule of this.rules) {
      if (!rule.isActive) continue;

      const now = new Date();
      if (now < rule.effectiveFrom || now > rule.effectiveUntil) continue;

      if (this.allConditionsMatch(request, rule.conditions)) {
        return rule;
      }
    }
    return null;
  }

  /**
   * Check if all conditions in a rule match
   */
  private allConditionsMatch(request: EligibilityCheckRequest, conditions: EligibilityCondition[]): boolean {
    return conditions.every((condition) => this.conditionMatches(request, condition));
  }

  /**
   * Check if a single condition matches
   */
  private conditionMatches(request: EligibilityCheckRequest, condition: EligibilityCondition): boolean {
    const fieldValue = this.getFieldValue(request, condition.field);

    switch (condition.operator) {
      case 'eq':
        return fieldValue === condition.value;
      case 'neq':
        return fieldValue !== condition.value;
      case 'gt':
        return (fieldValue as number) > (condition.value as number);
      case 'gte':
        return (fieldValue as number) >= (condition.value as number);
      case 'lt':
        return (fieldValue as number) < (condition.value as number);
      case 'lte':
        return (fieldValue as number) <= (condition.value as number);
      case 'in':
        return (condition.value as (string | number)[]).includes(fieldValue as string | number);
      case 'notIn':
        return !(condition.value as (string | number)[]).includes(fieldValue as string | number);
      default:
        return false;
    }
  }

  /**
   * Extract field value from request
   */
  private getFieldValue(
    request: EligibilityCheckRequest,
    field: string,
  ): string | number {
    switch (field) {
      case 'gradeLevel':
        return request.gradeLevel;
      case 'yearsOfService':
        return request.yearsOfService;
      case 'department':
        return request.department;
      case 'employeeType':
        return request.employeeType;
      case 'region':
        return request.region;
      default:
        return '';
    }
  }

  /**
   * Validate entitlements for the booking
   */
  private validateEntitlements(
    request: EligibilityCheckRequest,
    nights: number,
    entitlements: EntitlementConfig,
  ): EligibilityViolation[] {
    const violations: EligibilityViolation[] = [];

    // Check nights per year
    if (request.currentYearUsedNights + nights > entitlements.maxNightsPerYear) {
      violations.push({
        code: 'EXCEEDS_ANNUAL_ENTITLEMENT',
        field: 'nights',
        message: `Booking would exceed annual limit of ${entitlements.maxNightsPerYear} nights (${request.currentYearUsedNights} already used)`,
        severity: 'ERROR',
      });
    }

    // Check nights per booking
    if (nights > entitlements.maxNightsPerBooking) {
      violations.push({
        code: 'EXCEEDS_BOOKING_LIMIT',
        field: 'nights',
        message: `Maximum ${entitlements.maxNightsPerBooking} nights per booking, requested ${nights}`,
        severity: 'ERROR',
      });
    }

    // Check concurrent bookings
    if (request.activeConcurrentBookings >= entitlements.maxConcurrentBookings) {
      violations.push({
        code: 'CONCURRENT_BOOKING_LIMIT',
        field: 'concurrentBookings',
        message: `Maximum ${entitlements.maxConcurrentBookings} concurrent bookings allowed`,
        severity: 'ERROR',
      });
    }

    // Check daily rate
    if (request.dailyRate > entitlements.maxDailyRate) {
      violations.push({
        code: 'DAILY_RATE_EXCEEDED',
        field: 'dailyRate',
        message: `Daily rate of ${request.dailyRate} exceeds limit of ${entitlements.maxDailyRate}`,
        severity: 'ERROR',
      });
    }

    return violations;
  }

  /**
   * Validate property eligibility
   */
  private validateProperty(
    request: EligibilityCheckRequest,
    rule: EligibilityRule,
  ): EligibilityViolation[] {
    const violations: EligibilityViolation[] = [];

    if (!rule.entitlements.allowedPropertyTypes.includes(request.propertyType)) {
      violations.push({
        code: 'PROPERTY_TYPE_NOT_ALLOWED',
        field: 'propertyType',
        message: `Property type '${request.propertyType}' is not allowed. Allowed types: ${rule.entitlements.allowedPropertyTypes.join(', ')}`,
        severity: 'ERROR',
      });
    }

    if (!rule.entitlements.allowedRoomTypes.includes(request.roomType)) {
      violations.push({
        code: 'ROOM_TYPE_NOT_ALLOWED',
        field: 'roomType',
        message: `Room type '${request.roomType}' is not allowed. Allowed types: ${rule.entitlements.allowedRoomTypes.join(', ')}`,
        severity: 'ERROR',
      });
    }

    if (rule.restrictions.blackoutProperties.includes(request.propertyId)) {
      violations.push({
        code: 'PROPERTY_BLACKLISTED',
        field: 'propertyId',
        message: `Property is not available for booking`,
        severity: 'ERROR',
      });
    }

    return violations;
  }

  /**
   * Calculate remaining entitlement
   */
  private calculateRemainingEntitlement(
    request: EligibilityCheckRequest,
    nights: number,
    entitlements: EntitlementConfig,
    restrictions: RestrictionConfig,
  ): RemainingEntitlement {
    let effectiveNightsLimit = entitlements.maxNightsPerYear;

    // Apply peak season reduction
    if (this.isPeakSeason(request.checkInDate)) {
      effectiveNightsLimit = this.calculatePeakReduction(
        effectiveNightsLimit,
        restrictions.peakSeasonReduction,
      );
    }

    return {
      nightsRemaining: Math.max(0, effectiveNightsLimit - request.currentYearUsedNights - nights),
      maxBookableNights: entitlements.maxNightsPerBooking,
      concurrentBookingsRemaining: Math.max(
        0,
        entitlements.maxConcurrentBookings - request.activeConcurrentBookings - 1,
      ),
    };
  }

  /**
   * Create eligibility result object
   */
  private createResult(
    isEligible: boolean,
    matchedRule: EligibilityRule | null,
    violations: EligibilityViolation[],
    warnings: string[],
    recommendations: string[],
    remainingEntitlement?: RemainingEntitlement,
    requiredApprovalLevel: 1 | 2 | 3 = 1,
  ): EligibilityResult {
    return {
      isEligible,
      matchedRule,
      violations,
      warnings,
      remainingEntitlement: remainingEntitlement || {
        nightsRemaining: 0,
        maxBookableNights: 0,
        concurrentBookingsRemaining: 0,
      },
      requiredApprovalLevel,
      recommendations,
    };
  }

  /**
   * Generate recommendations based on violations
   */
  private generateRecommendations(
    violations: EligibilityViolation[],
    rule: EligibilityRule,
  ): string[] {
    const recommendations: string[] = [];

    violations.forEach((v) => {
      if (v.code === 'EXCEEDS_ANNUAL_ENTITLEMENT') {
        recommendations.push(
          `Consider booking in the next calendar year when your entitlement resets`,
        );
      } else if (v.code === 'EXCEEDS_BOOKING_LIMIT') {
        recommendations.push(
          `Consider splitting this into multiple bookings, or requesting alternative travel policy`,
        );
      } else if (v.code === 'CONCURRENT_BOOKING_LIMIT') {
        recommendations.push(`Wait for a current booking to complete before making a new booking`);
      } else if (v.code === 'DAILY_RATE_EXCEEDED') {
        recommendations.push(
          `Look for properties with lower daily rates, or request a rate exception`,
        );
      }
    });

    return [...new Set(recommendations)];
  }

  /**
   * Check if date ranges overlap
   */
  private dateRangesOverlap(start1: Date, end1: Date, range2: DateRange): boolean {
    return start1 <= range2.endDate && end1 >= range2.startDate;
  }

  /**
   * Check if a date falls in peak season
   */
  private isPeakSeason(date: Date): boolean {
    return this.peakSeasonRanges.some((range) => date >= range.startDate && date <= range.endDate);
  }

  /**
   * Check if date is a blackout date
   */
  isBlackoutDate(date: Date, blackoutDates: DateRange[]): boolean {
    return blackoutDates.some(
      (blackout) => date >= blackout.startDate && date <= blackout.endDate,
    );
  }

  /**
   * Calculate number of nights between two dates
   */
  calculateNights(checkIn: Date, checkOut: Date): number {
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / oneDay);
  }

  /**
   * Check if date is peak season
   */
  isPeakSeason(date: Date): boolean {
    return this.peakSeasonRanges.some(
      (range) => date >= range.startDate && date <= range.endDate,
    );
  }

  /**
   * Calculate entitlement reduction during peak season
   */
  calculatePeakReduction(entitlement: number, reductionPct: number): number {
    return Math.floor(entitlement * (1 - reductionPct / 100));
  }
}

// ============================================================================
// DEFAULT RULE SETS
// ============================================================================

/**
 * Rules for Grade A employees (Senior Executives)
 * - All property types
 * - 45 nights/year
 * - 14 nights per booking
 * - VIP access
 */
export const GRADE_A_RULES: EligibilityRule = {
  id: 'grade-a-rule',
  name: 'Grade A - Senior Executives',
  description: 'Comprehensive accommodation entitlements for senior leadership',
  priority: 100,
  conditions: [
    {
      field: 'gradeLevel',
      operator: 'eq',
      value: 'A',
    },
  ],
  entitlements: {
    maxNightsPerYear: 45,
    maxNightsPerBooking: 14,
    maxConcurrentBookings: 3,
    allowedPropertyTypes: ['HOTEL', 'APARTMENT', 'VILLA', 'RESORT', 'CLUBHOUSE'],
    allowedRoomTypes: ['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE', 'PENTHOUSE'],
    maxDailyRate: 500,
    advanceBookingDays: 365,
    allowFAMTrips: true,
    allowGuestAccompaniment: true,
    maxGuests: 4,
  },
  restrictions: {
    blackoutDates: [],
    blackoutProperties: [],
    requiredApprovalLevel: 1,
    coolingPeriodDays: 0,
    peakSeasonReduction: 10,
  },
  isActive: true,
  effectiveFrom: new Date('2024-01-01'),
  effectiveUntil: new Date('2026-12-31'),
};

/**
 * Rules for Grade B employees (Middle Management)
 * - Hotels and Apartments
 * - 30 nights/year
 * - 10 nights per booking
 */
export const GRADE_B_RULES: EligibilityRule = {
  id: 'grade-b-rule',
  name: 'Grade B - Middle Management',
  description: 'Standard accommodation entitlements for middle management',
  priority: 90,
  conditions: [
    {
      field: 'gradeLevel',
      operator: 'eq',
      value: 'B',
    },
  ],
  entitlements: {
    maxNightsPerYear: 30,
    maxNightsPerBooking: 10,
    maxConcurrentBookings: 2,
    allowedPropertyTypes: ['HOTEL', 'APARTMENT'],
    allowedRoomTypes: ['SINGLE', 'DOUBLE', 'SUITE'],
    maxDailyRate: 300,
    advanceBookingDays: 180,
    allowFAMTrips: true,
    allowGuestAccompaniment: true,
    maxGuests: 2,
  },
  restrictions: {
    blackoutDates: [],
    blackoutProperties: [],
    requiredApprovalLevel: 1,
    coolingPeriodDays: 7,
    peakSeasonReduction: 20,
  },
  isActive: true,
  effectiveFrom: new Date('2024-01-01'),
  effectiveUntil: new Date('2026-12-31'),
};

/**
 * Rules for Grade C employees (General Staff)
 * - Hotels only
 * - 15 nights/year
 * - 7 nights per booking
 */
export const GRADE_C_RULES: EligibilityRule = {
  id: 'grade-c-rule',
  name: 'Grade C - General Staff',
  description: 'Basic accommodation entitlements for general staff',
  priority: 80,
  conditions: [
    {
      field: 'gradeLevel',
      operator: 'eq',
      value: 'C',
    },
  ],
  entitlements: {
    maxNightsPerYear: 15,
    maxNightsPerBooking: 7,
    maxConcurrentBookings: 1,
    allowedPropertyTypes: ['HOTEL'],
    allowedRoomTypes: ['SINGLE', 'DOUBLE'],
    maxDailyRate: 150,
    advanceBookingDays: 90,
    allowFAMTrips: false,
    allowGuestAccompaniment: false,
    maxGuests: 1,
  },
  restrictions: {
    blackoutDates: [],
    blackoutProperties: [],
    requiredApprovalLevel: 1,
    coolingPeriodDays: 14,
    peakSeasonReduction: 30,
  },
  isActive: true,
  effectiveFrom: new Date('2024-01-01'),
  effectiveUntil: new Date('2026-12-31'),
};

/**
 * Rules for Grade D employees (New Employees <1yr)
 * - Hotels only
 * - 7 nights/year
 * - 5 nights per booking
 * - 2-level approval required
 */
export const GRADE_D_RULES: EligibilityRule = {
  id: 'grade-d-rule',
  name: 'Grade D - New Employees',
  description: 'Limited accommodation entitlements for new employees (<1 year)',
  priority: 70,
  conditions: [
    {
      field: 'gradeLevel',
      operator: 'eq',
      value: 'D',
    },
    {
      field: 'yearsOfService',
      operator: 'lt',
      value: 1,
    },
  ],
  entitlements: {
    maxNightsPerYear: 7,
    maxNightsPerBooking: 5,
    maxConcurrentBookings: 1,
    allowedPropertyTypes: ['HOTEL'],
    allowedRoomTypes: ['SINGLE', 'DOUBLE'],
    maxDailyRate: 100,
    advanceBookingDays: 60,
    allowFAMTrips: false,
    allowGuestAccompaniment: false,
    maxGuests: 1,
  },
  restrictions: {
    blackoutDates: [],
    blackoutProperties: [],
    requiredApprovalLevel: 2,
    coolingPeriodDays: 30,
    peakSeasonReduction: 50,
  },
  isActive: true,
  effectiveFrom: new Date('2024-01-01'),
  effectiveUntil: new Date('2026-12-31'),
};

/**
 * Rules for Contractors
 * - Hotels only
 * - 10 nights/year
 * - 5 nights per booking
 * - 3-level approval required
 */
export const CONTRACTOR_RULES: EligibilityRule = {
  id: 'contractor-rule',
  name: 'Contractors',
  description: 'Limited accommodation entitlements for contract workers',
  priority: 60,
  conditions: [
    {
      field: 'employeeType',
      operator: 'eq',
      value: 'CONTRACTOR',
    },
  ],
  entitlements: {
    maxNightsPerYear: 10,
    maxNightsPerBooking: 5,
    maxConcurrentBookings: 1,
    allowedPropertyTypes: ['HOTEL'],
    allowedRoomTypes: ['SINGLE', 'DOUBLE'],
    maxDailyRate: 120,
    advanceBookingDays: 45,
    allowFAMTrips: false,
    allowGuestAccompaniment: false,
    maxGuests: 1,
  },
  restrictions: {
    blackoutDates: [],
    blackoutProperties: [],
    requiredApprovalLevel: 3,
    coolingPeriodDays: 21,
    peakSeasonReduction: 40,
  },
  isActive: true,
  effectiveFrom: new Date('2024-01-01'),
  effectiveUntil: new Date('2026-12-31'),
};

/**
 * Rules for FAM Trips (Familiarization Trips)
 * - All property types
 * - Special entitlements
 * - Marketing/experience focused
 */
export const FAM_TRIP_RULES: EligibilityRule = {
  id: 'fam-trip-rule',
  name: 'FAM Trips',
  description: 'Special rules for familiarization and marketing trips',
  priority: 50,
  conditions: [
    {
      field: 'gradeLevel',
      operator: 'in',
      value: ['A', 'B'],
    },
  ],
  entitlements: {
    maxNightsPerYear: 10,
    maxNightsPerBooking: 7,
    maxConcurrentBookings: 2,
    allowedPropertyTypes: ['HOTEL', 'RESORT', 'VILLA'],
    allowedRoomTypes: ['SUITE', 'DELUXE'],
    maxDailyRate: 400,
    advanceBookingDays: 60,
    allowFAMTrips: true,
    allowGuestAccompaniment: true,
    maxGuests: 3,
  },
  restrictions: {
    blackoutDates: [
      {
        startDate: new Date('2024-12-24'),
        endDate: new Date('2024-12-26'),
        reason: 'Christmas Day',
      },
    ],
    blackoutProperties: [],
    requiredApprovalLevel: 2,
    coolingPeriodDays: 14,
    peakSeasonReduction: 15,
  },
  isActive: true,
  effectiveFrom: new Date('2024-01-01'),
  effectiveUntil: new Date('2026-12-31'),
};

/**
 * All default rules
 */
export const DEFAULT_RULES: EligibilityRule[] = [
  GRADE_A_RULES,
  GRADE_B_RULES,
  GRADE_C_RULES,
  GRADE_D_RULES,
  CONTRACTOR_RULES,
  FAM_TRIP_RULES,
];
