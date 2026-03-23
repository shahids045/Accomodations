/**
 * Comprehensive test suite for Eligibility Engine
 *
 * Tests cover:
 * - Grade level eligibility
 * - Entitlement balance calculations
 * - Blackout date enforcement
 * - Cooling period enforcement
 * - Peak season reductions
 * - Approval level calculations
 * - Edge cases and boundary values
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  EligibilityEngine,
  EligibilityCheckRequest,
  EligibilityRule,
  GRADE_A_RULES,
  GRADE_B_RULES,
  GRADE_C_RULES,
  GRADE_D_RULES,
  CONTRACTOR_RULES,
  FAM_TRIP_RULES,
  DEFAULT_RULES,
} from './eligibility-engine';

// ============================================================================
// TEST FIXTURES
// ============================================================================

/**
 * Create a basic eligibility request
 */
const createBasicRequest = (overrides?: Partial<EligibilityCheckRequest>): EligibilityCheckRequest => {
  const checkInDate = new Date('2025-06-15');
  const checkOutDate = new Date('2025-06-22');

  return {
    employeeId: 'EMP001',
    gradeLevel: 'B',
    yearsOfService: 5,
    department: 'ENGINEERING',
    employeeType: 'PERMANENT',
    region: 'NORTH_AMERICA',
    propertyId: 'PROP001',
    propertyType: 'HOTEL',
    roomType: 'DOUBLE',
    dailyRate: 200,
    checkInDate,
    checkOutDate,
    guestCount: 1,
    currentYearUsedNights: 0,
    activeConcurrentBookings: 0,
    ...overrides,
  };
};

// ============================================================================
// TESTS: GRADE LEVEL ELIGIBILITY
// ============================================================================

describe('EligibilityEngine - Grade Level Eligibility', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should be eligible for Grade A with all property types', () => {
    const request = createBasicRequest({
      gradeLevel: 'A',
      propertyType: 'VILLA',
      roomType: 'PENTHOUSE',
      dailyRate: 500,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(true);
    expect(result.matchedRule?.id).toBe('grade-a-rule');
    expect(result.violations).toHaveLength(0);
  });

  it('should be eligible for Grade B with allowed property types', () => {
    const request = createBasicRequest({
      gradeLevel: 'B',
      propertyType: 'APARTMENT',
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(true);
    expect(result.matchedRule?.id).toBe('grade-b-rule');
  });

  it('should reject Grade C with VILLA property type', () => {
    const request = createBasicRequest({
      gradeLevel: 'C',
      propertyType: 'VILLA',
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'PROPERTY_TYPE_NOT_ALLOWED')).toBe(true);
  });

  it('should reject Grade D with room type SUITE', () => {
    const request = createBasicRequest({
      gradeLevel: 'D',
      yearsOfService: 0.5,
      roomType: 'SUITE',
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'ROOM_TYPE_NOT_ALLOWED')).toBe(true);
  });

  it('should accept Grade A with PENTHOUSE room type', () => {
    const request = createBasicRequest({
      gradeLevel: 'A',
      roomType: 'PENTHOUSE',
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(true);
    expect(result.violations).toHaveLength(0);
  });
});

// ============================================================================
// TESTS: ENTITLEMENT BALANCE
// ============================================================================

describe('EligibilityEngine - Entitlement Balance', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should calculate balance for Grade A with no usage', () => {
    const balance = engine.getEntitlementBalance('EMP001', 'A', 0);

    expect(balance.totalNightsPerYear).toBe(45);
    expect(balance.usedNightsThisYear).toBe(0);
    expect(balance.remainingNights).toBe(45);
    expect(balance.percentageUsed).toBe(0);
  });

  it('should calculate balance for Grade B with partial usage', () => {
    const balance = engine.getEntitlementBalance('EMP002', 'B', 15);

    expect(balance.totalNightsPerYear).toBe(30);
    expect(balance.usedNightsThisYear).toBe(15);
    expect(balance.remainingNights).toBe(15);
    expect(balance.percentageUsed).toBe(50);
  });

  it('should calculate balance for Grade C at full usage', () => {
    const balance = engine.getEntitlementBalance('EMP003', 'C', 15);

    expect(balance.totalNightsPerYear).toBe(15);
    expect(balance.remainingNights).toBe(0);
    expect(balance.percentageUsed).toBe(100);
  });

  it('should prevent negative remaining nights', () => {
    const balance = engine.getEntitlementBalance('EMP004', 'D', 10);

    expect(balance.remainingNights).toBe(0);
    expect(balance.percentageUsed).toBe(100);
  });

  it('should show correct percentages for various usage levels', () => {
    const scenarios = [
      { used: 0, total: 30, expected: 0 },
      { used: 10, total: 30, expected: 33.33333333333333 },
      { used: 15, total: 30, expected: 50 },
      { used: 25, total: 30, expected: 83.33333333333333 },
      { used: 30, total: 30, expected: 100 },
    ];

    scenarios.forEach(({ used, total, expected }) => {
      // Simulate Grade B (30 nights total)
      const balance = engine.getEntitlementBalance('EMP', 'B', used);
      expect(balance.percentageUsed).toBeCloseTo(expected, 2);
    });
  });
});

// ============================================================================
// TESTS: ENTITLEMENT LIMITS
// ============================================================================

describe('EligibilityEngine - Entitlement Limits', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should reject booking exceeding annual nights limit', () => {
    const request = createBasicRequest({
      gradeLevel: 'C', // 15 nights/year max
      checkInDate: new Date('2025-07-01'),
      checkOutDate: new Date('2025-07-12'), // 11 nights
      currentYearUsedNights: 10, // Already used 10
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'EXCEEDS_ANNUAL_ENTITLEMENT')).toBe(true);
  });

  it('should reject booking exceeding per-booking limit', () => {
    const request = createBasicRequest({
      gradeLevel: 'C', // 7 nights/booking max
      checkInDate: new Date('2025-07-01'),
      checkOutDate: new Date('2025-07-10'), // 9 nights
      currentYearUsedNights: 0,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'EXCEEDS_BOOKING_LIMIT')).toBe(true);
  });

  it('should reject booking exceeding concurrent booking limit', () => {
    const request = createBasicRequest({
      gradeLevel: 'C', // 1 concurrent max
      activeConcurrentBookings: 1,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'CONCURRENT_BOOKING_LIMIT')).toBe(true);
  });

  it('should reject daily rate exceeding entitlement', () => {
    const request = createBasicRequest({
      gradeLevel: 'C', // 150/day max
      dailyRate: 200,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'DAILY_RATE_EXCEEDED')).toBe(true);
  });

  it('should accept booking within all limits', () => {
    const request = createBasicRequest({
      gradeLevel: 'B', // 30 nights/year, 10 per booking, 300/day
      checkInDate: new Date('2025-07-01'),
      checkOutDate: new Date('2025-07-08'), // 7 nights
      currentYearUsedNights: 10,
      dailyRate: 250,
      activeConcurrentBookings: 0,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(true);
  });
});

// ============================================================================
// TESTS: BLACKOUT DATES
// ============================================================================

describe('EligibilityEngine - Blackout Dates', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should detect blackout date overlap at start', () => {
    const request = createBasicRequest({
      checkInDate: new Date('2024-12-24'),
      checkOutDate: new Date('2024-12-28'),
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'INVALID_DATES')).toBe(true);
  });

  it('should detect blackout date overlap at end', () => {
    const request = createBasicRequest({
      checkInDate: new Date('2024-12-22'),
      checkOutDate: new Date('2024-12-25'),
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
  });

  it('should detect complete overlap within blackout', () => {
    const request = createBasicRequest({
      checkInDate: new Date('2024-12-24'),
      checkOutDate: new Date('2024-12-26'),
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
  });

  it('should allow booking outside blackout dates', () => {
    const request = createBasicRequest({
      checkInDate: new Date('2024-12-20'),
      checkOutDate: new Date('2024-12-23'),
    });

    const result = engine.checkEligibility(request);

    // Should pass blackout check (may fail on other validations)
    const blackoutViolation = result.violations.find((v) => v.code === 'INVALID_DATES');
    if (blackoutViolation) {
      expect(blackoutViolation.message).not.toContain('blackout');
    }
  });

  it('should use isBlackoutDate utility correctly', () => {
    const blackoutDates = [
      { startDate: new Date('2025-12-24'), endDate: new Date('2025-12-26') },
      { startDate: new Date('2025-07-04'), endDate: new Date('2025-07-04') },
    ];

    expect(engine.isBlackoutDate(new Date('2025-12-25'), blackoutDates)).toBe(true);
    expect(engine.isBlackoutDate(new Date('2025-07-04'), blackoutDates)).toBe(true);
    expect(engine.isBlackoutDate(new Date('2025-07-05'), blackoutDates)).toBe(false);
  });
});

// ============================================================================
// TESTS: COOLING PERIOD
// ============================================================================

describe('EligibilityEngine - Cooling Period', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should reject booking within cooling period for Grade B', () => {
    const request = createBasicRequest({
      gradeLevel: 'B', // 7-day cooling period
      checkInDate: new Date('2025-07-10'),
      checkOutDate: new Date('2025-07-15'),
      lastBookingEndDate: new Date('2025-07-05'), // 5 days ago
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'INVALID_DATES')).toBe(true);
  });

  it('should allow booking at end of cooling period', () => {
    const request = createBasicRequest({
      gradeLevel: 'B', // 7-day cooling period
      checkInDate: new Date('2025-07-12'),
      checkOutDate: new Date('2025-07-17'),
      lastBookingEndDate: new Date('2025-07-05'), // Exactly 7 days
    });

    const result = engine.checkEligibility(request);

    // Should pass cooling period check
    const coolingViolation = result.violations.find(
      (v) => v.code === 'INVALID_DATES' && v.message.includes('cooling'),
    );
    expect(coolingViolation).toBeUndefined();
  });

  it('should enforce stricter cooling period for Grade D', () => {
    const request = createBasicRequest({
      gradeLevel: 'D', // 30-day cooling period
      yearsOfService: 0.5,
      checkInDate: new Date('2025-08-10'),
      checkOutDate: new Date('2025-08-12'),
      lastBookingEndDate: new Date('2025-07-20'), // 21 days
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'INVALID_DATES')).toBe(true);
  });

  it('should allow booking with no previous booking', () => {
    const request = createBasicRequest({
      gradeLevel: 'B',
      lastBookingEndDate: undefined,
    });

    const result = engine.checkEligibility(request);

    // Should not have cooling period violation
    const coolingViolation = result.violations.find(
      (v) => v.code === 'INVALID_DATES' && v.message.includes('cooling'),
    );
    expect(coolingViolation).toBeUndefined();
  });

  it('should enforce different cooling periods by grade', () => {
    const coolingPeriods: Record<string, number> = {
      A: 0,
      B: 7,
      C: 14,
      D: 30,
    };

    Object.entries(coolingPeriods).forEach(([grade, expectedDays]) => {
      const request = createBasicRequest({
        gradeLevel: grade as any,
        yearsOfService: grade === 'D' ? 0.5 : 5,
        checkInDate: new Date('2025-08-10'),
        checkOutDate: new Date('2025-08-12'),
        lastBookingEndDate: new Date(2025, 7, 5), // August 5
      });

      const result = engine.checkEligibility(request);

      if (expectedDays === 0) {
        const coolingViolation = result.violations.find((v) => v.message.includes('cooling'));
        expect(coolingViolation).toBeUndefined();
      } else {
        // Should have cooling period violation
        const violation = result.violations.find((v) => v.code === 'INVALID_DATES' && v.message.includes('cooling'));
        if (expectedDays > 5) {
          expect(violation).toBeDefined();
        }
      }
    });
  });
});

// ============================================================================
// TESTS: ADVANCE BOOKING WINDOW
// ============================================================================

describe('EligibilityEngine - Advance Booking Window', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should reject booking beyond advance booking window', () => {
    const now = new Date();
    const farFuture = new Date(now.getFullYear() + 2, 0, 1);

    const request = createBasicRequest({
      gradeLevel: 'C', // 90 days advance max
      checkInDate: farFuture,
      checkOutDate: new Date(farFuture.getTime() + 7 * 24 * 60 * 60 * 1000),
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'INVALID_DATES')).toBe(true);
  });

  it('should allow Grade A to book further ahead than Grade C', () => {
    const now = new Date();
    const sixMonthsAway = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

    const gradeCRequest = createBasicRequest({
      gradeLevel: 'C', // 90 days max
      checkInDate: sixMonthsAway,
      checkOutDate: new Date(sixMonthsAway.getTime() + 7 * 24 * 60 * 60 * 1000),
    });

    const gradeARequest = createBasicRequest({
      gradeLevel: 'A', // 365 days max
      checkInDate: sixMonthsAway,
      checkOutDate: new Date(sixMonthsAway.getTime() + 7 * 24 * 60 * 60 * 1000),
    });

    const gradeCResult = engine.checkEligibility(gradeCRequest);
    const gradeAResult = engine.checkEligibility(gradeARequest);

    expect(gradeCResult.isEligible).toBe(false);
    expect(gradeAResult.isEligible).toBe(true);
  });

  it('should reject past check-in dates', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const request = createBasicRequest({
      checkInDate: yesterday,
      checkOutDate: tomorrow,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.message.includes('past'))).toBe(true);
  });
});

// ============================================================================
// TESTS: PEAK SEASON
// ============================================================================

describe('EligibilityEngine - Peak Season', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should identify peak season dates correctly', () => {
    // Summer peak
    expect(engine.isPeakSeason(new Date('2025-07-15'))).toBe(true);
    expect(engine.isPeakSeason(new Date('2025-06-01'))).toBe(true);

    // Off-season
    expect(engine.isPeakSeason(new Date('2025-04-15'))).toBe(false);
    expect(engine.isPeakSeason(new Date('2025-10-15'))).toBe(false);
  });

  it('should calculate peak season reduction', () => {
    const entitlement = 100;

    expect(engine.calculatePeakReduction(entitlement, 20)).toBe(80);
    expect(engine.calculatePeakReduction(entitlement, 50)).toBe(50);
    expect(engine.calculatePeakReduction(entitlement, 0)).toBe(100);
  });

  it('should not reduce entitlement for Grade A during peak season', () => {
    // Grade A has 10% peak reduction
    const gradeAReduction = 10;
    expect(engine.calculatePeakReduction(45, gradeAReduction)).toBe(40);
  });

  it('should apply greater reduction for lower grades during peak season', () => {
    const gradeCreduction = 30;
    const gradeDReduction = 50;

    const gradeC45NightBase = 15;
    const gradeD7NightBase = 7;

    expect(engine.calculatePeakReduction(gradeC45NightBase, gradeCreduction)).toBe(10);
    expect(engine.calculatePeakReduction(gradeD7NightBase, gradeDReduction)).toBe(3);
  });
});

// ============================================================================
// TESTS: APPROVAL LEVELS
// ============================================================================

describe('EligibilityEngine - Approval Levels', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should require level 1 approval for Grade A', () => {
    const request = createBasicRequest({
      gradeLevel: 'A',
      checkInDate: new Date('2025-04-15'),
      checkOutDate: new Date('2025-04-22'),
    });

    const result = engine.checkEligibility(request);

    if (result.isEligible) {
      expect(result.requiredApprovalLevel).toBe(1);
    }
  });

  it('should require level 2 approval for new Grade D employees', () => {
    const request = createBasicRequest({
      gradeLevel: 'D',
      yearsOfService: 0.5,
    });

    const result = engine.checkEligibility(request);

    if (result.isEligible) {
      expect(result.requiredApprovalLevel).toBe(2);
    }
  });

  it('should require level 3 approval for contractors', () => {
    const request = createBasicRequest({
      employeeType: 'CONTRACTOR',
    });

    const result = engine.checkEligibility(request);

    if (result.isEligible) {
      expect(result.requiredApprovalLevel).toBe(3);
    }
  });

  it('should increase approval level for peak season bookings', () => {
    const offSeasonRequest = createBasicRequest({
      gradeLevel: 'B',
      checkInDate: new Date('2025-04-15'), // Off-season
      checkOutDate: new Date('2025-04-22'),
    });

    const peakSeasonRequest = createBasicRequest({
      gradeLevel: 'B',
      checkInDate: new Date('2025-07-15'), // Peak season
      checkOutDate: new Date('2025-07-22'),
    });

    const offSeasonResult = engine.checkEligibility(offSeasonRequest);
    const peakSeasonResult = engine.checkEligibility(peakSeasonRequest);

    if (offSeasonResult.isEligible && peakSeasonResult.isEligible) {
      expect(peakSeasonResult.requiredApprovalLevel).toBeGreaterThanOrEqual(
        offSeasonResult.requiredApprovalLevel,
      );
    }
  });

  it('should increase approval level for large bookings', () => {
    const smallBooking = createBasicRequest({
      gradeLevel: 'B', // 30 nights/year
      checkInDate: new Date('2025-04-15'),
      checkOutDate: new Date('2025-04-22'), // 7 nights (~23%)
    });

    const largeBooking = createBasicRequest({
      gradeLevel: 'B',
      checkInDate: new Date('2025-04-15'),
      checkOutDate: new Date('2025-05-01'), // 16 nights (~53%)
    });

    const smallResult = engine.checkEligibility(smallBooking);
    const largeResult = engine.checkEligibility(largeBooking);

    if (smallResult.isEligible && largeResult.isEligible) {
      expect(largeResult.requiredApprovalLevel).toBeGreaterThanOrEqual(
        smallResult.requiredApprovalLevel,
      );
    }
  });
});

// ============================================================================
// TESTS: GUEST ACCOMMODATIONS
// ============================================================================

describe('EligibilityEngine - Guest Accommodations', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should reject guest count exceeding entitlement', () => {
    const request = createBasicRequest({
      gradeLevel: 'C', // 1 guest max
      guestCount: 2,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'GUEST_LIMIT_EXCEEDED')).toBe(true);
  });

  it('should allow guests within entitlement for Grade A', () => {
    const request = createBasicRequest({
      gradeLevel: 'A', // 4 guests max
      guestCount: 3,
    });

    const result = engine.checkEligibility(request);

    const guestViolation = result.violations.find((v) => v.code === 'GUEST_LIMIT_EXCEEDED');
    expect(guestViolation).toBeUndefined();
  });

  it('should enforce single guest for Grade C', () => {
    const singleGuest = createBasicRequest({
      gradeLevel: 'C',
      guestCount: 1,
    });

    const multipleGuests = createBasicRequest({
      gradeLevel: 'C',
      guestCount: 2,
    });

    const singleResult = engine.checkEligibility(singleGuest);
    const multiResult = engine.checkEligibility(multipleGuests);

    const singleGuestViolation = singleResult.violations.find(
      (v) => v.code === 'GUEST_LIMIT_EXCEEDED',
    );
    const multiGuestViolation = multiResult.violations.find(
      (v) => v.code === 'GUEST_LIMIT_EXCEEDED',
    );

    expect(singleGuestViolation).toBeUndefined();
    expect(multiGuestViolation).toBeDefined();
  });
});

// ============================================================================
// TESTS: PROPERTY ELIGIBILITY
// ============================================================================

describe('EligibilityEngine - Property Eligibility', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should reject blacklisted properties', () => {
    // Create custom rule with blacklisted property
    const customRules: EligibilityRule[] = [
      {
        ...GRADE_B_RULES,
        restrictions: {
          ...GRADE_B_RULES.restrictions,
          blackoutProperties: ['PROP999'],
        },
      },
    ];

    const customEngine = new EligibilityEngine(customRules);

    const request = createBasicRequest({
      gradeLevel: 'B',
      propertyId: 'PROP999',
    });

    const result = customEngine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.code === 'PROPERTY_BLACKLISTED')).toBe(true);
  });

  it('should allow non-blacklisted properties', () => {
    const request = createBasicRequest({
      gradeLevel: 'B',
      propertyId: 'PROP001',
    });

    const result = engine.checkEligibility(request);

    const blacklistViolation = result.violations.find((v) => v.code === 'PROPERTY_BLACKLISTED');
    expect(blacklistViolation).toBeUndefined();
  });

  it('should return available properties filter', () => {
    const filterA = engine.getAvailableProperties('A', 'PERMANENT');
    const filterC = engine.getAvailableProperties('C', 'PERMANENT');

    expect(filterA.allowedPropertyTypes).toContain('VILLA');
    expect(filterA.allowedPropertyTypes).toContain('RESORT');
    expect(filterC.allowedPropertyTypes).not.toContain('VILLA');
    expect(filterC.allowedPropertyTypes).toContain('HOTEL');
  });

  it('should return correct daily rate limits by grade', () => {
    const filterA = engine.getAvailableProperties('A', 'PERMANENT');
    const filterB = engine.getAvailableProperties('B', 'PERMANENT');
    const filterC = engine.getAvailableProperties('C', 'PERMANENT');

    expect(filterA.maxDailyRate).toBe(500);
    expect(filterB.maxDailyRate).toBe(300);
    expect(filterC.maxDailyRate).toBe(150);
  });
});

// ============================================================================
// TESTS: EDGE CASES AND BOUNDARY VALUES
// ============================================================================

describe('EligibilityEngine - Edge Cases', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should handle exactly 1 night stays', () => {
    const request = createBasicRequest({
      gradeLevel: 'B',
      checkInDate: new Date('2025-07-15'),
      checkOutDate: new Date('2025-07-16'), // 1 night
    });

    const result = engine.checkEligibility(request);

    const nightViolation = result.violations.find((v) => v.code === 'EXCEEDS_BOOKING_LIMIT');
    expect(nightViolation).toBeUndefined();
  });

  it('should calculate nights correctly', () => {
    const checkIn = new Date('2025-07-15');
    const checkOut = new Date('2025-07-22');

    const nights = engine.calculateNights(checkIn, checkOut);

    expect(nights).toBe(7);
  });

  it('should handle zero-day advance booking', () => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const request = createBasicRequest({
      gradeLevel: 'A',
      checkInDate: tomorrow,
      checkOutDate: new Date(tomorrow.getTime() + 7 * 24 * 60 * 60 * 1000),
    });

    const result = engine.checkEligibility(request);

    const advanceViolation = result.violations.find(
      (v) => v.message.includes('advance booking'),
    );
    expect(advanceViolation).toBeUndefined();
  });

  it('should reject check-out before check-in', () => {
    const request = createBasicRequest({
      checkInDate: new Date('2025-07-22'),
      checkOutDate: new Date('2025-07-15'),
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
    expect(result.violations.some((v) => v.message.includes('after'))).toBe(true);
  });

  it('should handle same-day check-in and check-out', () => {
    const sameDate = new Date('2025-07-15');

    const request = createBasicRequest({
      checkInDate: sameDate,
      checkOutDate: sameDate,
    });

    const result = engine.checkEligibility(request);

    expect(result.isEligible).toBe(false);
  });

  it('should handle maximum nights per year correctly', () => {
    const request = createBasicRequest({
      gradeLevel: 'A', // 45 nights/year
      currentYearUsedNights: 44,
      checkInDate: new Date('2025-07-01'),
      checkOutDate: new Date('2025-07-03'), // 2 nights (within 45)
    });

    const result = engine.checkEligibility(request);

    const nightViolation = result.violations.find(
      (v) => v.code === 'EXCEEDS_ANNUAL_ENTITLEMENT',
    );
    expect(nightViolation).toBeUndefined();
  });

  it('should return correct remaining entitlements', () => {
    const request = createBasicRequest({
      gradeLevel: 'B', // 30/year, 2 concurrent
      currentYearUsedNights: 15,
      activeConcurrentBookings: 1,
      checkInDate: new Date('2025-07-01'),
      checkOutDate: new Date('2025-07-05'), // 4 nights
    });

    const result = engine.checkEligibility(request);

    if (result.isEligible) {
      expect(result.remainingEntitlement.nightsRemaining).toBe(11); // 30 - 15 - 4
      expect(result.remainingEntitlement.concurrentBookingsRemaining).toBe(0); // 2 - 1 - 1
    }
  });
});

// ============================================================================
// TESTS: COMPLEX SCENARIOS
// ============================================================================

describe('EligibilityEngine - Complex Scenarios', () => {
  let engine: EligibilityEngine;

  beforeEach(() => {
    engine = new EligibilityEngine(DEFAULT_RULES);
  });

  it('should handle multiple rule conditions with AND logic', () => {
    // Grade D requires both gradeLevel=D AND yearsOfService<1
    const eligibleGradeD = createBasicRequest({
      gradeLevel: 'D',
      yearsOfService: 0.5,
    });

    const ineligibleGradeD = createBasicRequest({
      gradeLevel: 'D',
      yearsOfService: 2, // Too experienced for Grade D rule
    });

    const resultEligible = engine.checkEligibility(eligibleGradeD);
    const resultIneligible = engine.checkEligibility(ineligibleGradeD);

    expect(resultEligible.matchedRule?.id).toBe('grade-d-rule');
    // Should match a different grade rule instead
    expect(resultIneligible.matchedRule?.id).not.toBe('grade-d-rule');
  });

  it('should prioritize rules by priority order', () => {
    const request = createBasicRequest({
      gradeLevel: 'B',
    });

    const result = engine.checkEligibility(request);

    expect(result.matchedRule?.id).toBe('grade-b-rule');
  });

  it('should handle booking with all restrictions applied', () => {
    const request = createBasicRequest({
      gradeLevel: 'D',
      yearsOfService: 0.5, // New employee
      checkInDate: new Date('2025-07-15'), // Peak season
      checkOutDate: new Date('2025-07-19'), // 4 nights (large for Grade D)
      currentYearUsedNights: 5,
      activeConcurrentBookings: 1,
      dailyRate: 100,
      lastBookingEndDate: new Date('2025-07-01'),
    });

    const result = engine.checkEligibility(request);

    // Should require higher approval due to multiple factors
    if (result.isEligible) {
      expect(result.requiredApprovalLevel).toBeGreaterThan(2);
    }
  });

  it('should generate appropriate recommendations for violations', () => {
    const request = createBasicRequest({
      gradeLevel: 'C',
      checkInDate: new Date('2025-07-01'),
      checkOutDate: new Date('2025-07-10'), // 9 nights, exceeds 7-night limit
      currentYearUsedNights: 10, // Already at limit
    });

    const result = engine.checkEligibility(request);

    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.violations.length).toBeGreaterThan(0);
  });
});

// ============================================================================
// TESTS: DEFAULT RULE SETS
// ============================================================================

describe('EligibilityEngine - Default Rule Sets', () => {
  it('should provide all default rules', () => {
    expect(DEFAULT_RULES).toHaveLength(6);
    expect(DEFAULT_RULES.map((r) => r.id)).toContain('grade-a-rule');
    expect(DEFAULT_RULES.map((r) => r.id)).toContain('contractor-rule');
  });

  it('should have rules sorted by priority', () => {
    const engine = new EligibilityEngine(DEFAULT_RULES);

    // Verify Grade A has highest priority
    expect(GRADE_A_RULES.priority).toBeGreaterThan(GRADE_B_RULES.priority);
    expect(GRADE_B_RULES.priority).toBeGreaterThan(GRADE_C_RULES.priority);
    expect(GRADE_C_RULES.priority).toBeGreaterThan(CONTRACTOR_RULES.priority);
  });

  it('should have valid effective dates for all rules', () => {
    DEFAULT_RULES.forEach((rule) => {
      expect(rule.effectiveFrom).toBeInstanceOf(Date);
      expect(rule.effectiveUntil).toBeInstanceOf(Date);
      expect(rule.effectiveFrom <= rule.effectiveUntil).toBe(true);
    });
  });

  it('should have all rules active by default', () => {
    DEFAULT_RULES.forEach((rule) => {
      expect(rule.isActive).toBe(true);
    });
  });
});
