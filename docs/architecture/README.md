# Architecture Documentation

This directory contains the Architecture Decision Records (ADRs) for the Accommodation Management System (AMS).

## What are Architecture Decision Records?

An Architecture Decision Record (ADR) is a document that captures an important architectural decision made along with its context and consequences.

Each ADR follows the standard template:
- **Status**: Proposed, Accepted, Deprecated, Superseded
- **Context**: The issue we're facing, requirements, and constraints
- **Decision**: What we decided to do and why
- **Consequences**: Results of the decision, both positive and negative

## Available Decisions

| # | Title | Status | Topic |
|---|-------|--------|-------|
| [001](./decisions/001-nextjs-app-router.md) | Use Next.js 15 with App Router | Accepted | Framework |
| [002](./decisions/002-trpc-api-layer.md) | Use tRPC for Type-Safe API Communication | Accepted | API Layer |
| [003](./decisions/003-prisma-orm.md) | Use Prisma as ORM | Accepted | Database |
| [004](./decisions/004-authentication-sso-oidc.md) | Use NextAuth v5 with OIDC/SAML for SSO | Accepted | Authentication |
| [005](./decisions/005-state-management.md) | Use Zustand for UI State and TanStack Query for Server State | Accepted | State Management |
| [006](./decisions/006-multi-tenant-architecture.md) | Use Shared Database with Row-Level Security for Multi-Tenancy | Accepted | Architecture |
| [007](./decisions/007-approval-workflow-engine.md) | Use State Machine-Based Workflow Engine for Approvals | Accepted | Workflows |
| [008](./decisions/008-ci-cd-pipeline.md) | Use GitHub Actions with Docker for CI/CD | Accepted | DevOps |

## Navigation by Topic

### Framework & Tooling
- [001: Next.js 15 with App Router](./decisions/001-nextjs-app-router.md)
- [008: GitHub Actions CI/CD](./decisions/008-ci-cd-pipeline.md)

### API & Data Layer
- [002: tRPC for Type-Safe APIs](./decisions/002-trpc-api-layer.md)
- [003: Prisma ORM](./decisions/003-prisma-orm.md)

### Frontend & State
- [005: State Management with Zustand + TanStack Query](./decisions/005-state-management.md)

### Backend & Architecture
- [004: NextAuth v5 Authentication](./decisions/004-authentication-sso-oidc.md)
- [006: Multi-Tenant Architecture](./decisions/006-multi-tenant-architecture.md)
- [007: Approval Workflow Engine](./decisions/007-approval-workflow-engine.md)

## Decision Relationships

```
┌─────────────────────────────────────────────┐
│        Framework Layer (ADR 001)            │
│       Next.js 15 App Router                 │
└─────────────┬───────────────────────────────┘
              │
      ┌───────┼───────┬──────────────────┐
      │       │       │                  │
      ▼       ▼       ▼                  ▼
   ┌──────┬──────┬──────────┐      ┌─────────┐
   │ API  │ State│ Auth     │      │ CI/CD   │
   │(002) │ (005)│ (004)    │      │ (008)   │
   └──┬───┴──┬───┴───┬──────┘      └─────────┘
      │      │       │
      ▼      ▼       ▼
   ┌────────────────────────────┐
   │    Database Layer (ADR 003)│
   │    Prisma ORM              │
   └──┬─────────────────────────┘
      │
      ├─────────────────────┐
      │                     │
      ▼                     ▼
   ┌────────────┐    ┌──────────────┐
   │ Multi-Tenant│    │ Workflows    │
   │   (ADR 006)│    │ (ADR 007)    │
   └────────────┘    └──────────────┘
```

## Process for Adding New ADRs

When you need to make a significant architectural decision:

1. **Create a new ADR file** in `decisions/` with the next number
2. **Use the template** from existing ADRs
3. **Fill in all sections**: Status, Context, Decision, Consequences
4. **Reference related decisions** in the ADR
5. **Update this README** with the new decision
6. **Get team approval** before merging

## Current Architecture Summary

The AMS uses a **modern, type-safe, full-stack JavaScript architecture** built around:

- **Frontend**: Next.js 15 with React Server Components
- **API**: tRPC with end-to-end type safety
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: NextAuth v5 with enterprise SSO (Azure AD, Google)
- **State**: Zustand (UI) + TanStack Query (server state)
- **Multi-tenancy**: Row-level security at database layer
- **Workflows**: State machine-based approval engine
- **DevOps**: GitHub Actions with Docker containerization

This architecture prioritizes:
- **Type Safety**: TypeScript everywhere, zero runtime type generation
- **Developer Experience**: Minimal boilerplate, strong tooling support
- **Performance**: Server components, streaming, automatic caching
- **Enterprise Features**: SSO, RBAC, audit logging, multi-tenancy
- **Scalability**: Stateless services, efficient database queries

## Updating ADRs

ADRs are **immutable** once accepted. If a decision needs to change:

1. Create a **new ADR** with "Supersedes ADR-XXX" in the context
2. Update the superseded ADR's status to "Superseded by ADR-YYY"
3. Document why the original decision is no longer suitable
4. Keep both ADRs for historical context

## Questions or Suggestions?

If you have questions about architectural decisions or want to propose changes:

1. Open an issue in the repository
2. Reference the relevant ADR(s)
3. Explain your context and concerns
4. Propose an alternative if applicable
