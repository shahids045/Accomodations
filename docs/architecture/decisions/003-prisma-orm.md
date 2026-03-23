# ADR 003: Use Prisma as ORM

**Status**: Accepted

**Date**: 2026-03-23

## Context

The AMS uses PostgreSQL with complex data relationships including:
- Properties, accommodations, bookings
- Users with multi-tenant access control
- Approval workflows and audit logs
- Complex queries with filtering, sorting, and pagination

Requirements for the ORM:
- Type-safe queries with full TypeScript support
- Automatic migration management
- Seeding capability for development
- Support for relations and nested writes
- Performance suitable for multi-tenant queries
- Native support for JSON fields and enums

Raw SQL would reduce safety; other ORMs lack adequate TypeScript support or developer experience.

## Decision

We will use **Prisma v5** with:
- PostgreSQL as the primary database
- Schema-driven design in `prisma/schema.prisma`
- Automatic type generation for models
- Migration system for schema changes
- Seed scripts for development data
- Raw SQL queries where performance is critical

## Consequences

### Positive
- Excellent developer experience with autocomplete and type inference
- Automatic type generation matches database schema
- Built-in migration system with version control
- Native support for relations with eager/lazy loading
- JSON filtering and querying
- Powerful `where` conditions without string building
- Easy seeding for development and testing
- Prisma Client with automatic connection pooling

### Negative
- Performance overhead compared to raw SQL (typically 5-10%)
- Larger build size due to generated client
- Migration rewrites required for complex changes
- Debugging requires understanding Prisma internals at times
- Some advanced SQL patterns require raw queries

### Neutral
- Vendor lock-in to Prisma tooling (but queries are declarative)
- Requires `@prisma/client` in runtime dependencies

## Implementation Notes
- Use `prisma/seed.ts` for seeding development data
- Leverage generated types for API responses
- Implement row-level security at query layer (property scoping)
- Use transactions for multi-step operations
- Raw queries only for performance-critical sections

## Related Decisions
- ADR 006: Multi-tenant architecture with row-level security
- ADR 007: Approval workflow engine design
