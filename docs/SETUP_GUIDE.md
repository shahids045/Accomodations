# AMS Setup Guide

Complete setup guide for the Accommodation Management System (AMS) with authentication, database, and CI/CD configuration.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Authentication Configuration](#authentication-configuration)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Docker Compose](#docker-compose)
7. [CI/CD Pipeline](#cicd-pipeline)
8. [Environment Variables](#environment-variables)

## Prerequisites

- Node.js 20.x LTS
- npm or pnpm
- PostgreSQL 15+ (or use Docker)
- Docker & Docker Compose (optional, for containerized development)
- Git

## Local Development Setup

### 1. Clone Repository and Install Dependencies

```bash
git clone <repository-url>
cd accommodation-project
npm install
```

### 2. Copy Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and update the values for your environment.

### 3. Set Up Database

#### Option A: Using Docker Compose (Recommended)

```bash
docker-compose up -d postgres redis mailhog
```

This starts:
- PostgreSQL on port 5432
- Redis on port 6379
- Mailhog (email testing) on port 8025 (web UI)

#### Option B: Local PostgreSQL

Install PostgreSQL 15+ and create a database:

```bash
createdb accommodation_db
```

Update `DATABASE_URL` in `.env.local`:

```
DATABASE_URL="postgresql://user:password@localhost:5432/accommodation_db"
```

### 4. Run Database Migrations

```bash
npx prisma migrate deploy
```

### 5. Seed Development Data (Optional)

```bash
npx prisma db seed
```

## Authentication Configuration

The AMS supports multiple authentication methods:

### Development/Testing: Credentials Provider

For local development without configuring OAuth providers:

1. Use the default credentials in the login page
2. Set `NODE_ENV=development` in `.env.local`
3. The Credentials provider will be available

### Production: Azure AD (OIDC)

Azure AD is the primary enterprise SSO provider. To configure:

1. **Register Application in Azure Portal**
   - Go to Azure AD > App registrations > New registration
   - Set Redirect URI: `https://yourdomain.com/api/auth/callback/azure-ad`
   - Copy Application (client) ID
   - Create Client Secret

2. **Add to Environment Variables**

```bash
AZURE_AD_CLIENT_ID=<application-id>
AZURE_AD_CLIENT_SECRET=<client-secret>
AZURE_AD_TENANT_ID=<tenant-id>
# or use 'common' for multi-tenant
```

3. **Configure Tenant Scope (Optional)**

By default, uses 'common' tenant for multi-tenant scenarios. For single tenant:

```bash
AZURE_AD_TENANT_ID=<your-tenant-id>
```

### Secondary: Google OAuth

For business users without enterprise SSO:

1. **Create Google OAuth App**
   - Go to Google Cloud Console > APIs & Services > Credentials
   - Create OAuth 2.0 Client ID
   - Set Authorized redirect URIs: `https://yourdomain.com/api/auth/callback/google`
   - Copy Client ID and Secret

2. **Add to Environment Variables**

```bash
GOOGLE_CLIENT_ID=<client-id>
GOOGLE_CLIENT_SECRET=<client-secret>
```

### SAML Support

For legacy enterprise systems requiring SAML:

SAML integration requires custom implementation. See `src/lib/auth.ts` for extension points.

## Database Setup

### Schema and Types

Prisma automatically generates:
- Database schema (if creating new)
- TypeScript types for models
- Query builder types

View schema: `prisma/schema.prisma`

### Creating New Migrations

After modifying `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name descriptive_migration_name
```

This:
1. Creates migration file
2. Applies migration to database
3. Regenerates Prisma Client

### Database Connection Pooling

For production deployments with many concurrent connections, use PgBouncer:

```
DATABASE_URL="postgresql://user:password@pgbouncer:6432/accommodation_db?schema=public"
```

## Running the Application

### Development Mode

```bash
npm run dev
```

- App runs on `http://localhost:3000`
- Hot module reloading enabled
- TypeScript checking on save

### Production Build

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
npm run lint:fix
```

### Testing

```bash
npm run test:unit      # Unit tests
npm run test:e2e       # E2E tests
npm run test:coverage  # Coverage report
```

## Docker Compose

### Start All Services

```bash
docker-compose up
```

Or detached:

```bash
docker-compose up -d
```

### Services Started

| Service | Port | URL |
|---------|------|-----|
| Next.js App | 3000 | http://localhost:3000 |
| PostgreSQL | 5432 | - |
| Redis | 6379 | - |
| Mailhog Web UI | 8025 | http://localhost:8025 |
| Mailhog SMTP | 1025 | - |

### Access Email Logs

Open `http://localhost:8025` to see emails sent during development.

### Stop Services

```bash
docker-compose down
```

### Reset Database

```bash
docker-compose down -v  # -v removes volumes
docker-compose up       # Recreates fresh database
```

## CI/CD Pipeline

### GitHub Actions Workflows

Two main workflows configured in `.github/workflows/`:

#### 1. CI Workflow (`ci.yml`)

Runs on:
- Every push to `main` and `develop` branches
- Every pull request to `main` and `develop`
- Scheduled nightly

Jobs:
- **Lint**: ESLint code style checks
- **Type Check**: TypeScript compilation
- **Unit Tests**: Jest with coverage
- **E2E Tests**: Playwright with PostgreSQL
- **Build**: Next.js production build
- **Docker Build**: Multi-stage Docker image build

#### 2. Deploy Workflow (`deploy.yml`)

Runs on:
- Push to `main` branch (after CI passes)
- Manual trigger via workflow dispatch

Jobs:
- **Build Docker Image**: Push to registry
- **Deploy to Staging**: ECS service update
- **Health Checks**: Verify deployment
- **Smoke Tests**: Basic functionality tests
- **Auto Rollback**: Revert on failure

### Setting Up CI/CD

1. **GitHub Secrets Configuration**

Add these secrets to your GitHub repository:

```
NEXTAUTH_SECRET              # Generate: openssl rand -base64 32
AZURE_AD_CLIENT_ID           # Azure AD app ID
AZURE_AD_CLIENT_SECRET       # Azure AD secret
AZURE_AD_TENANT_ID           # Azure AD tenant
GOOGLE_CLIENT_ID             # Google OAuth ID
GOOGLE_CLIENT_SECRET         # Google OAuth secret
AWS_REGION                   # AWS region for deployments
AWS_ROLE_TO_ASSUME           # IAM role ARN
SLACK_WEBHOOK                # Slack notification webhook
```

2. **Branch Protection Rules**

Set up in GitHub repository settings:

```
Branch: main
  - Require status checks to pass before merging
  - Require code review before merging (1 required)
  - Enforce all conversations resolved
```

3. **Environment Configuration**

Create environments in GitHub:

```
Environments:
  - development
  - staging
  - production (with manual approval)
```

### Manual Workflow Runs

Trigger deployment manually:

```bash
gh workflow run deploy.yml -f ref=main
```

Or via GitHub UI: Actions > Deploy > Run workflow

### Monitoring Workflow Runs

View logs:

```bash
gh run list
gh run view <run-id>
```

Or check GitHub Actions tab in repository.

## Environment Variables

### Required Variables

```bash
# Authentication
NEXTAUTH_SECRET=<random-key-min-32-chars>
NEXTAUTH_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/ams

# Redis (optional, for sessions/caching)
REDIS_URL=redis://localhost:6379
```

### Optional OAuth Providers

```bash
# Azure AD
AZURE_AD_CLIENT_ID=...
AZURE_AD_CLIENT_SECRET=...
AZURE_AD_TENANT_ID=...

# Google
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### Email Configuration

```bash
SMTP_HOST=mailhog
SMTP_PORT=1025
EMAIL_FROM=noreply@accommodation.local
```

### Application Settings

```bash
NODE_ENV=development  # development, staging, production
LOG_LEVEL=debug       # debug, info, warn, error
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Database Connection Issues

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check Prisma client
npx prisma db execute --stdin < <(echo "SELECT 1")
```

### Docker Issues

```bash
# Clean up containers and volumes
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# View logs
docker-compose logs -f app
```

### Authentication Not Working

1. Check `.env.local` has correct values
2. Verify NEXTAUTH_SECRET is set and consistent
3. Check NEXTAUTH_URL matches your domain
4. For OAuth: verify redirect URIs match exactly

### Build Failures

```bash
# Clear cache
rm -rf .next node_modules

# Reinstall
npm install

# Rebuild
npm run build
```

## Next Steps

1. Review [Architecture Decisions](./architecture/README.md)
2. Check [Authentication Configuration](./architecture/decisions/004-authentication-sso-oidc.md)
3. Read [Multi-Tenancy Design](./architecture/decisions/006-multi-tenant-architecture.md)
4. Configure your specific OAuth providers
5. Set up GitHub secrets and deploy workflows
6. Run tests: `npm run test:unit && npm run test:e2e`

## Support and Resources

- **NextAuth.js**: https://next-auth.js.org
- **Next.js**: https://nextjs.org
- **Prisma**: https://www.prisma.io
- **tRPC**: https://trpc.io
- **GitHub Actions**: https://docs.github.com/en/actions
