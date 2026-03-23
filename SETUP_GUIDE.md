# AMS Project Setup Guide

This guide helps you understand the refined project scaffold and get started with development.

## What's Been Set Up

The project now has a complete enterprise-grade folder structure with proper separation of concerns:

### Core Infrastructure Files

1. **src/types/index.ts** ✅
   - Central type definitions
   - API response wrappers
   - Domain types and enums
   - Filter/sort input types

2. **src/lib/prisma.ts** ✅
   - Prisma client singleton
   - Safe for both dev and production

3. **src/lib/utils.ts** ✅
   - Class name utilities (cn)
   - Date formatting functions
   - Currency and number formatting
   - String utilities (slugify, truncate, etc.)
   - ID generation and object utilities

4. **src/lib/constants.ts** ✅
   - App constants (name, version)
   - Pagination defaults
   - Status mappings with colors and labels
   - User roles and permissions
   - Navigation configuration
   - Validation constraints

5. **src/lib/validations/index.ts** ✅
   - Zod schemas for all entities
   - Input validation schemas
   - Type-safe input definitions
   - Includes: users, properties, rooms, bookings, reviews, payments

6. **src/lib/trpc.ts** ✅
   - tRPC client initialization
   - HTTP batch link configuration
   - Base URL resolution for client/server

7. **src/server/trpc.ts** ✅
   - tRPC initialization with error formatting
   - Multiple procedure types:
     - publicProcedure
     - protectedProcedure
     - adminProcedure
     - ownerProcedure
     - staffProcedure
   - Logger middleware

8. **src/store/index.ts** ✅
   - Zustand stores:
     - useUiStore (sidebar, theme, notifications)
     - useAuthStore (user, permissions)
     - useSearchStore (filters, pagination)
     - useModalStore (modal state)
     - useFormStore (multi-step forms)

9. **src/components/providers.tsx** ✅
   - SessionProvider (NextAuth)
   - tRPC Provider
   - QueryClientProvider (React Query)
   - Optimized configuration

10. **Configuration Files** ✅
    - tailwind.config.ts (enterprise theme)
    - tsconfig.json (strict TypeScript)
    - next.config.ts (Next.js optimization)
    - .eslintrc.json (code quality)
    - .prettierrc (code formatting)
    - .env.example (environment variables)

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment
```bash
# Copy the example file
cp .env.example .env.local

# Update .env.local with your values:
# - DATABASE_URL: Your PostgreSQL connection string
# - NEXTAUTH_SECRET: Generate with: openssl rand -base64 32
# - OAuth provider credentials (optional)
```

### 3. Set Up Database
```bash
# Create and seed the database
npm run db:push

# Or use migrations
npm run db:migrate

# View database UI
npm run db:studio
```

### 4. Start Development
```bash
npm run dev
```

Visit `http://localhost:3000`

## Project Structure Overview

### Types & Constants
```
src/types/index.ts          # All type definitions
src/lib/constants.ts        # App-wide constants
src/lib/validations/        # Zod schemas
```

### Backend
```
src/server/trpc.ts          # tRPC setup
src/server/routers/         # API endpoints
src/lib/prisma.ts           # Database client
```

### Frontend
```
src/components/             # React components
src/app/                    # Next.js pages and routes
src/lib/utils.ts            # Helper functions
src/store/                  # Zustand stores
```

## Key Patterns

### Using Type-Safe API Calls

```typescript
// In a client component
import { trpc } from '@/lib/trpc';

export function PropertyList() {
  const { data, isLoading } = trpc.property.list.useQuery({
    page: 1,
    limit: 20,
  });

  return (
    <div>
      {data?.items.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}
```

### Creating Validated API Endpoints

```typescript
// In src/server/routers/property.ts
import { protectedProcedure, adminProcedure } from '@/server/trpc';
import { propertyCreateSchema } from '@/lib/validations';

export const propertyRouter = router({
  create: adminProcedure
    .input(propertyCreateSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.property.create({
        data: input,
      });
    }),
});
```

### Using State Management

```typescript
// In a client component
import { useAuthStore, useUiStore } from '@/store';

export function MyComponent() {
  const { user, logout } = useAuthStore();
  const { addNotification } = useUiStore();

  const handleClick = async () => {
    try {
      // Do something
      addNotification('Success!', 'success');
    } catch (error) {
      addNotification('Error occurred', 'error');
    }
  };

  return <button onClick={handleClick}>Click me</button>;
}
```

### Input Validation

```typescript
// In a server action or API route
import { propertyFilterSchema } from '@/lib/validations';

export async function getProperties(input: unknown) {
  const validated = propertyFilterSchema.parse(input);
  // Use validated data with full type safety
  return db.property.findMany({
    skip: (validated.page - 1) * validated.limit,
    take: validated.limit,
  });
}
```

## Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build          # Build for production
npm run start          # Start production server

# Code Quality
npm run lint           # Run ESLint
npm run test           # Run tests

# Database
npm run db:push        # Push schema changes
npm run db:migrate     # Run migrations
npm run db:studio      # Open Prisma Studio
```

## Architecture Decision Records

### Why This Structure?

1. **Centralized Types**: Single source of truth for all type definitions
2. **Separated Concerns**: Clear boundaries between client, server, and API
3. **Validation at Boundary**: All inputs validated before use
4. **Type Safety**: Full end-to-end type checking with tRPC
5. **Scalability**: Easy to add new routers and stores
6. **Developer Experience**: Clear patterns and conventions

### Enterprise Considerations

- **Authentication**: NextAuth with OAuth support (Azure, Google, GitHub)
- **Authorization**: Role-based access control (RBAC)
- **Database**: Prisma ORM with type generation
- **Styling**: Enterprise theme with Tailwind CSS
- **Code Quality**: ESLint and Prettier with strict rules
- **Performance**: React Query caching and Next.js optimization

## Common Tasks

### Add a New Entity

1. Update Prisma schema (`prisma/schema.prisma`)
2. Create Zod schema (`src/lib/validations/index.ts`)
3. Add types (`src/types/index.ts`)
4. Create router (`src/server/routers/[entity].ts`)
5. Add to root router (`src/server/routers/_app.ts`)
6. Create components (`src/components/[entity]/`)
7. Create pages (`src/app/(dashboard)/[entity]/`)

### Add a New API Endpoint

```typescript
// In src/server/routers/property.ts
export const propertyRouter = router({
  getById: protectedProcedure
    .input(z.object({ id: idSchema }))
    .query(async ({ ctx, input }) => {
      const property = await ctx.prisma.property.findUnique({
        where: { id: input.id },
      });

      if (!property) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Property not found',
        });
      }

      return property;
    }),
});
```

### Add a New Store

```typescript
// In src/store/index.ts
interface MyState {
  value: string;
  setValue: (value: string) => void;
}

export const useMyStore = create<MyState>((set) => ({
  value: '',
  setValue: (value) => set({ value }),
}));
```

## Next Steps

1. **Review** the ARCHITECTURE.md file for detailed structure
2. **Check** the existing routers in src/server/routers/
3. **Create** your first feature following the patterns
4. **Test** using npm run test
5. **Deploy** when ready

## Support

- See ARCHITECTURE.md for detailed documentation
- Review example routers in src/server/routers/
- Check component patterns in src/components/
- Refer to constants for app-wide values

## Additional Resources

- [Project ARCHITECTURE.md](./ARCHITECTURE.md)
- [Next.js Docs](https://nextjs.org/docs)
- [tRPC Docs](https://trpc.io)
- [Prisma Docs](https://www.prisma.io/docs)
- [Tailwind Docs](https://tailwindcss.com/docs)
