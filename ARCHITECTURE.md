# AMS Architecture Documentation

This document provides an overview of the Accommodation Management System (AMS) project structure, folder organization, and key patterns.

## Table of Contents

1. [Project Structure](#project-structure)
2. [Core Modules](#core-modules)
3. [Type System](#type-system)
4. [State Management](#state-management)
5. [API & tRPC](#api--trpc)
6. [Conventions](#conventions)
7. [Development Workflow](#development-workflow)

---

## Project Structure

```
accommodation-project/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # Auth group - public routes
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/              # Dashboard group - protected routes
│   │   ├── api/                      # API routes & webhooks
│   │   │   ├── auth/
│   │   │   ├── trpc/
│   │   │   └── webhooks/
│   │   ├── layout.tsx                # Root layout with providers
│   │   ├── page.tsx                  # Home page
│   │   └── globals.css               # Global styles
│   │
│   ├── components/                   # Reusable React components
│   │   ├── ui/                       # Primitive UI components
│   │   ├── layout/                   # Layout components (header, footer, etc.)
│   │   ├── properties/               # Property-related components
│   │   ├── bookings/                 # Booking-related components
│   │   ├── dashboard/                # Dashboard-specific components
│   │   └── providers.tsx             # Application providers setup
│   │
│   ├── lib/                          # Utility functions & configuration
│   │   ├── auth.ts                   # NextAuth configuration
│   │   ├── prisma.ts                 # Prisma client singleton
│   │   ├── trpc.ts                   # tRPC client setup
│   │   ├── utils.ts                  # Utility functions
│   │   ├── constants.ts              # Application constants
│   │   ├── validations/              # Zod schemas
│   │   │   └── index.ts
│   │   └── engines/                  # Custom engines
│   │       └── workflow-engine.ts
│   │
│   ├── server/                       # Backend logic
│   │   ├── trpc.ts                   # tRPC initialization & procedures
│   │   └── routers/                  # tRPC routers
│   │       ├── _app.ts               # Root router
│   │       ├── property.ts
│   │       ├── booking.ts
│   │       └── review.ts
│   │
│   ├── store/                        # Zustand stores (state management)
│   │   ├── index.ts                  # All store definitions
│   │   └── use-search-store.ts       # Search store
│   │
│   ├── types/                        # TypeScript type definitions
│   │   └── index.ts                  # Central type exports
│   │
│   ├── middleware.ts                 # Next.js middleware
│   └── __tests__/                    # Test files
│       └── components/
│
├── public/                           # Static assets
├── prisma/                           # Database schema & migrations
│   ├── schema.prisma
│   └── migrations/
│
├── docs/                             # Project documentation
├── .env.example                      # Environment variables template
├── tailwind.config.ts                # Tailwind CSS configuration
├── tsconfig.json                     # TypeScript configuration
├── next.config.ts                    # Next.js configuration
├── .eslintrc.json                    # ESLint configuration
├── .prettierrc                       # Prettier configuration
├── package.json                      # Dependencies
└── README.md                         # Project README
```

---

## Core Modules

### 1. Type System (`src/types/index.ts`)

Central repository for all TypeScript types. Exports:

- **Prisma Types**: Generated types from database schema
- **API Response Wrappers**: `ApiResponse<T>`, `PaginatedResponse<T>`, `ApiError`
- **Domain Types**: `AuthUser`, `UserRole`, `BookingStatus`, `PaymentStatus`
- **Filter/Sort Types**: Input types for list endpoints
- **Enums**: Role and status enumerations

```typescript
// Usage
import type { ApiResponse, PaginatedResponse, AuthUser } from '@/types';
```

### 2. Utilities (`src/lib/utils.ts`)

Common utility functions organized by category:

- **Class Names**: `cn()` for Tailwind merging
- **Dates**: `formatDate()`, `formatDateTime()`, `daysBetween()`
- **Currency**: `formatCurrency()`, `formatNumber()`
- **Strings**: `slugify()`, `truncate()`, `capitalize()`, `camelToTitle()`
- **ID Generation**: `generateId()`
- **Async**: `sleep()`
- **Objects**: `deepMerge()`, `pick()`, `omit()`

### 3. Constants (`src/lib/constants.ts`)

Application-wide constants:

- **App Info**: `APP_NAME`, `APP_VERSION`, `APP_DESCRIPTION`
- **Pagination**: `DEFAULT_PAGE_SIZE`, `PAGE_SIZE_OPTIONS`
- **Status Maps**: BOOKING_STATUS, PAYMENT_STATUS with colors and labels
- **Role Hierarchy**: `ROLE_HIERARCHY`, `ROLE_LABELS`
- **Navigation**: `NAVIGATION_ITEMS`
- **Validation**: Min/max lengths for inputs

```typescript
// Usage
import { DEFAULT_PAGE_SIZE, BOOKING_STATUS_COLORS } from '@/lib/constants';
```

### 4. Validations (`src/lib/validations/index.ts`)

Zod schemas for all data inputs:

- **Pagination**: `paginationSchema` - page, limit, sort
- **Date Range**: `dateRangeSchema` with validation
- **Entities**: `userCreateSchema`, `propertyCreateSchema`, `bookingCreateSchema`, etc.
- **Filters**: `propertyFilterSchema`, `bookingFilterSchema`, `reviewFilterSchema`

```typescript
// Usage
import { bookingCreateSchema, type BookingCreateInput } from '@/lib/validations';

const result = bookingCreateSchema.parse(data);
```

### 5. Database (`src/lib/prisma.ts`)

Prisma client singleton pattern for development/production safety:

```typescript
// Usage
import { prisma } from '@/lib/prisma';

const user = await prisma.user.findUnique({ where: { id: 'user-123' } });
```

### 6. tRPC Server (`src/server/trpc.ts`)

tRPC initialization with multiple procedure types:

- **publicProcedure**: No auth required
- **protectedProcedure**: User must be authenticated
- **adminProcedure**: User must have ADMIN role
- **ownerProcedure**: User must be PROPERTY_OWNER or ADMIN
- **staffProcedure**: User must be STAFF, PROPERTY_OWNER, or ADMIN

Includes:
- Logger middleware for development
- Error formatting with Zod error details
- Input validation

```typescript
// Usage
export const exampleRouter = router({
  list: protectedProcedure
    .input(paginationSchema)
    .query(({ ctx, input }) => {
      return ctx.prisma.property.findMany();
    }),

  create: adminProcedure
    .input(propertyCreateSchema)
    .mutation(({ ctx, input }) => {
      return ctx.prisma.property.create({ data: input });
    }),
});
```

---

## State Management

### Zustand Stores (`src/store/index.ts`)

Multiple specialized stores for different concerns:

#### 1. UI Store (`useUiStore`)
```typescript
- sidebarOpen: boolean
- theme: 'light' | 'dark'
- notifications: Notification[]
- toggleSidebar(), setTheme(), addNotification(), etc.
```

#### 2. Auth Store (`useAuthStore`)
```typescript
- user: AuthUser | null
- isAuthenticated: boolean
- permissions: string[]
- hasPermission(permission: string): boolean
```

#### 3. Search Store (`useSearchStore`)
```typescript
- searchQuery: string
- filters: Record<string, unknown>
- sortBy: string
- page: number
- limit: number
```

#### 4. Modal Store (`useModalStore`)
```typescript
- isOpen: boolean
- type: string | null
- data: Record<string, unknown> | null
```

#### 5. Form Store (`useFormStore`)
```typescript
- formData: Record<string, unknown>
- currentStep: number
- updateFormField(field, value)
- nextStep(), previousStep()
```

**Usage Pattern:**
```typescript
import { useAuthStore } from '@/store';

export function MyComponent() {
  const { user, isAuthenticated, logout } = useAuthStore();

  return (
    <div>
      {isAuthenticated && <p>Welcome, {user?.name}</p>}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

---

## API & tRPC

### Routers (`src/server/routers/`)

Each entity has a dedicated router:

- **property.ts**: Property CRUD and listing
- **booking.ts**: Booking CRUD and management
- **review.ts**: Review management
- **_app.ts**: Root router combining all sub-routers

### Client Usage

tRPC provides type-safe API access:

```typescript
import { trpc } from '@/lib/trpc';

export function PropertyList() {
  const { data, isLoading } = trpc.property.list.useQuery({
    page: 1,
    limit: 20,
  });

  return (
    <div>
      {data?.items.map((item) => (
        <PropertyCard key={item.id} property={item} />
      ))}
    </div>
  );
}
```

---

## Conventions

### File Naming
- **Components**: PascalCase (e.g., `PropertyCard.tsx`)
- **Utilities**: camelCase (e.g., `formatCurrency.ts`)
- **Types**: PascalCase (e.g., `types/index.ts`)
- **Stores**: camelCase (e.g., `useAuthStore.ts`)

### Imports
Use path aliases for clean imports:
```typescript
// Good
import { cn } from '@/lib/utils';
import type { Property } from '@/types';
import { useAuthStore } from '@/store';

// Avoid
import { cn } from '../../../../lib/utils';
import type { Property } from '../../../../types';
```

### Component Structure
```typescript
'use client'; // if client component

import { useSomeHook } from '@/hooks';
import { SomeComponent } from '@/components';
import type { SomeType } from '@/types';

interface ComponentProps {
  title: string;
  onAction?: () => void;
}

/**
 * Describe what this component does
 */
export function MyComponent({ title, onAction }: ComponentProps) {
  // Implementation
  return <div>{title}</div>;
}
```

### Error Handling
Use TRPCError for proper error responses:
```typescript
throw new TRPCError({
  code: 'NOT_FOUND',
  message: 'Property not found',
});
```

---

## Development Workflow

### Adding a New Entity

1. **Update Prisma Schema** (`prisma/schema.prisma`)
```prisma
model Property {
  id        String   @id @default(cuid())
  name      String
  // ...
}
```

2. **Create Validation Schema** (`src/lib/validations/index.ts`)
```typescript
export const propertyCreateSchema = z.object({
  name: z.string().min(2),
  // ...
});
```

3. **Create Types** (`src/types/index.ts`)
```typescript
export type PropertyFilter = {
  page: number;
  // ...
};
```

4. **Create tRPC Router** (`src/server/routers/property.ts`)
```typescript
export const propertyRouter = router({
  list: protectedProcedure
    .input(propertyFilterSchema)
    .query(async ({ ctx, input }) => {
      // Implementation
    }),
});
```

5. **Add to Root Router** (`src/server/routers/_app.ts`)
```typescript
export const appRouter = router({
  property: propertyRouter,
  // ...
});
```

6. **Create Components** (`src/components/properties/`)
7. **Create Pages** (`src/app/(dashboard)/properties/`)

---

## Configuration Files

### `tailwind.config.ts`
- Enterprise blue/gray color palette
- Custom spacing and typography
- Animation definitions
- Z-index hierarchy

### `tsconfig.json`
- Strict mode enabled
- Path aliases (@/* → src/*)
- ES2022 target
- All strict checks enabled

### `next.config.ts`
- Image optimization
- Security headers
- Redirects and rewrites
- SWC minification

### `.env.example`
- All required environment variables
- Comments explaining each variable
- Defaults and examples

---

## Best Practices

1. **Type Safety**: Always use types from `@/types`
2. **Error Handling**: Use TRPCError with proper error codes
3. **Input Validation**: Always validate with Zod schemas
4. **State Management**: Use appropriate store for each concern
5. **Code Style**: Follow ESLint and Prettier configurations
6. **Testing**: Write tests alongside components
7. **Documentation**: Comment complex logic and public APIs
8. **Performance**: Memoize components, optimize queries

---

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [tRPC Documentation](https://trpc.io)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Zod Documentation](https://zod.dev)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
