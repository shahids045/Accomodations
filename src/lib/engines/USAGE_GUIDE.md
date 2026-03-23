# Eligibility Engine - Usage Guide

Complete guide for integrating and using the Eligibility Matrix Engine in the AMS (Accommodation Management System).

## Quick Start

### 1. Initialize the Engine

```typescript
import { EligibilityEngine, DEFAULT_RULES } from './eligibility-engine';

// Create engine with default rules
const engine = new EligibilityEngine(DEFAULT_RULES);

// Or with custom rules
const customRules = [customRule1, customRule2, ...DEFAULT_RULES];
const engine = new EligibilityEngine(customRules);
```

### 2. Check Booking Eligibility

```typescript
const checkInDate = new Date('2025-07-15');
const checkOutDate = new Date('2025-07-22');

const result = engine.checkEligibility({
  employeeId: 'EMP001',
  gradeLevel: 'B',
  yearsOfService: 5,
  department: 'ENGINEERING',
  employeeType: 'PERMANENT',
  region: 'NORTH_AMERICA',
  propertyId: 'HOTEL-NYC-001',
  propertyType: 'HOTEL',
  roomType: 'DOUBLE',
  dailyRate: 250,
  checkInDate,
  checkOutDate,
  guestCount: 1,
  currentYearUsedNights: 5,
  activeConcurrentBookings: 0,
});

// Handle result
if (result.isEligible) {
  // Proceed with booking
  console.log('✓ Booking eligible');
  console.log(`Approval level: ${result.requiredApprovalLevel}`);
  console.log(`Remaining nights: ${result.remainingEntitlement.nightsRemaining}`);
} else {
  // Show errors to user
  console.log('✗ Booking not eligible:');
  result.violations.forEach(v => {
    console.log(`• ${v.message}`);
  });

  // Provide suggestions
  result.recommendations.forEach(r => {
    console.log(`→ ${r}`);
  });
}
```

## Common Scenarios

### Scenario 1: Verify Employee Can Book

```typescript
// Manager needs to verify if employee can book accommodation
const employee = {
  id: 'EMP123',
  gradeLevel: 'C',
  yearsOfService: 3,
  department: 'SALES',
  employeeType: 'PERMANENT',
  region: 'EUROPE',
};

const property = {
  id: 'APARTMENT-PARIS-001',
  type: 'APARTMENT',
  roomType: 'DOUBLE',
  dailyRate: 180,
};

// Check current year usage (from database)
const usedNights = 8; // Employee has used 8 nights this year
const concurrentBookings = 0; // No active bookings

const result = engine.checkEligibility({
  employeeId: employee.id,
  gradeLevel: employee.gradeLevel,
  yearsOfService: employee.yearsOfService,
  department: employee.department,
  employeeType: employee.employeeType,
  region: employee.region,
  propertyId: property.id,
  propertyType: property.type,
  roomType: property.roomType,
  dailyRate: property.dailyRate,
  checkInDate: new Date('2025-08-01'),
  checkOutDate: new Date('2025-08-06'), // 5 nights
  guestCount: 1,
  currentYearUsedNights: usedNights,
  activeConcurrentBookings: concurrentBookings,
});

if (!result.isEligible) {
  // Employee cannot book - show why
  result.violations.forEach(v => {
    console.log(`Violation: ${v.code} - ${v.message}`);
  });
}
```

**Result**: INELIGIBLE
- Violation: PROPERTY_TYPE_NOT_ALLOWED
- Message: Property type 'APARTMENT' is not allowed. Allowed types: HOTEL

Grade C can only book HOTEL properties, not APARTMENT.

### Scenario 2: Entitlement Balance Check

```typescript
// Dashboard shows remaining vacation balance
const balance = engine.getEntitlementBalance(
  'EMP123',
  'B',
  12 // 12 nights already used this year
);

console.log(`
  Total annual entitlement: ${balance.totalNightsPerYear} nights
  Already used: ${balance.usedNightsThisYear} nights
  Remaining: ${balance.remainingNights} nights
  Usage: ${balance.percentageUsed.toFixed(1)}%
`);

// Output:
// Total annual entitlement: 30 nights
// Already used: 12 nights
// Remaining: 18 nights
// Usage: 40.0%
```

### Scenario 3: Property Search Filtering

```typescript
// Filter available properties based on employee profile
const filters = engine.getAvailableProperties('B', 'PERMANENT');

// Use filters for property search API
const propertySearchQuery = {
  types: filters.allowedPropertyTypes, // ['HOTEL', 'APARTMENT']
  roomTypes: filters.allowedRoomTypes, // ['SINGLE', 'DOUBLE', 'SUITE']
  maxDailyRate: filters.maxDailyRate, // 300
  excludeProperties: filters.blacklistedPropertyIds, // []
};

// Pass to property service
const availableProperties = propertyService.search(propertySearchQuery);
```

### Scenario 4: Booking Form Validation

```typescript
// Real-time validation as user fills booking form
async function validateBookingForm(formData) {
  const result = engine.checkEligibility({
    employeeId: currentUser.id,
    gradeLevel: currentUser.gradeLevel,
    yearsOfService: currentUser.yearsOfService,
    department: currentUser.department,
    employeeType: currentUser.employeeType,
    region: currentUser.region,
    propertyId: formData.propertyId,
    propertyType: formData.propertyType,
    roomType: formData.roomType,
    dailyRate: formData.dailyRate,
    checkInDate: new Date(formData.checkIn),
    checkOutDate: new Date(formData.checkOut),
    guestCount: formData.guestCount,
    currentYearUsedNights: await getUserYearUsage(currentUser.id),
    activeConcurrentBookings: await getUserActiveBokings(currentUser.id),
    lastBookingEndDate: await getLastBookingDate(currentUser.id),
  });

  return {
    isValid: result.isEligible,
    errors: result.violations.map(v => ({
      field: v.field,
      message: v.message,
    })),
    warnings: result.warnings,
    approval: {
      levelRequired: result.requiredApprovalLevel,
      nextApprover: getApproverByLevel(result.requiredApprovalLevel),
    },
  };
}
```

### Scenario 5: Peak Season Adjustment

```typescript
// Check how peak season affects booking
const summerBooking = engine.checkEligibility({
  // ... same request
  checkInDate: new Date('2025-07-15'), // Peak season
  checkOutDate: new Date('2025-07-22'),
  currentYearUsedNights: 28, // Near limit: 30/year for Grade B
});

console.log(`
  Peak season booking detected!
  Approval level: ${summerBooking.requiredApprovalLevel}
  Recommendations: ${summerBooking.recommendations.join('; ')}
`);

// Output suggests booking in off-season when more nights available
```

## Integration Patterns

### Pattern 1: Middleware for Booking API

```typescript
import { EligibilityEngine, DEFAULT_RULES } from '@/lib/engines/eligibility-engine';

const eligibilityEngine = new EligibilityEngine(DEFAULT_RULES);

export async function validateBookingEligibility(req, res, next) {
  try {
    const booking = req.body;
    const user = req.user;

    // Get current usage from database
    const usageData = await BookingService.getUserYearUsage(user.id);

    const result = eligibilityEngine.checkEligibility({
      employeeId: user.id,
      gradeLevel: user.gradeLevel,
      yearsOfService: user.yearsOfService,
      department: user.department,
      employeeType: user.employeeType,
      region: user.region,
      propertyId: booking.propertyId,
      propertyType: booking.propertyType,
      roomType: booking.roomType,
      dailyRate: booking.dailyRate,
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      guestCount: booking.guestCount,
      currentYearUsedNights: usageData.nightsUsed,
      activeConcurrentBookings: usageData.activeBookings,
      lastBookingEndDate: usageData.lastBookingEnd,
    });

    if (!result.isEligible) {
      return res.status(403).json({
        error: 'BOOKING_INELIGIBLE',
        violations: result.violations,
        recommendations: result.recommendations,
      });
    }

    // Attach to request for downstream handlers
    req.eligibility = result;
    next();
  } catch (error) {
    next(error);
  }
}
```

### Pattern 2: tRPC Router

```typescript
import { router, publicProcedure } from '@/server/api/trpc';
import { EligibilityEngine, DEFAULT_RULES } from '@/lib/engines/eligibility-engine';
import { z } from 'zod';

const engine = new EligibilityEngine(DEFAULT_RULES);

export const accommodationRouter = router({
  checkEligibility: publicProcedure
    .input(z.object({
      employeeId: z.string(),
      gradeLevel: z.string(),
      yearsOfService: z.number(),
      department: z.string(),
      employeeType: z.string(),
      region: z.string(),
      propertyId: z.string(),
      propertyType: z.string(),
      roomType: z.string(),
      dailyRate: z.number(),
      checkInDate: z.date(),
      checkOutDate: z.date(),
      guestCount: z.number(),
      currentYearUsedNights: z.number(),
      activeConcurrentBookings: z.number(),
      lastBookingEndDate: z.date().optional(),
    }))
    .query(({ input }) => {
      return engine.checkEligibility(input);
    }),

  getBalance: publicProcedure
    .input(z.object({
      employeeId: z.string(),
      gradeLevel: z.string(),
      usedNights: z.number(),
    }))
    .query(({ input }) => {
      return engine.getEntitlementBalance(
        input.employeeId,
        input.gradeLevel,
        input.usedNights
      );
    }),

  getFilters: publicProcedure
    .input(z.object({
      gradeLevel: z.string(),
      employeeType: z.string(),
    }))
    .query(({ input }) => {
      return engine.getAvailableProperties(input.gradeLevel, input.employeeType);
    }),
});
```

### Pattern 3: React Hook for UI

```typescript
import { useQuery } from '@tanstack/react-query';

export function useBookingEligibility(params) {
  return useQuery({
    queryKey: ['booking-eligibility', params],
    queryFn: async () => {
      const response = await fetch('/api/eligibility/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!response.ok) throw new Error('Eligibility check failed');
      return response.json();
    },
  });
}

// Usage in component
function BookingForm() {
  const { data: result, isLoading } = useBookingEligibility({
    employeeId: user.id,
    gradeLevel: user.grade,
    // ... other params
  });

  if (isLoading) return <LoadingSpinner />;

  if (!result?.isEligible) {
    return (
      <div className="alert alert-error">
        <h3>Unable to Complete Booking</h3>
        <ul>
          {result?.violations.map(v => (
            <li key={v.code}>{v.message}</li>
          ))}
        </ul>
        <div className="mt-4">
          <h4>Suggestions:</h4>
          <ul>
            {result?.recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return <BookingFormContent />;
}
```

## Advanced Usage

### Custom Rule Creation

```typescript
import { EligibilityRule, EligibilityEngine } from '@/lib/engines/eligibility-engine';

// Create special rule for executive team
const executiveRule: EligibilityRule = {
  id: 'executive-rule',
  name: 'Executive Special',
  description: 'Extended entitlements for executive team members',
  priority: 150, // Highest priority
  conditions: [
    {
      field: 'department',
      operator: 'in',
      value: ['C_SUITE', 'VP_OFFICE'],
    },
  ],
  entitlements: {
    maxNightsPerYear: 90,
    maxNightsPerBooking: 30,
    maxConcurrentBookings: 5,
    allowedPropertyTypes: ['HOTEL', 'APARTMENT', 'VILLA', 'RESORT', 'CLUBHOUSE'],
    allowedRoomTypes: ['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE', 'PENTHOUSE'],
    maxDailyRate: 1000,
    advanceBookingDays: 365,
    allowFAMTrips: true,
    allowGuestAccompaniment: true,
    maxGuests: 6,
  },
  restrictions: {
    blackoutDates: [],
    blackoutProperties: [],
    requiredApprovalLevel: 1,
    coolingPeriodDays: 0,
    peakSeasonReduction: 5,
  },
  isActive: true,
  effectiveFrom: new Date('2024-01-01'),
  effectiveUntil: new Date('2026-12-31'),
};

// Create engine with custom rule at top priority
const engine = new EligibilityEngine([executiveRule, ...DEFAULT_RULES]);
```

### Dynamic Rule Configuration

```typescript
// Load rules from database
async function createDynamicEngine() {
  const rulesFromDb = await RuleService.getAllActiveRules();

  // Convert DB format to EligibilityRule if needed
  const eligibilityRules = rulesFromDb.map(rule => ({
    id: rule.id,
    name: rule.name,
    description: rule.description,
    priority: rule.priority,
    conditions: rule.conditions,
    entitlements: rule.entitlements,
    restrictions: rule.restrictions,
    isActive: rule.isActive,
    effectiveFrom: new Date(rule.effectiveFrom),
    effectiveUntil: new Date(rule.effectiveUntil),
  }));

  return new EligibilityEngine(eligibilityRules);
}
```

### Audit Trail

```typescript
// Log eligibility decisions for audit
function logEligibilityDecision(request, result) {
  AuditService.log({
    action: 'ELIGIBILITY_CHECK',
    employeeId: request.employeeId,
    propertyId: request.propertyId,
    checkInDate: request.checkInDate,
    eligible: result.isEligible,
    matchedRule: result.matchedRule?.id,
    violations: result.violations.map(v => v.code),
    approvalLevel: result.requiredApprovalLevel,
    timestamp: new Date(),
  });
}
```

## Testing

### Running Tests

```bash
# Run all tests
vitest src/lib/engines/eligibility-engine.test.ts

# Run specific test suite
vitest src/lib/engines/eligibility-engine.test.ts -t "Grade Level"

# Watch mode
vitest --watch src/lib/engines/eligibility-engine.test.ts

# Coverage
vitest --coverage src/lib/engines/eligibility-engine.test.ts
```

### Writing Custom Tests

```typescript
import { describe, it, expect } from 'vitest';
import { EligibilityEngine } from './eligibility-engine';

describe('Custom Rule Tests', () => {
  const engine = new EligibilityEngine([customRule]);

  it('should enforce custom rule conditions', () => {
    const result = engine.checkEligibility({
      // ... test request
    });

    expect(result.matchedRule?.id).toBe('custom-rule-id');
    expect(result.isEligible).toBe(true);
  });
});
```

## Troubleshooting

### Issue: Booking eligible but approval required

**Solution**: Check `requiredApprovalLevel` in result. Higher levels (2, 3) need manager approval before proceeding.

### Issue: No matching rule found

**Solution**: Verify employee profile matches at least one rule's conditions. Check rule conditions and employee data.

### Issue: Property type not allowed

**Solution**: Check employee's grade level entitlements. Use `getAvailableProperties()` to see allowed types.

### Issue: Dates marked as blackout

**Solution**: Check `restrictions.blackoutDates` in matched rule. Consider dates around holidays.

### Issue: Cooling period not met

**Solution**: Check `restrictions.coolingPeriodDays` in matched rule and `lastBookingEndDate` in request.

## Performance Tips

1. **Cache rule engine**: Create single instance, reuse across requests
2. **Batch checks**: Check eligibility for multiple bookings efficiently
3. **Database queries**: Get user usage data asynchronously before checking
4. **Memoize results**: Cache eligibility results for same parameters

```typescript
// Example: Singleton pattern
let engineInstance: EligibilityEngine | null = null;

export function getEligibilityEngine(): EligibilityEngine {
  if (!engineInstance) {
    engineInstance = new EligibilityEngine(DEFAULT_RULES);
  }
  return engineInstance;
}
```

## See Also

- [ELIGIBILITY_ENGINE.md](./ELIGIBILITY_ENGINE.md) - Full API documentation
- [eligibility-engine.ts](./eligibility-engine.ts) - Source code
- [eligibility-engine.test.ts](./eligibility-engine.test.ts) - Test examples
