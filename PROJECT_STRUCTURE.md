# AMS Project Structure Guide

A visual guide to the refined enterprise folder structure.

## Directory Tree

```
accommodation-project/
│
├── 📁 src/
│   ├── 📁 app/                                     # Next.js App Router
│   │   ├── 📁 (auth)/                              # Auth routes (public)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   ├── 📁 (dashboard)/                         # Dashboard routes (protected)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── properties/
│   │   │   ├── bookings/
│   │   │   ├── reviews/
│   │   │   └── ...
│   │   ├── 📁 api/
│   │   │   ├── 📁 auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts
│   │   │   └── 📁 trpc/
│   │   │       └── [trpc]/
│   │   │           └── route.ts
│   │   ├── layout.tsx                              # Root layout ⭐
│   │   ├── page.tsx                                # Home page
│   │   └── globals.css                             # Global styles
│   │
│   ├── 📁 components/                              # Reusable React components
│   │   ├── 📁 ui/                                  # Primitive UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   └── badge.tsx
│   │   ├── 📁 layout/                              # Layout components
│   │   │   ├── header.tsx
│   │   │   └── footer.tsx
│   │   ├── 📁 properties/                          # Property domain
│   │   │   ├── property-card.tsx
│   │   │   ├── property-grid.tsx
│   │   │   └── property-search.tsx
│   │   ├── 📁 bookings/                            # Booking domain
│   │   │   └── booking-form.tsx
│   │   ├── 📁 dashboard/                           # Dashboard components
│   │   │   └── stats-card.tsx
│   │   └── providers.tsx                           # App providers ⭐
│   │
│   ├── 📁 lib/                                     # Utilities & configuration
│   │   ├── auth.ts                                 # NextAuth config
│   │   ├── prisma.ts                               # Prisma client ⭐
│   │   ├── trpc.ts                                 # tRPC client ⭐
│   │   ├── utils.ts                                # Utility functions ⭐
│   │   ├── constants.ts                            # App constants ⭐
│   │   ├── 📁 validations/
│   │   │   └── index.ts                            # Zod schemas ⭐
│   │   ├── 📁 engines/                             # Custom business logic
│   │   │   ├── workflow-engine.ts
│   │   │   └── eligibility-engine.ts
│   │   └── 📁 hooks/                               # Custom React hooks
│   │
│   ├── 📁 server/                                  # Backend/API logic
│   │   ├── trpc.ts                                 # tRPC setup ⭐
│   │   └── 📁 routers/                             # tRPC routers
│   │       ├── _app.ts                             # Root router
│   │       ├── property.ts                         # Property endpoints
│   │       ├── booking.ts                          # Booking endpoints
│   │       └── review.ts                           # Review endpoints
│   │
│   ├── 📁 store/                                   # State management (Zustand)
│   │   ├── index.ts                                # All stores ⭐
│   │   └── use-search-store.ts                     # Search store
│   │
│   ├── 📁 types/                                   # TypeScript definitions
│   │   └── index.ts                                # Central type exports ⭐
│   │
│   ├── middleware.ts                               # Next.js middleware
│   └── 📁 __tests__/                               # Test files
│       └── components/
│           └── property-card.test.tsx
│
├── 📁 prisma/                                      # Database schema
│   ├── schema.prisma                               # Prisma schema
│   └── 📁 migrations/                              # Database migrations
│
├── 📁 public/                                      # Static assets
│   └── images/
│       └── logo.svg
│
├── 📁 docs/                                        # Project documentation
│   └── ...
│
├── 📄 Configuration Files
│   ├── tailwind.config.ts                          # Tailwind CSS ⭐
│   ├── tsconfig.json                               # TypeScript ⭐
│   ├── next.config.ts                              # Next.js ⭐
│   ├── .eslintrc.json                              # ESLint ⭐
│   ├── .prettierrc                                 # Prettier ⭐
│   ├── .env.example                                # Environment template ⭐
│   ├── .gitignore
│   └── docker-compose.yml
│
├── 📄 Documentation Files
│   ├── ARCHITECTURE.md                             # Architecture guide
│   ├── SETUP_GUIDE.md                              # Setup instructions
│   ├── VERIFICATION_CHECKLIST.md                   # Pre-dev checklist
│   ├── CHANGES_SUMMARY.md                          # What changed
│   ├── PROJECT_STRUCTURE.md                        # This file
│   ├── README.md                                   # Project overview
│   └── WORK_LOG.md                                 # Development log
│
└── 📄 Package Files
    ├── package.json                                # Dependencies
    ├── package-lock.json                           # Lock file
    ├── .dockerignore
    └── Dockerfile
```

⭐ = Key files created/enhanced in scaffold refinement

---

## File Organization Logic

### By Purpose

#### 🔐 Security & Authentication
```
src/lib/auth.ts                    # NextAuth configuration
src/server/routers/_app.ts         # Protected procedures
src/app/api/auth/[...nextauth]/    # Auth API routes
src/app/(auth)/login/              # Login page
src/app/(auth)/register/           # Register page
```

#### 📝 Data Validation
```
src/lib/validations/index.ts       # All Zod schemas
src/server/trpc.ts                 # Input validation middleware
src/types/index.ts                 # Type definitions
```

#### 🗄️ Database
```
src/lib/prisma.ts                  # Prisma client singleton
prisma/schema.prisma               # Database schema
prisma/migrations/                 # Database changes
```

#### 🌐 API Layer
```
src/lib/trpc.ts                    # tRPC client
src/server/trpc.ts                 # tRPC server procedures
src/server/routers/                # API endpoint implementations
src/app/api/trpc/                  # tRPC HTTP handler
```

#### 🎨 UI & Components
```
src/components/ui/                 # Primitive components
src/components/properties/         # Feature domain components
src/components/providers.tsx       # App-level providers
src/app/                           # Pages and layouts
tailwind.config.ts                 # Styling configuration
```

#### 📊 State Management
```
src/store/index.ts                 # Zustand stores
src/store/use-search-store.ts      # Search-specific store
```

#### 🛠️ Utilities & Constants
```
src/lib/utils.ts                   # Helper functions
src/lib/constants.ts               # App-wide constants
src/lib/engines/                   # Custom business logic
```

### By Layer

#### Frontend Layer
```
src/components/        # React components
src/app/              # Pages and routing
src/store/            # Client state
tailwind.config.ts    # Styling
```

#### API Layer
```
src/server/trpc.ts           # Procedure definitions
src/server/routers/          # Endpoint implementations
src/app/api/trpc/            # HTTP handling
```

#### Backend Layer
```
src/lib/prisma.ts           # Database access
prisma/                     # Schema and migrations
src/lib/engines/            # Business logic
```

#### Type & Validation Layer
```
src/types/index.ts          # Type definitions
src/lib/validations/index.ts # Input validation
```

---

## Key File Responsibilities

### `src/types/index.ts`
- **Purpose**: Central type repository
- **Contains**: All TypeScript types, interfaces, enums
- **Exports**: Prisma types, domain types, API types
- **Size**: 130 lines
- **Updates**: When adding new entities or API responses

### `src/lib/utils.ts`
- **Purpose**: Utility functions library
- **Contains**: Formatting, string, date, number, object utilities
- **Exports**: Pure functions for common operations
- **Size**: 180 lines
- **Updates**: When adding new utility functions

### `src/lib/constants.ts`
- **Purpose**: App-wide configuration
- **Contains**: Status mappings, roles, pagination, navigation
- **Exports**: Immutable constants used across app
- **Size**: 110 lines
- **Updates**: When adding new options or configurations

### `src/lib/validations/index.ts`
- **Purpose**: Input validation schemas
- **Contains**: Zod schemas for all entity operations
- **Exports**: Validation functions and input types
- **Size**: 250 lines
- **Updates**: When adding new entity operations

### `src/lib/prisma.ts`
- **Purpose**: Database client
- **Contains**: Prisma client singleton pattern
- **Exports**: Shared prisma instance
- **Size**: 14 lines
- **Updates**: When changing logging or configuration

### `src/lib/trpc.ts`
- **Purpose**: tRPC client setup
- **Contains**: HTTP link and client initialization
- **Exports**: tRPC instance and client creator
- **Size**: 40 lines
- **Updates**: When changing API endpoint or client config

### `src/server/trpc.ts`
- **Purpose**: tRPC server procedures
- **Contains**: Procedure definitions and middleware
- **Exports**: Multiple procedure types with auth checks
- **Size**: 130 lines
- **Updates**: When changing auth rules or adding middleware

### `src/server/routers/_app.ts`
- **Purpose**: Root API router
- **Contains**: Router compositions
- **Exports**: AppRouter type for client
- **Size**: Variable
- **Updates**: When adding new routers

### `src/store/index.ts`
- **Purpose**: State management
- **Contains**: Zustand store definitions
- **Exports**: Store hooks
- **Size**: 250 lines
- **Updates**: When adding new state management needs

### `src/components/providers.tsx`
- **Purpose**: App-level providers
- **Contains**: Provider component tree
- **Exports**: Providers component
- **Size**: 50 lines
- **Updates**: When adding new global provider

---

## Dependencies Between Files

```
┌─────────────────────────────────────────────────────────┐
│ App Router (src/app)                                    │
│  └── Uses: Components, Stores, tRPC, NextAuth         │
├─────────────────────────────────────────────────────────┤
│ Components (src/components)                             │
│  └── Uses: Stores, Types, Utils, tRPC                 │
├─────────────────────────────────────────────────────────┤
│ Providers (src/components/providers.tsx)                │
│  └── Uses: tRPC Client, NextAuth, React Query         │
├─────────────────────────────────────────────────────────┤
│ tRPC Client (src/lib/trpc.ts)                          │
│  └── Uses: Server routers                             │
├─────────────────────────────────────────────────────────┤
│ tRPC Server (src/server)                               │
│  ├── Uses: Types, Validations, Prisma, Auth          │
│  └── Exports: Procedures, Routers                     │
├─────────────────────────────────────────────────────────┤
│ Stores (src/store)                                      │
│  └── Uses: Types, Constants                           │
├─────────────────────────────────────────────────────────┤
│ Types (src/types/index.ts)                             │
│  └── Used by: Everything                              │
├─────────────────────────────────────────────────────────┤
│ Utils & Constants (src/lib)                            │
│  └── Used by: Components, Server, Stores              │
├─────────────────────────────────────────────────────────┤
│ Database (src/lib/prisma.ts, prisma/)                  │
│  └── Used by: Server routers                          │
├─────────────────────────────────────────────────────────┤
│ Config Files                                            │
│  ├── tsconfig.json → TypeScript compilation            │
│  ├── tailwind.config.ts → Styling system              │
│  ├── next.config.ts → Next.js behavior                │
│  └── .eslintrc.json → Code quality                    │
└─────────────────────────────────────────────────────────┘
```

---

## File Size Reference

| File | Size | Lines | Type |
|------|------|-------|------|
| src/types/index.ts | 2.9K | 130 | Types |
| src/lib/utils.ts | 5.8K | 180 | Utilities |
| src/lib/constants.ts | 4.8K | 110 | Constants |
| src/lib/validations/index.ts | 8.0K | 250 | Validation |
| src/lib/prisma.ts | 388B | 14 | Database |
| src/lib/trpc.ts | 1.0K | 40 | API Client |
| src/server/trpc.ts | 3.9K | 130 | API Server |
| src/store/index.ts | 6.2K | 250 | State |
| tailwind.config.ts | 7.3K | 200 | Config |
| tsconfig.json | 2.4K | 70 | Config |
| next.config.ts | 3.2K | 70 | Config |
| .eslintrc.json | 1.9K | 50 | Config |
| ARCHITECTURE.md | 13K | 400 | Docs |
| SETUP_GUIDE.md | 8.1K | 300 | Docs |

---

## Adding New Features

Use this guide to place new files:

1. **New Entity** → `prisma/schema.prisma` + add router to `src/server/routers/`
2. **New Component** → `src/components/[domain]/[component].tsx`
3. **New Page** → `src/app/(dashboard)/[feature]/page.tsx`
4. **New Store** → Add to `src/store/index.ts`
5. **New Utility** → Add to `src/lib/utils.ts`
6. **New Validation** → Add to `src/lib/validations/index.ts`
7. **New Type** → Add to `src/types/index.ts`
8. **New Hook** → `src/lib/hooks/use[Hook].ts`

---

## Navigation Tips

- **Looking for types?** → `src/types/index.ts`
- **Need a utility?** → `src/lib/utils.ts`
- **Want a constant?** → `src/lib/constants.ts`
- **Creating API?** → `src/server/routers/[entity].ts`
- **Need state?** → `src/store/index.ts`
- **Making component?** → `src/components/[domain]/`
- **Validation needed?** → `src/lib/validations/index.ts`
- **Configuration?** → Root directory config files

---

## Maintenance Notes

- Keep `src/types/index.ts` as single source of truth for types
- Update `src/lib/constants.ts` when adding new status/role options
- Follow patterns in existing routers when adding new endpoints
- Maintain alphabetical order in exports/imports where possible
- Keep store definitions in `src/store/index.ts` organized by concern

---

**This structure enables**:
- Type-safe development end-to-end
- Clear separation of concerns
- Easy navigation and file discovery
- Scalable architecture
- Team collaboration
- Reduced bugs and errors
