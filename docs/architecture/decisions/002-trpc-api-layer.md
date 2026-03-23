# ADR 002: Use tRPC for Type-Safe API Communication

**Status**: Accepted

**Date**: 2026-03-23

## Context

The AMS requires communication between frontend and backend with these needs:
- End-to-end type safety without code generation
- Single source of truth for API contracts
- Automatic request/response validation
- Strong TypeScript integration
- Support for complex data structures and nested objects
- Real-time capabilities (subscriptions)
- Built-in error handling and type inference

Traditional REST APIs require manual type definitions and can lead to type mismatches. GraphQL adds complexity for CRUD-heavy applications.

## Decision

We will use **tRPC v11** with:
- Zod for runtime validation of inputs and outputs
- Router-based procedure definitions
- Separation of concerns: public routers, protected routers
- Middleware for authentication, authorization, and property scoping
- React Query (TanStack Query) integration for client-side caching

## Consequences

### Positive
- Complete end-to-end type safety with zero runtime cost
- No code generation required; types flow naturally from backend to frontend
- Faster development without separate API documentation
- Automatic validation of inputs/outputs with Zod
- Built-in middleware for cross-cutting concerns
- Better IDE support with autocomplete for API calls
- Smaller bundle size compared to GraphQL clients

### Negative
- Locked into TypeScript ecosystem (both frontend and backend must use TS)
- Limited to internal APIs; not suitable for public/third-party APIs
- Smaller ecosystem compared to REST or GraphQL
- Learning curve for teams unfamiliar with tRPC patterns

### Neutral
- Requires additional Zod validation layer (minimal overhead)

## Implementation Notes
- Define routers in `/src/server/routers` organized by domain
- Use middleware for auth, logging, and property scoping
- Leverage `createTRPCReact` for client hooks
- Implement error handling with `TRPCError`

## Related Decisions
- ADR 001: Next.js 15 with App Router
- ADR 004: NextAuth v5 for authentication
