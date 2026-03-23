# ADR 006: Use Shared Database with Row-Level Security for Multi-Tenancy

**Status**: Accepted

**Date**: 2026-03-23

## Context

The AMS serves multiple property management organizations/companies. Multi-tenancy options:

1. **Separate database per tenant**: Maximum isolation, higher ops cost
2. **Shared database with row-level security**: Balanced cost and isolation
3. **Shared schema, logical separation**: Minimal overhead, requires discipline

Requirements:
- Support 50+ organizations initially, scaling to 1000+
- Cost-effective operations
- Simple deployment and maintenance
- Strong data isolation (no accidental cross-tenant data leaks)
- Fast queries for single-tenant access patterns

## Decision

We will use a **shared PostgreSQL database with row-level security (RLS)**:
- Single `properties` table with organization/tenant identifiers
- RLS policies on all data tables to enforce tenant boundaries
- Tenant context passed through application layer
- Session-scoped tenant identification via user roles

## Consequences

### Positive
- Lower operational overhead vs separate databases
- Cost-effective for many organizations
- Simple deployment and backup strategy
- Data locality for cross-tenant analytics (if needed later)
- Database scaling handles growth naturally
- Fast context switching for multi-org support staff

### Negative
- RLS policies add database complexity
- Risk of RLS misconfiguration causing data leaks
- Cannot isolate tenants at infrastructure level
- Harder to audit which tenant accessed what data (though possible with logging)
- Database size grows with tenant count (more indices, larger tables)

### Neutral
- Requires discipline in application code to pass tenant context
- RLS policies must be carefully maintained

## Implementation Details

### Database Schema
- `organizations` table for tenant entities
- All data tables include `organization_id` foreign key
- RLS enabled on all data tables by default
- Composite indices on `(organization_id, other_columns)`

### Application Layer
- Extract `organization_id` from session (NextAuth)
- Middleware ensures tenant context in all requests
- tRPC routers accept implicit tenant context from session
- Prisma queries automatically filtered by organization_id

### Session Context
```typescript
// NextAuth callback adds organization_id to token/session
// Available in routers as: ctx.session.user.organizationId
```

### Audit Logging
- Log table with organization_id for compliance
- Track who accessed/modified data and when
- Separate RLS policy for audit log queries

## Alternative Considered
**Database per Tenant**: Higher ops cost, better isolation, reserved for future if scaling demands it.

## Related Decisions
- ADR 004: NextAuth v5 authentication
- ADR 003: Prisma ORM
- ADR 007: Approval workflow engine
