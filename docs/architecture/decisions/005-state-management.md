# ADR 005: Use Zustand for UI State and TanStack Query for Server State

**Status**: Accepted

**Date**: 2026-03-23

## Context

The AMS requires client-side state management for:
- **UI State**: Modal visibility, sidebar collapse, theme, filters, pagination
- **Server State**: User data, properties, bookings, cached API responses
- **Performance**: Efficient caching, deduplication, background updates

Traditional Redux adds boilerplate; Context API lacks caching. Server state and UI state have different patterns and should be separated.

## Decision

We will use:
- **Zustand** for lightweight UI state management
  - Simple API with minimal boilerplate
  - Dev tools integration for debugging
  - Middleware for persistence if needed

- **TanStack Query (React Query)** for server state
  - Automatic caching and deduplication
  - Stale-while-revalidate pattern
  - Background refetching
  - Optimistic updates
  - Integration with tRPC through `@trpc/react-query`

## Consequences

### Positive
- Minimal boilerplate for UI state (vs Redux)
- Clear separation of concerns (UI vs server state)
- TanStack Query provides battle-tested caching
- Automatic request deduplication saves bandwidth
- Background refetching keeps data fresh
- Built-in devtools for debugging
- tRPC integration provides zero-config setup
- Easy-to-reason-about state mutations

### Negative
- Two libraries instead of one (slight learning curve)
- Zustand is smaller ecosystem than Redux
- TanStack Query requires understanding cache keys
- SSR requires careful hydration configuration

### Neutral
- Requires devtools for best experience

## Implementation Details

### Zustand Stores
- One store per feature (e.g., `bookingFiltersStore`, `uiStore`)
- Combine related stores with composition
- Use persist middleware for filters, preferences
- Keep stores lightweight and UI-focused

### TanStack Query Setup
- Global query client configuration in root layout
- Query keys organized by resource (e.g., `['bookings', bookingId]`)
- Mutations with `onSuccess`/`onError` callbacks
- Optimistic updates for better UX
- Background refetch on window focus
- Stale time configuration per resource type

### tRPC Integration
- `@trpc/react-query` provides hooks automatically
- Query keys generated automatically
- Type-safe mutations and queries
- Automatic batching of requests

## Related Decisions
- ADR 002: tRPC for API communication
- ADR 001: Next.js 15 with App Router
