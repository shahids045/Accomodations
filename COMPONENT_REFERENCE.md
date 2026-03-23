# Component Reference Guide

## Quick Index

### Form Components
1. [Button](#button)
2. [Input](#input)
3. [Textarea](#textarea)
4. [Select](#select)
5. [DatePicker](#datepicker)

### Data Display
6. [DataTable](#datatable)
7. [Pagination](#pagination)
8. [Card](#card)
9. [StatsCard](#statscard)
10. [Avatar](#avatar)

### Feedback & Status
11. [Badge](#badge)
12. [StatusBadge](#statusbadge)
13. [Progress](#progress)
14. [Skeleton](#skeleton)
15. [Toast](#toast)

### Navigation & Layout
16. [Modal](#modal)
17. [Tabs](#tabs)
18. [DropdownMenu](#dropdownmenu)
19. [EmptyState](#emptystate)
20. [Sidebar](#sidebar)
21. [Header](#header)
22. [DashboardHeader](#dashboardheader)
23. [PageHeader](#pageheader)

---

## Form Components

### Button
**File:** `/src/components/ui/button.tsx`

**Variants:** primary, secondary, outline, ghost, danger
**Sizes:** sm, md, lg

```tsx
<Button variant="primary" size="md">Click</Button>
<Button variant="danger" disabled>Delete</Button>
```

**Props:**
- `variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'`
- `size?: 'sm' | 'md' | 'lg'`
- `disabled?: boolean`
- Standard HTMLButtonElement attributes

---

### Input
**File:** `/src/components/ui/input.tsx`

Plain text input with consistent styling.

```tsx
<Input type="text" placeholder="Enter text..." />
<Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
```

**Props:**
- Standard HTMLInputElement attributes

---

### Textarea
**File:** `/src/components/ui/textarea.tsx`

Multi-line text input with optional auto-resize and character count.

```tsx
<Textarea autoResize showCharCount maxLength={500} label="Message" />
```

**Props:**
- `autoResize?: boolean` - Auto-expand height
- `showCharCount?: boolean` - Display character count
- `error?: string` - Error message
- `label?: string` - Input label
- `maxLength?: number` - Maximum characters

---

### Select
**File:** `/src/components/ui/select.tsx`

Custom dropdown with search support.

```tsx
<Select
  options={[
    { label: 'Option 1', value: '1' },
    { label: 'Option 2', value: '2' },
  ]}
  value={selected}
  onChange={setSelected}
  searchable
  placeholder="Choose..."
/>
```

**Props:**
- `options: SelectOption[]`
- `value?: string | number`
- `onChange?: (value: string | number) => void`
- `placeholder?: string`
- `searchable?: boolean`
- `error?: string`
- `label?: string`

---

### DatePicker
**File:** `/src/components/ui/date-picker.tsx`

Calendar-based date selection with range mode.

```tsx
<DatePicker value={date} onChange={setDate} />
<DatePicker range onRangeChange={(start, end) => setRange({ start, end })} />
```

**Props:**
- `value?: Date | null`
- `onChange: (date: Date) => void`
- `minDate?: Date`
- `maxDate?: Date`
- `range?: boolean` - Enable range selection
- `onRangeChange?: (start: Date, end: Date) => void`
- `placeholder?: string`
- `label?: string`

---

## Data Display Components

### DataTable
**File:** `/src/components/ui/data-table.tsx`

Generic, fully-featured data table with sorting and selection.

```tsx
<DataTable<User>
  columns={[
    { id: 'name', header: 'Name', accessor: 'name', sortable: true },
  ]}
  data={users}
  selectable
  striped
/>
```

**Props:**
- `columns: ColumnDef<T>[]`
- `data: T[]`
- `isLoading?: boolean`
- `emptyMessage?: string`
- `selectable?: boolean`
- `onSelectionChange?: (rows: T[]) => void`
- `striped?: boolean`
- `onRowClick?: (row: T, index: number) => void`

**ColumnDef:**
- `id: string`
- `header: string`
- `accessor: keyof T | ((row: T) => any)`
- `cell?: (row: T, value: any) => ReactNode`
- `sortable?: boolean`
- `width?: string`

---

### Pagination
**File:** `/src/components/ui/pagination.tsx`

Page navigation with size selector.

```tsx
<Pagination
  currentPage={page}
  totalPages={10}
  pageSize={25}
  onPageChange={setPage}
  onPageSizeChange={setPageSize}
/>
```

**Props:**
- `currentPage: number`
- `totalPages: number`
- `pageSize?: number` (default: 10)
- `totalItems?: number`
- `onPageChange: (page: number) => void`
- `onPageSizeChange?: (size: number) => void`
- `pageSizeOptions?: number[]`
- `maxPagesToShow?: number` (default: 5)

---

### Card
**File:** `/src/components/ui/card.tsx`

Container with optional header/footer sections.

```tsx
<Card>
  <CardHeader>Title</CardHeader>
  <CardBody>Content</CardBody>
  <CardFooter>Footer</CardFooter>
</Card>
```

**Components:**
- `Card` - Main container
- `CardHeader` - Header with bottom border
- `CardBody` - Main content area
- `CardFooter` - Footer with top border and gray background

---

### StatsCard
**File:** `/src/components/ui/stats-card.tsx`

Dashboard statistics display with trend indicators.

```tsx
<StatsCard
  icon={<DollarIcon />}
  label="Revenue"
  value="$12,450"
  change={15}
  trend="up"
/>
```

**Props:**
- `icon: ReactNode`
- `label: string`
- `value: string | number`
- `change?: number` - Percentage change
- `changeLabel?: string`
- `trend?: 'up' | 'down'`
- `compact?: boolean`
- `onClick?: () => void`

---

### Avatar
**File:** `/src/components/ui/avatar.tsx`

User avatars with fallback initials and status indicator.

```tsx
<Avatar size="md" initials="JD" />
<Avatar size="lg" src="/avatar.jpg" status="online" showStatusDot />
```

**Props:**
- `size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'`
- `initials?: string`
- `status?: 'online' | 'offline' | 'busy'`
- `showStatusDot?: boolean`
- `src?: string`
- `alt?: string`
- Standard HTMLImageElement attributes

---

## Feedback & Status Components

### Badge
**File:** `/src/components/ui/badge.tsx`

Status badge with color variants.

```tsx
<Badge variant="primary">Primary</Badge>
<Badge variant="success">Success</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="danger">Danger</Badge>
```

**Props:**
- `variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'`

---

### StatusBadge
**File:** `/src/components/ui/status-badge.tsx`

Pre-configured system status badges.

```tsx
<StatusBadge status="CONFIRMED" showDot />
<StatusBadge status="PENDING" />
<StatusBadge status="CANCELLED" />
```

**Supported Statuses:**
- Booking: PENDING, CONFIRMED, CANCELLED, COMPLETED, NO_SHOW
- Property: AVAILABLE, UNAVAILABLE, MAINTENANCE, BOOKED
- Approval: PENDING, APPROVED, REJECTED, IN_REVIEW

**Props:**
- `status: Status`
- `showDot?: boolean` (default: true)

---

### Progress
**File:** `/src/components/ui/progress.tsx`

Progress bar with variants.

```tsx
<Progress value={65} max={100} />
<Progress value={80} variant="success" showLabel />
<Progress indeterminate />
```

**Props:**
- `value?: number`
- `max?: number` (default: 100)
- `variant?: 'default' | 'success' | 'warning' | 'error'`
- `size?: 'sm' | 'md' | 'lg'`
- `indeterminate?: boolean`
- `label?: string`
- `showLabel?: boolean`

---

### Skeleton
**File:** `/src/components/ui/skeleton.tsx`

Loading skeleton with pulse animation.

```tsx
<Skeleton />
<Skeleton variant="circular" width={40} height={40} />
<Skeleton variant="text" count={3} />
```

**Props:**
- `variant?: 'rectangular' | 'circular' | 'text'`
- `width?: string | number`
- `height?: string | number`
- `count?: number` - Number of skeletons

---

### Toast
**File:** `/src/components/ui/toast.tsx`

Toast notifications with imperative API.

```tsx
const { showToast } = useToast();

showToast('Success!', { variant: 'success' });
showToast('Error', {
  variant: 'error',
  action: { label: 'Retry', onClick: () => {} },
});
```

**Hook:**
- `useToast(): { showToast: (message: string, options?) => void }`

**Props:**
- `message: string`
- `variant?: 'success' | 'error' | 'warning' | 'info'`
- `duration?: number` (milliseconds, 0 = no auto-dismiss)
- `action?: { label: string; onClick: () => void }`

---

## Navigation & Layout Components

### Modal
**File:** `/src/components/ui/modal.tsx`

Dialog with animations and focus management.

```tsx
<Modal
  isOpen={isOpen}
  onClose={onClose}
  title="Confirm"
  description="Are you sure?"
  size="md"
  footer={<Button onClick={onClose}>Close</Button>}
>
  <p>Content</p>
</Modal>
```

**Props:**
- `isOpen: boolean`
- `onClose: () => void`
- `title?: string`
- `description?: string`
- `children?: ReactNode`
- `footer?: ReactNode`
- `size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'`
- `closeButton?: boolean` (default: true)
- `closeOnClickOutside?: boolean` (default: true)

---

### Tabs
**File:** `/src/components/ui/tabs.tsx`

Tab navigation with content panels.

```tsx
const [active, setActive] = useState('tab1');

<Tabs
  tabs={[
    { id: 'tab1', label: 'Tab 1', icon: <Icon /> },
    { id: 'tab2', label: 'Tab 2' },
  ]}
  activeTab={active}
  onTabChange={setActive}
  variant="underline"
>
  <TabPanel tabId="tab1">Content 1</TabPanel>
  <TabPanel tabId="tab2">Content 2</TabPanel>
</Tabs>
```

**Props:**
- `tabs: TabItem[]`
- `defaultTab?: string`
- `activeTab?: string`
- `onTabChange?: (tabId: string) => void`
- `variant?: 'underline' | 'pills'`

---

### DropdownMenu
**File:** `/src/components/ui/dropdown-menu.tsx`

Context menu with items.

```tsx
<DropdownMenu
  trigger={<Button>Actions</Button>}
  items={[
    { id: 'edit', label: 'Edit', icon: <EditIcon /> },
    { id: 'delete', label: 'Delete', variant: 'danger' },
  ]}
  onItemClick={(id) => console.log(id)}
/>
```

**Props:**
- `trigger: ReactNode`
- `items: MenuItemConfig[]`
- `onItemClick: (itemId: string) => void`
- `align?: 'left' | 'right'`

---

### EmptyState
**File:** `/src/components/ui/empty-state.tsx`

Empty list placeholder.

```tsx
<EmptyState
  icon={<InboxIcon />}
  title="No results"
  description="Create your first item"
  action={{
    label: 'Create',
    onClick: () => navigate('/create'),
  }}
/>
```

**Props:**
- `icon: ReactNode`
- `title: string`
- `description?: string`
- `action?: { label: string; onClick: () => void }`

---

## Layout Components

### Sidebar
**File:** `/src/components/layout/sidebar.tsx`

Responsive navigation sidebar.

```tsx
<Sidebar
  sections={[
    {
      title: 'Main',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <Icon /> },
      ],
    },
  ]}
  currentPath={path}
  userInitials="JD"
  userRole="Admin"
/>
```

**Props:**
- `sections: NavSection[]`
- `currentPath: string`
- `userInitials?: string`
- `userRole?: string`
- `userImage?: string`
- `onNavClick?: (href: string) => void`
- `collapsible?: boolean`

---

### Header
**File:** `/src/components/layout/header.tsx`

Marketing site header (default export).

---

### DashboardHeader
**File:** `/src/components/layout/header.tsx`

Dashboard header with search and notifications.

```tsx
<DashboardHeader
  title="Dashboard"
  notificationCount={3}
  onSearch={(query) => {}}
  userInitials="JD"
/>
```

**Props:**
- `title?: string`
- `breadcrumbs?: Array<{ label: string; href?: string }>`
- `onSearch?: (query: string) => void`
- `notificationCount?: number`
- `onNotificationClick?: () => void`
- `userInitials?: string`
- `userRole?: string`
- `onMenuItemClick?: (itemId: string) => void`
- `onSignOut?: () => void`

---

### PageHeader
**File:** `/src/components/layout/page-header.tsx`

Page-level header with title and actions.

```tsx
<PageHeader
  title="Bookings"
  description="Manage bookings"
  breadcrumbs={[
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Bookings' },
  ]}
  showBack
  onBack={() => navigate(-1)}
  actions={[
    { label: 'New', onClick: () => {} },
  ]}
/>
```

**Props:**
- `title: string`
- `description?: string`
- `breadcrumbs?: Breadcrumb[]`
- `action?: { label: string; onClick: () => void; variant?: variant }`
- `actions?: Array<{ label: string; onClick: () => void; variant?: variant }>`
- `showBack?: boolean`
- `onBack?: () => void`

---

## Common Patterns

### Form Submission
```tsx
import { Input, Select, Button } from '@/components/ui';

<form onSubmit={handleSubmit}>
  <Input type="email" label="Email" required />
  <Select label="Role" options={roles} />
  <Button type="submit">Submit</Button>
</form>
```

### Data Listing
```tsx
import { DataTable, Pagination, EmptyState } from '@/components/ui';

if (data.length === 0) {
  return <EmptyState icon={...} title="No data" />;
}

<DataTable data={data} columns={columns} />
<Pagination {...pagination} />
```

### Async Operations
```tsx
showToast('Loading...', { variant: 'info', duration: 0 });
try {
  await operation();
  showToast('Success!', { variant: 'success' });
} catch (error) {
  showToast('Error: ' + error.message, { variant: 'error' });
}
```

---

## Import Statements

```tsx
// Individual imports
import Button from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';

// Or from index
import { Button, DataTable, useToast } from '@/components/ui';
import { Sidebar, DashboardHeader } from '@/components/layout';
```

