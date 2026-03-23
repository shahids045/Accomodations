# ADR 007: Use State Machine-Based Workflow Engine for Approvals

**Status**: Accepted

**Date**: 2026-03-23

## Context

The AMS requires flexible approval workflows for:
- **Booking approvals**: 1-3 level approvals based on booking value
- **Maintenance requests**: Approval by property manager or maintenance team
- **Compliance checks**: Multi-stage verification for regulatory requirements
- **Rate changes**: Approval chains for pricing adjustments

Requirements:
- Support configurable approval levels per organization
- Track approval history and audit trail
- Handle conditional logic (amount-based routing, escalations)
- Integrate with notifications
- Support parallel and sequential approvals

## Decision

We will use a **state machine-based workflow engine** with:
- Discrete workflow states (`pending`, `approved_level_1`, `approved_level_2`, `rejected`)
- Configurable rules per organization
- State transitions with guard conditions
- Audit log of all state changes
- Webhook/notification integration points
- Database-backed state persistence

## Consequences

### Positive
- Explicit state machine prevents invalid transitions
- Easy to audit approval history
- Configurable per organization
- Extensible to new workflows without code changes
- Clear separation of approval logic from business logic
- Type-safe state definitions with TypeScript
- Easy to understand approval flow visually

### Negative
- Additional complexity vs simple status columns
- State machine library dependency (or custom implementation)
- Database queries more complex with state conditions
- Initial setup overhead for workflows

### Neutral
- Requires careful state design upfront

## Implementation Details

### State Definitions
```typescript
type BookingApprovalState =
  | "pending"
  | "approved_level_1"
  | "approved_level_2"
  | "approved_final"
  | "rejected";
```

### Workflow Configuration
- Stored in database per organization
- Defines approval levels, approver roles, conditions
- Example: Booking > $1000 requires 2 approvals; <= $1000 requires 1

### State Transitions
- Explicitly defined transitions with guards
- Conditions based on: user role, amount, property type
- Failures recorded with reason

### Audit Log
- Immutable log of all approvals/rejections
- Includes who approved, when, reason
- Used for compliance and troubleshooting

### Notifications
- Events emitted on state transitions (pending, approved, rejected)
- Notification service listens and sends emails
- Escalation logic (remind if pending > 48h)

## Libraries Considered
- **XState**: Full-featured, more complex
- **State Machines**: Custom lightweight implementation
- **Approval pattern**: Implicit in application code (not chosen)

## Related Decisions
- ADR 002: tRPC for workflow API
- ADR 003: Prisma for audit log storage
- ADR 006: Multi-tenant architecture (per-org workflow config)
