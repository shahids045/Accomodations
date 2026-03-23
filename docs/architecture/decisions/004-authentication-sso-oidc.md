# ADR 004: Use NextAuth v5 (Auth.js) with OIDC and SAML for SSO

**Status**: Accepted

**Date**: 2026-03-23

## Context

The AMS serves enterprise customers requiring:
- Single Sign-On (SSO) integration with corporate identity providers
- OIDC support for modern identity providers (Azure AD, Google, Okta)
- SAML support for legacy enterprise systems
- Session-based authentication for web application
- Role-based access control (RBAC)
- Audit logging of authentication events
- Secure session management with CSRF protection

Building a custom authentication system would introduce security risks and increase maintenance burden. OAuth2/OIDC is the industry standard for SSO.

## Decision

We will use **NextAuth v5 (Auth.js)** with:
- **Primary**: Azure AD provider (OIDC) for enterprise customers
- **Secondary**: Google OAuth for business users
- **Development**: Credentials provider for testing
- **Session strategy**: JWT tokens with optional database persistence
- **Callbacks**: Custom role mapping and property assignment
- **Database**: Prisma Adapter for session/user management
- **Custom pages**: Branded login and error pages
- **Event handlers**: Audit logging on sign in/out

## Consequences

### Positive
- Industry-standard OAuth2/OIDC implementation
- Zero password management responsibility
- Built-in CSRF protection and secure session handling
- Seamless multi-provider support
- Database adapters for flexible session management
- Event hooks for audit logging and monitoring
- Automatic provider configuration via discovery
- Mature library with extensive community support

### Negative
- Coupling to NextAuth/Auth.js ecosystem
- Custom SAML provider integration requires additional work
- Limited control over low-level OAuth flow
- Session management adds database overhead
- Some advanced scenarios require workarounds

### Neutral
- Requires additional dependencies (@next-auth/prisma-adapter, etc.)
- Needs careful handling of environment variables for secrets

## Implementation Details

### Providers
```
- Azure AD (OIDC): Enterprise SSO
- Google OAuth: Secondary option
- Credentials (dev only): Username/password for testing
```

### Session Management
- JWT for stateless operation (API routes)
- Database session fallback for security
- 30-day default session lifetime
- Refresh token rotation

### Callbacks
- `jwt`: Token customization (add roles, property IDs)
- `session`: Expose user data and roles to client
- `authorized`: Route-level access control
- `signIn`: Conditional sign-in logic
- Event handlers for audit logging

### Security
- HTTPS-only cookies (production)
- SameSite=Lax for CSRF protection
- PKCE for public clients
- Nonce validation for OIDC
- Secure random token generation

## Related Decisions
- ADR 001: Next.js 15 with App Router
- ADR 005: Client state management with Zustand + TanStack Query
- ADR 006: Multi-tenant architecture
