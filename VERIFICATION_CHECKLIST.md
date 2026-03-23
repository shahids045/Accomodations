# Project Verification Checklist

Use this checklist to verify that all scaffold files are properly set up and ready for development.

## Type System & Validation ✅

- [ ] `src/types/index.ts` exports all necessary types
  - [ ] Prisma types re-exported
  - [ ] API response wrappers (ApiResponse, PaginatedResponse, ApiError)
  - [ ] Domain types (AuthUser, UserRole, BookingStatus, PaymentStatus)
  - [ ] Filter types for list endpoints

- [ ] `src/lib/validations/index.ts` contains Zod schemas
  - [ ] paginationSchema
  - [ ] dateRangeSchema
  - [ ] idSchema
  - [ ] User schemas (create, update)
  - [ ] Property schemas (create, update, filter)
  - [ ] Room schemas
  - [ ] Booking schemas (create, update, filter)
  - [ ] Review schemas
  - [ ] Payment schemas

## Utilities & Constants ✅

- [ ] `src/lib/utils.ts` includes all utilities
  - [ ] cn() for class merging
  - [ ] formatDate, formatDateTime, formatTime
  - [ ] daysBetween, formatCurrency, formatNumber
  - [ ] slugify, truncate, capitalize, camelToTitle
  - [ ] generateId, sleep
  - [ ] deepMerge, pick, omit

- [ ] `src/lib/constants.ts` has all constants
  - [ ] APP_NAME, APP_VERSION, APP_DESCRIPTION
  - [ ] Pagination constants (PAGE_SIZE, PAGE_SIZE_OPTIONS)
  - [ ] Status maps with colors and labels
  - [ ] User roles and hierarchy
  - [ ] Navigation items
  - [ ] Validation constraints

## Database & ORM ✅

- [ ] `src/lib/prisma.ts` implements singleton pattern
  - [ ] Proper globalThis assignment
  - [ ] Logging configuration for dev/prod
  - [ ] Default export

## State Management ✅

- [ ] `src/store/index.ts` exports all stores
  - [ ] useUiStore (sidebar, theme, notifications)
  - [ ] useAuthStore (user, permissions, logout)
  - [ ] useSearchStore (query, filters, pagination)
  - [ ] useModalStore (modal management)
  - [ ] useFormStore (multi-step forms)

## API & tRPC ✅

- [ ] `src/lib/trpc.ts` sets up tRPC client
  - [ ] getTrpcClient() function
  - [ ] httpBatchLink configuration
  - [ ] Base URL resolver

- [ ] `src/server/trpc.ts` configures tRPC server
  - [ ] createContext() function
  - [ ] publicProcedure defined
  - [ ] protectedProcedure with auth check
  - [ ] adminProcedure with role check
  - [ ] ownerProcedure with role check
  - [ ] staffProcedure with role check
  - [ ] Error formatting middleware
  - [ ] Logger middleware

- [ ] `src/server/routers/_app.ts` exists
  - [ ] Merges all sub-routers
  - [ ] Properly typed AppRouter

## Components & Providers ✅

- [ ] `src/components/providers.tsx` includes all providers
  - [ ] SessionProvider from NextAuth
  - [ ] tRPC Provider
  - [ ] QueryClientProvider
  - [ ] Proper QueryClient configuration

## Configuration Files ✅

- [ ] `tailwind.config.ts` has enterprise theme
  - [ ] Primary color palette (blue)
  - [ ] Secondary color palette (slate/gray)
  - [ ] Semantic colors (success, warning, error, info)
  - [ ] Custom spacing
  - [ ] Border radius definitions
  - [ ] Box shadows
  - [ ] Animation definitions
  - [ ] Content paths include all components

- [ ] `tsconfig.json` properly configured
  - [ ] Strict mode enabled
  - [ ] Path aliases (@/* → src/*)
  - [ ] ES2022 target
  - [ ] All strict checks enabled (noImplicitAny, etc.)

- [ ] `next.config.ts` optimized
  - [ ] React strict mode
  - [ ] Image configuration
  - [ ] Security headers
  - [ ] Experimental optimizations

- [ ] `.eslintrc.json` configured
  - [ ] Extends next/core-web-vitals
  - [ ] TypeScript rules
  - [ ] React rules
  - [ ] Proper ignore patterns

- [ ] `.prettierrc` configured
  - [ ] Semi-colons enabled
  - [ ] Single quotes
  - [ ] Print width set to 80
  - [ ] Trailing commas

- [ ] `.env.example` complete
  - [ ] DATABASE_URL
  - [ ] NEXTAUTH_SECRET and NEXTAUTH_URL
  - [ ] OAuth provider variables
  - [ ] Redis configuration
  - [ ] Email/SMTP configuration
  - [ ] Feature flags
  - [ ] AWS configuration (optional)
  - [ ] Monitoring services (optional)

## Documentation ✅

- [ ] ARCHITECTURE.md created
  - [ ] Project structure explained
  - [ ] Core modules documented
  - [ ] Type system explained
  - [ ] State management documented
  - [ ] API patterns shown
  - [ ] Conventions listed
  - [ ] Best practices included

- [ ] SETUP_GUIDE.md created
  - [ ] Quick start instructions
  - [ ] Environment setup
  - [ ] Development commands
  - [ ] Common patterns with examples
  - [ ] Tasks and workflows

- [ ] VERIFICATION_CHECKLIST.md created (this file)

## Pre-Development Checks ✅

### Files Exist & Are Readable
```bash
# Run this to verify key files exist:
ls -la src/types/index.ts
ls -la src/lib/prisma.ts
ls -la src/lib/utils.ts
ls -la src/lib/constants.ts
ls -la src/lib/validations/index.ts
ls -la src/lib/trpc.ts
ls -la src/server/trpc.ts
ls -la src/components/providers.tsx
ls -la tailwind.config.ts
ls -la tsconfig.json
ls -la next.config.ts
```

### Type Checking
```bash
# Ensure TypeScript compilation works:
npm run build
# Should complete without errors
```

### Linting
```bash
# Verify ESLint doesn't report critical issues:
npm run lint
# May have warnings, but no errors
```

### Runtime Check
```bash
# Start dev server and verify no startup errors:
npm run dev
# Should see "▲ Next.js" with no crash messages
```

## Import Path Verification ✅

Test these imports in your project:

```typescript
// Should all work without path errors:
import { cn } from '@/lib/utils';
import { APP_NAME } from '@/lib/constants';
import type { ApiResponse } from '@/types';
import { paginationSchema } from '@/lib/validations';
import { useAuthStore } from '@/store';
import { protectedProcedure } from '@/server/trpc';
import { prisma } from '@/lib/prisma';
import { trpc } from '@/lib/trpc';
```

## Database Verification ✅

- [ ] PostgreSQL running locally or remotely
- [ ] DATABASE_URL set in .env.local
- [ ] Database migrations applied: `npm run db:push`
- [ ] Can open Prisma Studio: `npm run db:studio`

## NextAuth Verification ✅

- [ ] NEXTAUTH_SECRET set (≥32 characters)
- [ ] NEXTAUTH_URL matches your dev URL
- [ ] OAuth providers configured (if using)
- [ ] Can access `/api/auth/signin`

## Development Ready Checklist ✅

- [ ] All files verified above are present
- [ ] `npm install` completed successfully
- [ ] `.env.local` created from `.env.example`
- [ ] Database set up and migrations applied
- [ ] `npm run dev` starts without errors
- [ ] Can navigate to http://localhost:3000
- [ ] No console errors in browser
- [ ] TypeScript compilation successful
- [ ] ESLint passes with no errors

## Integration Verification ✅

Test that all systems work together:

### 1. tRPC Integration
```typescript
// In a client component:
import { trpc } from '@/lib/trpc';

const query = trpc.property.list.useQuery({ page: 1 });
// Should type-check properly
```

### 2. State Management
```typescript
import { useAuthStore } from '@/store';

const { user } = useAuthStore();
// user should be properly typed
```

### 3. Validation
```typescript
import { propertyCreateSchema } from '@/lib/validations';

const result = propertyCreateSchema.parse(someData);
// Should validate and throw on invalid data
```

### 4. Database Access
```typescript
import { prisma } from '@/lib/prisma';

const properties = await prisma.property.findMany();
// Should have proper types from Prisma
```

## Troubleshooting

If any check fails, review:

1. **Type errors**: Check `tsconfig.json` and import paths
2. **Module not found**: Verify path aliases in `tsconfig.json`
3. **Validation errors**: Check Zod schemas in `src/lib/validations/`
4. **tRPC errors**: Verify client/server setup matches
5. **Store issues**: Check Zustand store definitions
6. **Database errors**: Verify DATABASE_URL and migrations

## Sign-Off

- [ ] All checks passed
- [ ] Project is development-ready
- [ ] Team is ready to start coding
- [ ] Documentation is understood

---

**Date Verified**: _______________________
**Verified By**: _______________________
**Notes**: ________________________________________________
