# AMS Project Scaffold - Complete Reference

Welcome to the Accommodation Management System (AMS)! This document serves as your entry point to the refined project scaffold.

## Quick Navigation

### 🚀 Just Getting Started?
1. Start here: **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - 5 minute quick start
2. Then read: **[ARCHITECTURE.md](./ARCHITECTURE.md)** - 15 minute overview
3. Reference: **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - When navigating files

### 📋 Before Starting Development?
- Run: **[VERIFICATION_CHECKLIST.md](./VERIFICATION_CHECKLIST.md)** - Ensure everything is ready
- Review: **[CHANGES_SUMMARY.md](./CHANGES_SUMMARY.md)** - What was added/changed

### 🏗️ Understanding the Architecture?
- Read: **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Complete architecture guide
- Reference: **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - Visual structure

### 💻 Starting Your First Feature?
1. Review: **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Section "Adding a New Entity"
2. Check: `src/server/routers/property.ts` - Follow this pattern
3. Look at: `src/lib/validations/index.ts` - Create validation schema
4. Update: `src/types/index.ts` - Add types if needed

---

## Documentation Hub

### Core Documentation

| Document | Purpose | Length | For Whom |
|----------|---------|--------|----------|
| **SETUP_GUIDE.md** | Quick start & environment setup | 10 min | Everyone - START HERE |
| **ARCHITECTURE.md** | Complete system architecture | 20 min | Developers & architects |
| **PROJECT_STRUCTURE.md** | File organization & navigation | 15 min | Finding what you need |
| **VERIFICATION_CHECKLIST.md** | Pre-development validation | 10 min | Before starting dev |
| **CHANGES_SUMMARY.md** | What was refined/changed | 10 min | Understanding changes |

### Support Documents

| Document | Purpose |
|----------|---------|
| **SCAFFOLD_COMPLETION_REPORT.txt** | Completion summary & statistics |
| **README_SCAFFOLD.md** | This file - navigation guide |
| **ARCHITECTURE.md** | Best practices section |
| **PROJECT_STRUCTURE.md** | Maintenance notes |

---

## File Structure at a Glance

```
Core Infrastructure:
├── src/types/index.ts                  # Central type definitions
├── src/lib/utils.ts                    # Utility functions
├── src/lib/constants.ts                # App configuration
├── src/lib/validations/index.ts        # Input validation schemas
└── src/lib/prisma.ts                   # Database client

API Layer:
├── src/lib/trpc.ts                     # tRPC client
├── src/server/trpc.ts                  # tRPC server setup
└── src/server/routers/                 # API endpoints

State Management:
└── src/store/index.ts                  # Zustand stores

Components & Pages:
├── src/components/                     # React components
└── src/app/                            # Next.js pages

Configuration:
├── tailwind.config.ts                  # Styling
├── tsconfig.json                       # TypeScript
├── next.config.ts                      # Next.js
├── .eslintrc.json                      # Code quality
├── .prettierrc                         # Formatting
└── .env.example                        # Environment
```

---

## Getting Started Steps

### Step 1: Setup (5 minutes)
```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Update .env.local with your values
# - DATABASE_URL
# - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)
# - OAuth credentials (optional)
```

### Step 2: Database (5 minutes)
```bash
# Push schema to database
npm run db:push

# (Optional) View database
npm run db:studio
```

### Step 3: Verify (10 minutes)
- Read: **VERIFICATION_CHECKLIST.md**
- Run: All checks in the checklist
- Ensure: All checks pass before proceeding

### Step 4: Start Development
```bash
npm run dev
# Visit: http://localhost:3000
```

---

## Key Concepts

### Types & Validation
```typescript
// Import types from central location
import type { ApiResponse, Property } from '@/types';

// Use validation schemas
import { propertyCreateSchema } from '@/lib/validations';

// All validated with full type safety
const result = propertyCreateSchema.parse(data);
```

### API Endpoints (tRPC)
```typescript
// Define in routers with type safety
export const propertyRouter = router({
  list: protectedProcedure
    .input(propertyFilterSchema)
    .query(async ({ ctx, input }) => { ... }),
});

// Use in components
const { data } = trpc.property.list.useQuery({ page: 1 });
```

### State Management
```typescript
// Use stores for global state
import { useAuthStore, useUiStore } from '@/store';

const { user } = useAuthStore();
const { addNotification } = useUiStore();
```

---

## Common Questions

### Q: Where do I add a new entity?
**A:** 
1. `prisma/schema.prisma` - Add model
2. `src/types/index.ts` - Add types
3. `src/lib/validations/index.ts` - Add schemas
4. `src/server/routers/[entity].ts` - Add router
5. `src/server/routers/_app.ts` - Register router
6. `src/components/[entity]/` - Add components
7. `src/app/(dashboard)/[entity]/` - Add pages

### Q: How do I create a type-safe API call?
**A:** Follow the pattern in `src/server/routers/property.ts`

### Q: Where are the utility functions?
**A:** In `src/lib/utils.ts` - organized by category

### Q: How do I add a new constant?
**A:** In `src/lib/constants.ts` - organized by purpose

### Q: Where is state management?
**A:** In `src/store/index.ts` - 5 specialized stores

### Q: How do I validate input?
**A:** Use schemas from `src/lib/validations/index.ts`

### Q: Where are UI components?
**A:** In `src/components/` - organized by domain

---

## Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build          # Build for production
npm run start          # Start production server

# Code Quality
npm run lint           # Check code quality
npm run test           # Run tests

# Database
npm run db:push        # Push schema
npm run db:migrate     # Run migrations
npm run db:studio      # Open database UI
```

---

## Architecture Quick Reference

### Layer Structure
```
┌─────────────────────────────────────┐
│     Frontend (React/Next.js)        │ ← Components, Pages, Stores
├─────────────────────────────────────┤
│     API Layer (tRPC)                │ ← Type-safe endpoints
├─────────────────────────────────────┤
│     Business Logic                  │ ← Validation, Processing
├─────────────────────────────────────┤
│     Data Layer (Prisma/Database)    │ ← Database access
└─────────────────────────────────────┘
```

### Type Safety Flow
```
Input Data → Validation Schema → Type Definition → Runtime Safety
     ↓           ↓                    ↓                 ↓
   Unknown    Zod Schema         TypeScript       Guaranteed Type
```

---

## Import Patterns

Always use path aliases for clean imports:

```typescript
// ✅ Good
import { cn } from '@/lib/utils';
import type { Property } from '@/types';
import { useAuthStore } from '@/store';
import { prisma } from '@/lib/prisma';

// ❌ Avoid
import { cn } from '../../../../lib/utils';
import type { Property } from '../../../../types';
```

---

## Testing Checklist Before Development

Run through **VERIFICATION_CHECKLIST.md** to ensure:
- [ ] All files exist
- [ ] TypeScript compiles
- [ ] ESLint passes
- [ ] Dev server starts
- [ ] tRPC integration works
- [ ] State management works
- [ ] Database connected
- [ ] NextAuth configured

---

## Performance & Best Practices

1. **Type Safety**: Use types from `@/types`
2. **Validation**: Always validate input with Zod
3. **State**: Use appropriate store for each concern
4. **Queries**: Leverage React Query caching
5. **Components**: Memoize expensive components
6. **Styles**: Use Tailwind utilities
7. **Code Quality**: Follow ESLint rules

---

## Project Statistics

| Metric | Value |
|--------|-------|
| New Files Created | 8 |
| Files Enhanced | 11 |
| Total Lines Added | ~2,200 |
| Code/Config | ~1,100 lines |
| Documentation | ~1,100 lines |
| Total Project Size | 35KB code + 40KB docs |

---

## Next Milestones

1. **Week 1**: Environment setup, verify scaffold
2. **Week 2**: Implement core features (properties, bookings)
3. **Week 3**: Add user management and authentication
4. **Week 4**: Implement reviews and ratings
5. **Week 5+**: Advanced features and optimization

---

## Support & Troubleshooting

**For setup issues**: See SETUP_GUIDE.md
**For verification issues**: See VERIFICATION_CHECKLIST.md
**For architecture questions**: See ARCHITECTURE.md
**For file navigation**: See PROJECT_STRUCTURE.md
**For what changed**: See CHANGES_SUMMARY.md

---

## Key Files Quick Reference

### Must Read (Before Development)
- ✅ SETUP_GUIDE.md
- ✅ VERIFICATION_CHECKLIST.md

### Should Know (For Development)
- 📖 ARCHITECTURE.md
- 🗂️ PROJECT_STRUCTURE.md

### Reference (When Needed)
- 📚 CHANGES_SUMMARY.md
- 📊 SCAFFOLD_COMPLETION_REPORT.txt
- 🎯 ARCHITECTURE.md - Best Practices

---

## Status

✅ **Project scaffold is READY FOR DEVELOPMENT**

All infrastructure is in place. Team can now:
1. Review documentation
2. Run verification checklist
3. Begin feature implementation

---

## Questions?

1. **Architecture**: Read ARCHITECTURE.md
2. **Setup**: Follow SETUP_GUIDE.md
3. **Navigation**: Reference PROJECT_STRUCTURE.md
4. **Patterns**: Check `src/server/routers/` examples
5. **Verification**: Run VERIFICATION_CHECKLIST.md

---

**Last Updated**: March 23, 2026
**Version**: 1.0.0
**Status**: APPROVED FOR DEVELOPMENT
