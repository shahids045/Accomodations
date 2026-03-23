# ADR 008: Use GitHub Actions with Docker for CI/CD

**Status**: Accepted

**Date**: 2026-03-23

## Context

The AMS requires:
- Automated testing on every pull request
- Type checking and linting enforcement
- Build artifacts for deployment
- Automated deployment to staging/production
- Docker containerization for consistency

Requirements:
- Free tier should support current usage
- Good integration with GitHub repository
- Support for PostgreSQL test database
- Caching for faster builds
- Preview deployments for PRs
- Simple configuration in YAML

## Decision

We will use **GitHub Actions** with:
- Workflows in `.github/workflows/` directory
- **CI workflow** (`ci.yml`): Lint, type-check, test, build on every push/PR
- **Deploy workflow** (`deploy.yml`): Build Docker image and deploy on main branch
- Docker containers for consistency between dev/test/prod
- PostgreSQL service container for integration tests
- Node 20.x LTS as runtime

## Consequences

### Positive
- No cost for public repositories (included with GitHub)
- Native integration with GitHub repository
- Simple YAML configuration, low learning curve
- Good caching support for dependencies and build artifacts
- Service containers for PostgreSQL, Redis, etc.
- Matrix builds for multiple Node versions
- Reusable workflows and actions
- Built-in secrets management

### Negative
- Limited to GitHub (vendor lock-in)
- Free tier has usage limits (2000 minutes/month)
- Slower than self-hosted runners
- Less flexible than enterprise CI/CD systems
- Limited debugging capabilities

### Neutral
- Requires maintaining Dockerfile and docker-compose.yml
- Environment variable management for secrets

## Implementation Details

### CI Workflow (`ci.yml`)
Triggers: Push to main, PR to main, scheduled nightly builds

Jobs:
1. **Lint** (`eslint`): Check code style
2. **Type Check** (`tsc`): TypeScript compilation
3. **Unit Tests** (`jest`): Component and utility tests
4. **E2E Tests** (`playwright`): Integration tests with PostgreSQL
5. **Build** (`next build`): Production build

Caching:
- `node_modules` cached by `package-lock.json`
- `.next/cache` for Next.js incremental builds
- PostgreSQL database for tests

### Deploy Workflow (`deploy.yml`)
Triggers: Push to main (after CI passes)

Jobs:
1. **Build Docker Image**: Multi-stage build for optimization
2. **Push to Registry**: Docker Hub or GitHub Container Registry
3. **Deploy to Staging**: Deploy to staging environment
4. **Run Migrations**: Database migrations on staging
5. **Smoke Tests**: Health checks on deployed app

Preview Deployments:
- Enable GitHub Deployments for PR preview links
- Deploy to temporary environment per PR
- Clean up on PR close

### Docker Setup
- `Dockerfile`: Multi-stage build (deps, builder, runtime)
- `docker-compose.yml`: Local development with PostgreSQL, Redis, Mailhog
- Environment variables via `.env.local` (not in compose file)

### Secrets Management
- Store in GitHub Secrets: Database URL, OIDC credentials, deploy keys
- Pass to workflows via `secrets` context
- Never commit `.env` files with real secrets

## Database Testing
PostgreSQL service container in CI:
- Version: 15
- Port: 5432
- User: postgres
- Password: postgres (dev only)
- Database: ams_test

Migrations run before each test suite.

## Deployment Strategy
- Staging deployment on every main branch merge
- Production deployment requires manual approval (future)
- Automatic health checks post-deployment
- Automatic rollback on health check failure (future)

## Monitoring
- GitHub Actions usage dashboard
- Workflow run logs accessible from repository
- Slack integration for notifications (optional)

## Related Decisions
- ADR 001: Next.js 15 with App Router
- ADR 003: Prisma ORM (migrations)
- ADR 002: tRPC API (test coverage)
