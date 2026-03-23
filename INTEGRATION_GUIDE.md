# Component Library Integration Guide

## Quick Start

### 1. Setup Toast Provider (Required for Notifications)

Add this to your root layout (`app/layout.tsx`):

```tsx
import { ToastProvider } from '@/components/ui';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
```

### 2. Basic Usage Examples

#### Button
```tsx
import { Button } from '@/components/ui';

export default function MyComponent() {
  return (
    <>
      <Button variant="primary" onClick={() => console.log('clicked')}>
        Primary Button
      </Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="danger" size="lg">Delete</Button>
    </>
  );
}
```

#### Form with Input & Select
```tsx
import { Input, Select, Textarea, Button } from '@/components/ui';
import { useState } from 'react';

export default function FormExample() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');

  return (
    <div className="space-y-4">
      <Input
        type="email"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        label="Email"
      />

      <Select
        label="Role"
        options={[
          { label: 'Admin', value: 'admin' },
          { label: 'User', value: 'user' },
        ]}
        value={role}
        onChange={(value) => setRole(value)}
        placeholder="Select a role"
      />

      <Textarea
        placeholder="Message..."
        label="Message"
        autoResize
        showCharCount
        maxLength={500}
      />

      <Button variant="primary">Submit</Button>
    </div>
  );
}
```

#### Modal Dialog
```tsx
import { Modal, Button } from '@/components/ui';
import { useState } from 'react';

export default function ModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Modal</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Confirm Action"
        description="Are you sure you want to continue?"
        size="md"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsOpen(false)}>
              Confirm
            </Button>
          </div>
        }
      >
        <p>This action cannot be undone.</p>
      </Modal>
    </>
  );
}
```

#### Data Table
```tsx
import { DataTable } from '@/components/ui';
import { useState } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  status: string;
}

export default function TableExample() {
  const [users] = useState<User[]>([
    { id: 1, name: 'John Doe', email: 'john@example.com', status: 'active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'inactive' },
  ]);

  return (
    <DataTable<User>
      columns={[
        { id: 'name', header: 'Name', accessor: 'name', sortable: true },
        { id: 'email', header: 'Email', accessor: 'email', sortable: true },
        { id: 'status', header: 'Status', accessor: 'status' },
      ]}
      data={users}
      selectable
      striped
      emptyMessage="No users found"
    />
  );
}
```

#### Toast Notifications
```tsx
import { Button, useToast } from '@/components/ui';

export default function ToastExample() {
  const { showToast } = useToast();

  const handleSuccess = () => {
    showToast('Changes saved successfully!', {
      variant: 'success',
      duration: 3000,
    });
  };

  const handleError = () => {
    showToast('Something went wrong', {
      variant: 'error',
      action: {
        label: 'Retry',
        onClick: () => console.log('Retrying...'),
      },
    });
  };

  return (
    <div className="space-y-2">
      <Button onClick={handleSuccess} variant="primary">
        Show Success
      </Button>
      <Button onClick={handleError} variant="danger">
        Show Error
      </Button>
    </div>
  );
}
```

#### Dashboard Layout
```tsx
import { Sidebar, DashboardHeader, PageHeader } from '@/components/layout';
import { LayoutDashboard, Calendar, Home } from 'lucide-react';
import { useState } from 'react';

export default function Dashboard() {
  const [currentPath, setCurrentPath] = useState('/dashboard');

  return (
    <div className="flex min-h-screen">
      <Sidebar
        sections={[
          {
            title: 'Main',
            items: [
              {
                id: 'dashboard',
                label: 'Dashboard',
                icon: <LayoutDashboard className="h-5 w-5" />,
                href: '/dashboard',
              },
              {
                id: 'bookings',
                label: 'Bookings',
                icon: <Calendar className="h-5 w-5" />,
                href: '/bookings',
              },
              {
                id: 'properties',
                label: 'Properties',
                icon: <Home className="h-5 w-5" />,
                href: '/properties',
              },
            ],
          },
        ]}
        currentPath={currentPath}
        userInitials="JD"
        userRole="Admin"
        onNavClick={setCurrentPath}
      />

      <div className="flex-1">
        <DashboardHeader
          title="Dashboard"
          notificationCount={3}
          onSearch={(query) => console.log(query)}
          userInitials="JD"
        />

        <main className="p-6">
          <PageHeader
            title="Welcome to Dashboard"
            description="Manage your accommodation bookings"
            actions={[
              {
                label: 'New Booking',
                onClick: () => console.log('Create new'),
              },
            ]}
          />
          {/* Page content */}
        </main>
      </div>
    </div>
  );
}
```

### 3. Common Patterns

#### Loading States
```tsx
import { DataTable, Skeleton } from '@/components/ui';

// Data table loading
<DataTable data={[]} isLoading={true} />

// Custom skeleton
<div className="space-y-2">
  <Skeleton variant="text" count={3} />
</div>
```

#### Empty States
```tsx
import { EmptyState } from '@/components/ui';
import { InboxIcon } from 'lucide-react';

<EmptyState
  icon={<InboxIcon className="h-12 w-12" />}
  title="No bookings yet"
  description="Create your first booking to get started"
  action={{
    label: 'Create Booking',
    onClick: () => navigate('/bookings/new'),
  }}
/>
```

#### Pagination with API
```tsx
import { Pagination, DataTable } from '@/components/ui';
import { useState, useEffect } from 'react';

export default function PaginatedList() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Fetch data based on page
    fetchData(page).then((result) => {
      setData(result.items);
      setTotal(result.total);
    });
  }, [page]);

  return (
    <>
      <DataTable data={data} columns={columns} />
      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / 10)}
        totalItems={total}
        onPageChange={setPage}
      />
    </>
  );
}
```

#### Status Display
```tsx
import { StatusBadge } from '@/components/ui';

// Automatically mapped to correct colors and labels
<StatusBadge status="CONFIRMED" showDot />
<StatusBadge status="PENDING" />
<StatusBadge status="CANCELLED" />
```

### 4. Styling & Customization

#### Using className Prop
```tsx
import { Button, Card } from '@/components/ui';

<Button className="w-full">Full Width Button</Button>
<Card className="shadow-xl">Custom Card</Card>
```

#### Combining Components
```tsx
import { Card, CardHeader, CardBody, CardFooter, Button } from '@/components/ui';

<Card>
  <CardHeader>Title</CardHeader>
  <CardBody>
    <p>Content goes here</p>
  </CardBody>
  <CardFooter>
    <Button variant="outline">Cancel</Button>
    <Button variant="primary">Save</Button>
  </CardFooter>
</Card>
```

### 5. Accessibility Features

All components include:
- Keyboard navigation (Tab, Enter, Escape)
- ARIA labels and roles
- Focus indicators
- Screen reader support
- Semantic HTML

Example accessible form:
```tsx
import { Input, Button } from '@/components/ui';

<form onSubmit={handleSubmit}>
  <Input
    label="Email Address"
    type="email"
    required
    aria-required="true"
    aria-label="Enter your email address"
  />
  <Button type="submit" variant="primary">
    Submit
  </Button>
</form>
```

### 6. TypeScript Usage

All components are fully typed:

```tsx
import type { ButtonProps, DataTableProps, ColumnDef } from '@/components/ui';

// Type-safe props
const buttonProps: ButtonProps = {
  variant: 'primary',
  size: 'md',
  children: 'Click me',
};

// Generic DataTable
interface Product {
  id: number;
  name: string;
  price: number;
}

const columns: ColumnDef<Product>[] = [
  { id: 'name', header: 'Product Name', accessor: 'name' },
  { id: 'price', header: 'Price', accessor: 'price' },
];
```

### 7. Dark Mode Support

Components use Tailwind's built-in dark mode. To enable:

1. Update `tailwind.config.ts`:
```ts
export default {
  darkMode: 'class',
  // ...
}
```

2. Add dark variants to components as needed:
```tsx
className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
```

### 8. Performance Tips

- Use React.memo for frequently re-rendering components
- Use useCallback for event handlers
- Lazy load modals and heavy components
- Use DataTable with pagination for large datasets

```tsx
import { memo, useCallback } from 'react';

const MyComponent = memo(({ onAction }) => {
  const handleClick = useCallback(() => {
    onAction();
  }, [onAction]);

  return <button onClick={handleClick}>Click</button>;
});
```

### 9. Common Issues & Solutions

**Toast not showing?**
- Make sure ToastProvider wraps your app

**Modal not closing on escape?**
- closeOnClickOutside is true by default, but you can disable it

**DataTable not sorting?**
- Set `sortable: true` on column definition

**Select dropdown hidden?**
- Add `z-50` or higher z-index to parent container if needed

### 10. File Organization

When using these components in your app:

```
src/
├── app/
│   ├── layout.tsx (add ToastProvider here)
│   ├── page.tsx
│   └── dashboard/
│       ├── layout.tsx (use Sidebar + Header)
│       └── page.tsx
├── components/
│   ├── ui/ (shared components)
│   ├── layout/ (shared layouts)
│   └── features/ (feature-specific components)
└── lib/
    └── utils.ts
```

## Deployment Checklist

- [ ] ToastProvider wrapped around app
- [ ] All imports use `@/components/` path
- [ ] No TypeScript errors
- [ ] Responsive design tested on mobile
- [ ] Keyboard navigation verified
- [ ] Dark mode tested (if using)
- [ ] Accessibility audit passed
- [ ] Build completes without warnings

## Additional Resources

- Full API: `COMPONENT_LIBRARY.md`
- Components overview: `COMPONENTS_SUMMARY.md`
- Checklist: `COMPONENT_CHECKLIST.md`
- Lucide React icons: https://lucide.dev
- Tailwind CSS: https://tailwindcss.com
