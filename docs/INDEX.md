# AMS Documentation Index

Complete documentation index for the Accommodation Management System (AMS).

## Quick Links

### Getting Started
- **[Setup Guide](./SETUP_GUIDE.md)** - Complete setup instructions for local development and deployment
- **[Created Files Summary](./CREATED_FILES_SUMMARY.md)** - List of all files created for this project

### Architecture
- **[Architecture Overview](./architecture/README.md)** - Overview of all architecture decisions
- **[Architecture Decisions](./architecture/decisions/)** - Detailed decision records

### Configuration
- **.env.example** - Environment variable configuration template
- **.github/workflows/ci.yml** - Continuous Integration pipeline
- **.github/workflows/deploy.yml** - Staging deployment pipeline
- **docker-compose.yml** - Local development with Docker
- **Dockerfile** - Docker image configuration

### Source Code
- **src/lib/auth.ts** - NextAuth v5 configuration
- **src/app/api/auth/[...nextauth]/route.ts** - Authentication API routes
- **src/middleware.ts** - Route protection and tenant context middleware

---

## Documentation Overview

### 1. Setup Guide
**Location**: `docs/SETUP_GUIDE.md`

Complete setup instructions covering:
- Prerequisites and installation
- Local development setup
- Authentication configuration (Azure AD, Google)
- Database setup (local or Docker)
- Running the application
- Docker Compose setup
- CI/CD pipeline configuration
- Environment variables
- Troubleshooting

**Start here if you're new to the project.**

### 2. Architecture Decisions
**Location**: `docs/architecture/decisions/`

Eight accepted Architecture Decision Records covering:

| # | Decision | Topic |
|---|----------|-------|
| 001 | Next.js 15 with App Router | Framework |
| 002 | tRPC with Zod validation | API Layer |
| 003 | Prisma ORM | Database |
| 004 | NextAuth v5 with OAuth/OIDC | Authentication |
| 005 | Zustand + TanStack Query | State Management |
| 006 | Shared Database with RLS | Multi-Tenancy |
| 007 | State Machine Workflows | Approval Workflows |
| 008 | GitHub Actions + Docker | CI/CD |

Each ADR includes:
- Status (Accepted, Proposed, Deprecated, Superseded)
- Context and requirements
- Decision and rationale
- Positive and negative consequences
- Related decisions

**Read these to understand why we chose our tech stack and architecture.**

### 3. Created Files Summary
**Location**: `docs/CREATED_FILES_SUMMARY.md`

Detailed summary of all created and updated files:
- File locations and sizes
- Purpose of each file
- Key features and configurations
- Implementation checklist
- File organization diagram

**Reference this for a complete inventory of changes.**

---

## Technology Stack Overview

### Frontend
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **State Management**: Zustand (UI) + TanStack Query (server)
- **Styling**: (Configure based on your preference)

### Backend
- **API**: tRPC with Zod validation
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth v5 (Auth.js)
- **Sessions**: JWT with optional database fallback

### Infrastructure
- **Container**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Database**: PostgreSQL 15
- **Cache**: Redis (optional)
- **Email**: SMTP (Mailhog for dev)

### Security
- **Authentication Methods**:
  - Azure AD (OIDC) - Primary enterprise SSO
  - Google OAuth - Secondary option
  - Credentials - Development/testing
- **Authorization**: Role-based access control (RBAC)
- **Multi-tenancy**: Row-level security at database layer
- **Session Management**: JWT with automatic refresh

---

## Project Structure

```
accommodation-project/
├── docs/                                    # Documentation
│   ├── INDEX.md                            # This file
│   ├── SETUP_GUIDE.md                      # Setup instructions
│   ├── CREATED_FILES_SUMMARY.md            # Files inventory
│   └── architecture/                       # Architecture decisions
│       ├── README.md
│       └── decisions/
│           ├── 001-nextjs-app-router.md
│           ├── 002-trpc-api-layer.md
│           ├── 003-prisma-orm.md
│           ├── 004-authentication-sso-oidc.md
│           ├── 005-state-management.md
│           ├── 006-multi-tenant-architecture.md
│           ├── 007-approval-workflow-engine.md
│           └── 008-ci-cd-pipeline.md
│
├── src/                                     # Source code
│   ├── app/
│   │   ├── api/
│   │   │   └── auth/[...nextauth]/
│   │   │       └── route.ts                # Auth API handler
│   │   └── ...
│   ├── lib/
│   │   ├── auth.ts                         # NextAuth config
│   │   ├── prisma.ts
│   │   └── ...
│   ├── middleware.ts                       # Route protection
│   └── ...
│
├── .github/
│   └── workflows/
│       ├── ci.yml                          # CI pipeline
│       └── deploy.yml                      # Deploy pipeline
│
├── prisma/
│   └── schema.prisma                       # Database schema
│
├── Dockerfile                              # Docker config
├── docker-compose.yml                      # Docker Compose
├── .env.example                            # Environment template
├── package.json
└── ...
```

---

## Common Tasks

### Start Local Development
```bash
# Install dependencies
npm install

# Start services (PostgreSQL, Redis, Mailhog)
docker-compose up -d

# Run migrations
npx prisma migrate deploy

# Start development server
npm run dev
```

Visit `http://localhost:3000` to see the app.

### Test Authentication
```bash
# Credentials provider (dev mode)
Email: user@example.com
Password: password

# Or configure Azure AD/Google OAuth
# See SETUP_GUIDE.md for details
```

### Run Tests
```bash
npm run test:unit        # Unit tests
npm run test:e2e         # E2E tests
npm run test:coverage    # Coverage report
```

### Build Production Image
```bash
npm run build
docker build -t ams:latest .
```

### Deploy to Staging
```bash
git push origin main     # Triggers CI and auto-deploy
```

---

## Key Files to Know

### Authentication
- `src/lib/auth.ts` - NextAuth configuration with providers
- `src/app/api/auth/[...nextauth]/route.ts` - Auth API routes
- `src/middleware.ts` - Route protection and tenant context

### Database
- `prisma/schema.prisma` - Data model and schema
- `src/lib/prisma.ts` - Prisma client instance

### API
- `src/server/routers/` - tRPC routers (CRUD endpoints)
- `src/server/trpc.ts` - tRPC server setup

### CI/CD
- `.github/workflows/ci.yml` - Lint, test, build pipeline
- `.github/workflows/deploy.yml` - Staging deployment
- `Dockerfile` - Docker image definition
- `docker-compose.yml` - Local development services

---

## Environment Setup

### Development
```
NODE_ENV=development
NEXTAUTH_SECRET=your-dev-secret
DATABASE_URL=postgresql://...
```

### Staging
```
NODE_ENV=staging
NEXTAUTH_SECRET=your-staging-secret
DATABASE_URL=postgresql://...
AZURE_AD_CLIENT_ID=...
GOOGLE_CLIENT_ID=...
```

### Production
```
NODE_ENV=production
NEXTAUTH_SECRET=your-prod-secret
DATABASE_URL=postgresql://...
AZURE_AD_CLIENT_ID=...
```

See `.env.example` and `SETUP_GUIDE.md` for complete environment configuration.

---

## Authentication Providers

### Azure AD (OIDC)
- **Type**: Enterprise SSO
- **Setup**: [See SETUP_GUIDE.md](./SETUP_GUIDE.md#production-azure-ad-oidc)
- **Status**: Ready for production

### Google OAuth
- **Type**: Secondary option
- **Setup**: [See SETUP_GUIDE.md](./SETUP_GUIDE.md#secondary-google-oauth)
- **Status**: Ready for production

### Credentials (Development)
- **Type**: Username/password
- **Usage**: Development and testing only
- **Status**: Enabled in development mode

### SAML (Future)
- **Type**: Enterprise federation
- **Status**: Architecture in place, implementation needed
- **Notes**: Custom provider implementation required

---

## Performance Considerations

### Frontend Performance
- Next.js Server Components reduce JavaScript payload
- Automatic code splitting and tree-shaking
- Image optimization with `next/image`
- Streaming for better perceived performance

### Backend Performance
- tRPC automatic batching of requests
- TanStack Query automatic caching and deduplication
- Prisma query optimization
- Database indexing on organizational/property scopes

### Database Performance
- Indices on `(organization_id, ...)` for multi-tenant queries
- Row-level security enforced at database level
- Connection pooling with PgBouncer (production)

---

## Security Best Practices

### Session Management
- JWT tokens with 30-day expiration
- Automatic refresh token rotation
- HTTPS-only cookies in production
- SameSite=Lax CSRF protection

### Data Isolation
- Row-level security (RLS) at database
- Organization/property scoping in all queries
- Middleware enforcement of tenant context
- Audit logging of all data access

### Secret Management
- Environment variables for all secrets
- GitHub Secrets for CI/CD
- No secrets in version control
- Regular secret rotation

---

## Monitoring and Observability

### Logging
- Audit logs for authentication events
- Database logs for schema changes
- Application logs in JSON format
- Structured logging for debugging

### Health Checks
- Application: GET `/api/health`
- Database: Prisma health check
- Docker: Container health checks

### CI/CD Monitoring
- GitHub Actions logs
- Codecov for test coverage
- Slack notifications for deployments

---

## Support and Resources

### Documentation
- [NextAuth.js Documentation](https://next-auth.js.org)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [tRPC Documentation](https://trpc.io/docs)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

### Getting Help
1. Check the [SETUP_GUIDE.md](./SETUP_GUIDE.md) troubleshooting section
2. Review relevant ADR for architectural questions
3. Check GitHub Issues for similar problems
4. Create an issue with detailed reproduction steps

---

## Next Steps

1. **First Time?** → Read [SETUP_GUIDE.md](./SETUP_GUIDE.md)
2. **Want to understand architecture?** → Read [Architecture Overview](./architecture/README.md)
3. **Need to configure auth?** → See [Authentication ADR](./architecture/decisions/004-authentication-sso-oidc.md)
4. **Setting up CI/CD?** → See [CI/CD ADR](./architecture/decisions/008-ci-cd-pipeline.md)
5. **Ready to code?** → Install dependencies and start developing

---

## Document Versions

| Document | Version | Last Updated |
|----------|---------|--------------|
| Setup Guide | 1.0 | 2026-03-23 |
| Architecture Overview | 1.0 | 2026-03-23 |
| ADR 001-008 | 1.0 | 2026-03-23 |
| This Index | 1.0 | 2026-03-23 |

---

**Documentation maintained by**: AMS Development Team
**Last updated**: March 23, 2026
**Repository**: accommodation-project

For questions or improvements to documentation, please open an issue or submit a PR.
