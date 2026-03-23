# ADR 001: Use Next.js 15 with App Router

**Status**: Accepted

**Date**: 2026-03-23

## Context

The Accommodation Management System requires a full-stack framework that supports:
- Server-side rendering (SSR) for SEO and performance
- Built-in API routes for backend functionality
- React Server Components for improved performance and reduced JavaScript payload
- Type-safe routing and API generation
- Seamless integration with TypeScript
- Built-in image optimization and performance features

Traditional SPA approaches would require separate frontend and backend deployments, increasing operational complexity. A full-stack framework allows unified development and deployment.

## Decision

We will use **Next.js 15 with App Router** as the primary framework, with:
- TypeScript for type safety
- React Server Components as the default component paradigm
- App Router for file-based routing (not Pages Router)
- API routes under `/src/app/api` for backend endpoints
- Middleware for request processing and route protection

## Consequences

### Positive
- Better performance through Server Components and automatic code splitting
- Streaming support for gradual UI loading
- Built-in image optimization and font management
- Unified TypeScript codebase across frontend and backend
- Native middleware support for authentication and authorization
- Excellent integration with Vercel and other deployment platforms
- Hot module reloading for faster development

### Negative
- App Router is newer with different mental models than traditional routing
- Team members need to learn Server Components, async components, and new patterns
- Debugging can be more complex with server-side code
- Some third-party libraries may not be fully compatible yet

### Neutral
- Coupling to Vercel/Next.js ecosystem (though Next.js is framework-agnostic)

## Related Decisions
- ADR 002: tRPC for API communication layer
- ADR 008: CI/CD pipeline with GitHub Actions
