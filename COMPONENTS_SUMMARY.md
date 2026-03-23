# AMS UI Component Library - Summary

## Overview
A comprehensive shared UI component library for the AMS (Accommodation Management System) project. Built with Next.js 15, React 19, TypeScript, and Tailwind CSS.

## Components Created

### Core UI Components (15)

#### Form & Input Components
1. **button.tsx** - Button with variants and sizes
   - Variants: primary, secondary, outline, ghost, danger
   - Sizes: sm, md, lg
   - forwardRef, full accessibility

2. **input.tsx** - Text input component
   - Standard HTML attributes
   - Focus ring styling
   - Error state ready

3. **textarea.tsx** - Multi-line text input
   - Auto-resize support
   - Character count display
   - Max length validation
   - Label and error state

4. **select.tsx** - Custom select/dropdown
   - Searchable options
   - Keyboard navigation
   - Disabled state
   - Error display
   - Label support

#### Data Display Components
5. **data-table.tsx** - Generic typed DataTable<T>
   - Column definitions with accessors
   - Client-side sorting (click headers)
   - Row selection with checkboxes
   - Striped and hover states
   - Loading skeleton state
   - Empty state message
   - Responsive with horizontal scroll

6. **pagination.tsx** - Pagination with controls
   - Previous/Next navigation
   - Page numbers with ellipsis
   - Page size selector
   - "Showing X of Y" display
   - Customizable page options
   - Full keyboard support

#### Feedback & Status Components
7. **badge.tsx** - Status badges
   - Variants: primary, secondary, success, warning, danger
   - Rounded pill shape
   - Small, medium sizing

8. **status-badge.tsx** - Pre-configured system status badges
   - Booking statuses: PENDING, CONFIRMED, CANCELLED, COMPLETED, NO_SHOW
   - Property statuses: AVAILABLE, UNAVAILABLE, MAINTENANCE, BOOKED
   - Approval statuses: PENDING, APPROVED, REJECTED, IN_REVIEW
   - Dot indicator with color coding

9. **toast.tsx** - Toast notification system
   - Imperatives API with useToast() hook
   - Variants: success, error, warning, info
   - Auto-dismiss with configurable duration
   - Action buttons support
   - Stacked toast container
   - Portal-based rendering

10. **progress.tsx** - Progress bars
    - Determinate and indeterminate modes
    - Color variants: default, success, warning, error
    - Size variants: sm, md, lg
    - Optional labels
    - Smooth animations

11. **skeleton.tsx** - Loading skeletons
    - Variants: rectangular, circular, text
    - Pulse animation
    - Configurable dimensions
    - Multiple skeleton generator

#### Navigation & Container Components
12. **modal.tsx** - Modal/Dialog component
    - Controlled isOpen state
    - Title, description, body, footer slots
    - Sizes: sm, md, lg, xl, full
    - Fade + scale animations
    - Click-outside and Escape key close
    - Focus management

13. **tabs.tsx** - Tab navigation
    - Tab list with panel content
    - Variants: underline, pills
    - Icon support in labels
    - Controlled and uncontrolled modes
    - Keyboard navigation

14. **card.tsx** - Container with sections
    - Card, CardHeader, CardBody, CardFooter
    - Border and shadow styling
    - Padding and section separators

15. **dropdown-menu.tsx** - Context menu
    - Trigger-based dropdown
    - Menu items with icons
    - Separator support
    - Variants (default, danger)
    - Keyboard navigation
    - Click-outside close

#### User & Content Components
16. **avatar.tsx** - User avatars
    - Image with fallback to initials
    - Sizes: xs, sm, md, lg, xl
    - Status indicator dot: online, offline, busy
    - Circular shape with border

17. **date-picker.tsx** - Calendar date picker
    - Month navigation
    - Date selection
    - Range selection mode
    - Min/max date constraints
    - Today highlight
    - Styled calendar UI

18. **stats-card.tsx** - Statistics card
    - Icon, label, value display
    - Trend indicator (up/down with %)
    - Compact and expanded modes
    - Clickable variant

19. **empty-state.tsx** - Empty state placeholder
    - Icon, title, description
    - Optional action button
    - Used in list/table pages

---

### Layout Components (5)

#### Navigation & Headers
1. **sidebar.tsx** - Dashboard sidebar navigation
   - Logo area with branding
   - Navigation sections with items
   - Icon and badge support
   - Active item highlighting
   - Collapsible to icon-only mode
   - Mobile slide-out drawer
   - User avatar + role at bottom
   - Responsive (mobile/desktop)

2. **header.tsx** - Dual headers
   - **Marketing Header** (default export)
     - Navigation links
     - Auth buttons
     - Mobile menu toggle
   - **DashboardHeader** (export)
     - Page title/breadcrumbs
     - Search bar
     - Notification bell with count
     - User dropdown menu
     - Sticky positioning

3. **page-header.tsx** - Page-level header
   - Dynamic title and description
   - Breadcrumb trail
   - Back button
   - Action buttons (single or multiple)
   - Responsive layout

4. **footer.tsx** - Existing footer (preserved)

---

## Export Files

### `/src/components/ui/index.ts`
Centralized exports for all UI components. Import like:
```tsx
import { Button, Modal, DataTable } from '@/components/ui';
```

### `/src/components/layout/index.ts`
Centralized exports for layout components. Import like:
```tsx
import { Sidebar, DashboardHeader, PageHeader } from '@/components/layout';
```

---

## Key Features

### Accessibility ✓
- ARIA labels and roles
- Keyboard navigation (Tab, Enter, Escape)
- Focus management
- Screen reader compatibility
- Semantic HTML

### TypeScript ✓
- Full type safety
- Generic components (DataTable<T>)
- Exported interfaces for all props
- IntelliSense support

### Tailwind CSS ✓
- No external CSS files
- Consistent spacing and colors
- Responsive breakpoints
- Dark mode ready patterns

### React 19 ✓
- Functional components
- React.forwardRef implementation
- useRef, useState, useEffect hooks
- Portal-based components

### Next.js 15 ✓
- 'use client' directives where needed
- Image optimization ready
- Link integration
- Dynamic routing support

---

## Component Patterns

### Every Component Includes:
1. **TypeScript Interface** - Exported for prop types
2. **ForwardRef** - Direct DOM access with `ref`
3. **DisplayName** - For debugging in DevTools
4. **Tailwind Classes** - No external styling
5. **Accessibility** - ARIA attributes, keyboard support
6. **Responsive** - Mobile-first Tailwind approach

### Standard Props Pattern:
```tsx
export interface ComponentProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  // Custom props
  customProp?: string;
}

const Component = React.forwardRef<HTMLElement, ComponentProps>(
  ({ variant, size, customProp, ...props }, ref) => {
    return <element ref={ref} {...props} />;
  }
);

Component.displayName = 'Component';
export default Component;
```

---

## Design System

### Colors
- **Primary:** Blue (#2563eb, blue-600)
- **Secondary:** Gray (#4b5563, gray-600)
- **Success:** Green (#16a34a, green-600)
- **Warning:** Yellow (#ca8a04, yellow-600)
- **Danger:** Red (#dc2626, red-600)

### Spacing Scale
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px

### Border Radius
- Default: 8px (rounded-lg)
- Large: 12px (rounded-xl)
- Full: 9999px (rounded-full)

### Typography
- Display: 32px bold (text-3xl font-bold)
- Heading: 24px bold (text-2xl font-bold)
- Title: 20px semi-bold (text-xl font-semibold)
- Body: 16px regular (text-base)
- Small: 14px regular (text-sm)
- Tiny: 12px regular (text-xs)

### Focus States
- Ring: 2px solid blue-500
- Ring offset: 2px white
- Applied to all interactive elements

---

## File Structure

```
/src/components/
├── ui/
│   ├── index.ts (exports all)
│   ├── button.tsx
│   ├── input.tsx
│   ├── textarea.tsx
│   ├── select.tsx
│   ├── card.tsx
│   ├── badge.tsx
│   ├── status-badge.tsx
│   ├── data-table.tsx
│   ├── pagination.tsx
│   ├── modal.tsx
│   ├── tabs.tsx
│   ├── avatar.tsx
│   ├── date-picker.tsx
│   ├── dropdown-menu.tsx
│   ├── progress.tsx
│   ├── skeleton.tsx
│   ├── toast.tsx
│   ├── stats-card.tsx
│   └── empty-state.tsx
│
└── layout/
    ├── index.ts (exports all)
    ├── header.tsx
    ├── page-header.tsx
    ├── sidebar.tsx
    └── footer.tsx
```

---

## Usage Examples

### Basic Form
```tsx
import { Button, Input, Select, Card, CardBody } from '@/components/ui';

export default function MyForm() {
  const [email, setEmail] = useState('');

  return (
    <Card>
      <CardBody>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email"
        />
        <Select
          options={[{ label: 'Admin', value: 'admin' }]}
          placeholder="Select role"
        />
        <Button>Submit</Button>
      </CardBody>
    </Card>
  );
}
```

### Data Listing Page
```tsx
import { DataTable, Pagination, EmptyState } from '@/components/ui';
import { PageHeader } from '@/components/layout';

export default function UsersPage() {
  const [page, setPage] = useState(1);

  return (
    <>
      <PageHeader
        title="Users"
        actions={[{ label: 'Add User', onClick: () => {} }]}
      />
      <DataTable
        columns={[
          { id: 'name', header: 'Name', accessor: 'name' },
        ]}
        data={users}
      />
      <Pagination
        currentPage={page}
        totalPages={10}
        onPageChange={setPage}
      />
    </>
  );
}
```

### Notification
```tsx
import { useToast } from '@/components/ui';

export default function MyComponent() {
  const { showToast } = useToast();

  const handleSuccess = () => {
    showToast('Changes saved!', { variant: 'success' });
  };

  return <button onClick={handleSuccess}>Save</button>;
}
```

---

## Documentation
See `COMPONENT_LIBRARY.md` for comprehensive component API documentation with examples.

---

## Testing Checklist

- [ ] All components render without errors
- [ ] TypeScript compilation passes
- [ ] Components are forwardRef enabled
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] Mobile responsiveness verified
- [ ] Toast provider wraps app
- [ ] Import paths work correctly
- [ ] Dark mode compatible (if needed)

---

## Future Enhancements

- [ ] Storybook integration
- [ ] Unit tests for all components
- [ ] Dark mode CSS variables
- [ ] Animation library integration
- [ ] Form validation helpers
- [ ] Component composition patterns
- [ ] Figma design tokens export
