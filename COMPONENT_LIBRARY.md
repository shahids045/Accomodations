# AMS Component Library

A comprehensive, accessible, and production-ready UI component library built with Next.js 15, React 19, TypeScript, and Tailwind CSS.

## Table of Contents

- [UI Components](#ui-components)
  - [Form Components](#form-components)
  - [Data Display](#data-display)
  - [Feedback & Status](#feedback--status)
  - [Layout & Navigation](#layout--navigation)
- [Layout Components](#layout-components)
- [Getting Started](#getting-started)
- [Design System](#design-system)

## UI Components

### Form Components

#### Button
Basic button component with multiple variants and sizes.

```tsx
import { Button } from '@/components/ui';

<Button variant="primary" size="md">Click Me</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Delete</Button>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
- `size`: 'sm' | 'md' | 'lg'

#### Input
Text input with consistent styling and accessibility features.

```tsx
import { Input } from '@/components/ui';

<Input type="text" placeholder="Enter text..." />
<Input type="email" placeholder="Email address" />
```

**Props:**
- Standard HTML input attributes

#### Textarea
Multi-line text input with auto-resize and character count options.

```tsx
import { Textarea } from '@/components/ui';

<Textarea
  placeholder="Enter message..."
  autoResize
  showCharCount
  maxLength={500}
/>
```

**Props:**
- `autoResize`: boolean - Auto-expand textarea height
- `showCharCount`: boolean - Display character count
- `error`: string - Error message
- `label`: string - Input label

#### Select
Customizable select/dropdown component with search support.

```tsx
import { Select } from '@/components/ui';

<Select
  options={[
    { label: 'Option 1', value: '1' },
    { label: 'Option 2', value: '2' },
  ]}
  value={selectedValue}
  onChange={(value) => setSelectedValue(value)}
  placeholder="Choose option..."
  searchable
/>
```

**Props:**
- `options`: SelectOption[] - Array of options
- `value`: string | number - Selected value
- `onChange`: (value) => void - Change handler
- `placeholder`: string
- `searchable`: boolean - Enable search filter
- `error`: string - Error message
- `label`: string - Input label

### Data Display

#### DataTable
Generic, fully-featured data table with sorting, row selection, and responsive design.

```tsx
import { DataTable } from '@/components/ui';

interface User {
  id: number;
  name: string;
  email: string;
  status: string;
}

<DataTable<User>
  columns={[
    {
      id: 'name',
      header: 'Name',
      accessor: 'name',
      sortable: true,
    },
    {
      id: 'email',
      header: 'Email',
      accessor: 'email',
      sortable: true,
    },
    {
      id: 'status',
      header: 'Status',
      accessor: 'status',
      cell: (row, value) => <Badge>{value}</Badge>,
    },
  ]}
  data={users}
  isLoading={loading}
  selectable
  onSelectionChange={(selectedRows) => console.log(selectedRows)}
  onRowClick={(row) => console.log(row)}
  emptyMessage="No users found"
  striped
/>
```

**Props:**
- `columns`: ColumnDef<T>[] - Column definitions
- `data`: T[] - Table data
- `isLoading`: boolean - Show loading state
- `emptyMessage`: string - Empty state message
- `selectable`: boolean - Enable row selection
- `striped`: boolean - Alternate row colors
- `onRowClick`: (row, index) => void
- `onSelectionChange`: (selectedRows) => void

#### Pagination
Pagination component with customizable page size and navigation.

```tsx
import { Pagination } from '@/components/ui';

<Pagination
  currentPage={page}
  totalPages={totalPages}
  totalItems={totalItems}
  pageSize={pageSize}
  onPageChange={(page) => setPage(page)}
  onPageSizeChange={(size) => setPageSize(size)}
  pageSizeOptions={[10, 25, 50]}
  maxPagesToShow={5}
/>
```

**Props:**
- `currentPage`: number
- `totalPages`: number
- `pageSize`: number (default: 10)
- `totalItems`: number
- `onPageChange`: (page: number) => void
- `onPageSizeChange`: (pageSize: number) => void
- `pageSizeOptions`: number[]
- `maxPagesToShow`: number

### Feedback & Status

#### Badge
Small labels and status indicators.

```tsx
import { Badge } from '@/components/ui';

<Badge variant="primary">Default</Badge>
<Badge variant="success">Success</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="danger">Danger</Badge>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'

#### StatusBadge
Pre-configured status badges for common system statuses.

```tsx
import { StatusBadge } from '@/components/ui';

<StatusBadge status="CONFIRMED" showDot />
<StatusBadge status="PENDING" />
<StatusBadge status="CANCELLED" />
```

**Supported Statuses:**
- Booking: PENDING, CONFIRMED, CANCELLED, COMPLETED, NO_SHOW
- Property: AVAILABLE, UNAVAILABLE, MAINTENANCE, BOOKED
- Approval: PENDING, APPROVED, REJECTED, IN_REVIEW

#### Toast
Toast notification system with auto-dismiss and imperatives API.

```tsx
import { useToast } from '@/components/ui';

const { showToast } = useToast();

showToast('Operation successful', {
  variant: 'success',
  duration: 3000,
});

showToast('Something went wrong', {
  variant: 'error',
  action: {
    label: 'Retry',
    onClick: () => console.log('Retrying...'),
  },
});
```

**Props:**
- `message`: string
- `variant`: 'success' | 'error' | 'warning' | 'info'
- `duration`: number (milliseconds, 0 for no auto-dismiss)
- `action`: { label: string; onClick: () => void }

#### Progress
Progress bar with variants and sizes.

```tsx
import { Progress } from '@/components/ui';

<Progress value={65} max={100} />
<Progress value={80} variant="success" showLabel />
<Progress indeterminate />
<Progress value={45} variant="warning" size="lg" />
```

**Props:**
- `value`: number (0-100)
- `variant`: 'default' | 'success' | 'warning' | 'error'
- `size`: 'sm' | 'md' | 'lg'
- `indeterminate`: boolean
- `label`: string
- `showLabel`: boolean

#### Skeleton
Skeleton loading states for content placeholders.

```tsx
import { Skeleton } from '@/components/ui';

<Skeleton />
<Skeleton variant="circular" width={40} height={40} />
<Skeleton variant="text" count={3} />
```

**Props:**
- `variant`: 'rectangular' | 'circular' | 'text'
- `width`: string | number
- `height`: string | number
- `count`: number - Number of skeletons to render

### Navigation & Layout

#### Card
Container for grouped content with header, body, and footer sections.

```tsx
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui';

<Card>
  <CardHeader>Title</CardHeader>
  <CardBody>Content goes here</CardBody>
  <CardFooter>Footer content</CardFooter>
</Card>
```

#### Modal/Dialog
Centered modal dialog with animations and focus management.

```tsx
import { Modal } from '@/components/ui';

<Modal
  isOpen={isOpen}
  onClose={onClose}
  title="Confirm Action"
  description="Are you sure?"
  size="md"
  footer={
    <>
      <Button onClick={onClose} variant="outline">Cancel</Button>
      <Button onClick={handleConfirm}>Confirm</Button>
    </>
  }
>
  <p>This action cannot be undone.</p>
</Modal>
```

**Props:**
- `isOpen`: boolean
- `onClose`: () => void
- `title`: string
- `description`: string
- `footer`: ReactNode
- `size`: 'sm' | 'md' | 'lg' | 'xl' | 'full'
- `closeButton`: boolean
- `closeOnClickOutside`: boolean

#### Tabs
Tab navigation with underline and pill styles.

```tsx
import { Tabs, TabPanel } from '@/components/ui';

const [activeTab, setActiveTab] = useState('tab1');

<Tabs
  tabs={[
    { id: 'tab1', label: 'Tab 1' },
    { id: 'tab2', label: 'Tab 2', icon: <Icon /> },
  ]}
  activeTab={activeTab}
  onTabChange={setActiveTab}
>
  <TabPanel tabId="tab1">Content 1</TabPanel>
  <TabPanel tabId="tab2">Content 2</TabPanel>
</Tabs>
```

**Props:**
- `tabs`: TabItem[] - Tab definitions
- `defaultTab`: string
- `activeTab`: string
- `onTabChange`: (tabId) => void
- `variant`: 'underline' | 'pills'

#### Avatar
User avatars with images, initials, and status indicators.

```tsx
import { Avatar } from '@/components/ui';

<Avatar size="md" initials="JD" />
<Avatar size="lg" src="/avatar.jpg" alt="John Doe" status="online" />
<Avatar size="sm" initials="AB" status="busy" showStatusDot />
```

**Props:**
- `size`: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
- `initials`: string
- `status`: 'online' | 'offline' | 'busy'
- `showStatusDot`: boolean
- `src`: string - Image URL
- `alt`: string

#### DatePicker
Calendar-based date picker with range selection support.

```tsx
import { DatePicker } from '@/components/ui';

<DatePicker
  value={date}
  onChange={setDate}
  minDate={new Date('2024-01-01')}
  placeholder="Select date..."
/>

<DatePicker
  range
  onRangeChange={(start, end) => setRange({ start, end })}
/>
```

**Props:**
- `value`: Date | null
- `onChange`: (date: Date) => void
- `minDate`: Date
- `maxDate`: Date
- `range`: boolean
- `onRangeChange`: (start: Date, end: Date) => void
- `placeholder`: string
- `label`: string

#### DropdownMenu
Context menu with items and separators.

```tsx
import { DropdownMenu } from '@/components/ui';

<DropdownMenu
  trigger={<Button>Actions</Button>}
  items={[
    { id: 'edit', label: 'Edit', icon: <EditIcon /> },
    { id: 'delete', label: 'Delete', variant: 'danger' },
  ]}
  onItemClick={(itemId) => console.log(itemId)}
  align="right"
/>
```

**Props:**
- `trigger`: ReactNode
- `items`: MenuItemConfig[]
- `onItemClick`: (itemId: string) => void
- `align`: 'left' | 'right'

#### StatsCard
Statistics card for dashboard displays.

```tsx
import { StatsCard } from '@/components/ui';

<StatsCard
  icon={<DollarIcon />}
  label="Total Revenue"
  value="$12,450"
  change={12}
  changeLabel="vs last month"
  trend="up"
/>
```

**Props:**
- `icon`: ReactNode
- `label`: string
- `value`: string | number
- `change`: number (percentage)
- `changeLabel`: string
- `trend`: 'up' | 'down'
- `compact`: boolean

#### EmptyState
Placeholder for empty list views.

```tsx
import { EmptyState } from '@/components/ui';

<EmptyState
  icon={<InboxIcon />}
  title="No bookings found"
  description="Create your first booking to get started"
  action={{
    label: 'Create Booking',
    onClick: () => navigate('/bookings/new'),
  }}
/>
```

**Props:**
- `icon`: ReactNode
- `title`: string
- `description`: string
- `action`: { label: string; onClick: () => void }

## Layout Components

### Sidebar
Responsive sidebar navigation with collapsible sections.

```tsx
import { Sidebar } from '@/components/layout';
import { LayoutDashboard, Calendar, Home } from 'lucide-react';

<Sidebar
  sections={[
    {
      title: 'Main',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard /> },
        { id: 'bookings', label: 'Bookings', icon: <Calendar /> },
        { id: 'properties', label: 'Properties', icon: <Home /> },
      ],
    },
  ]}
  currentPath={currentPath}
  userInitials="JD"
  userRole="Admin"
  collapsible
/>
```

**Props:**
- `sections`: NavSection[]
- `currentPath`: string
- `userInitials`: string
- `userRole`: string
- `onNavClick`: (href: string) => void
- `collapsible`: boolean

### Header (Dashboard)
Dashboard header with search, notifications, and user menu.

```tsx
import { DashboardHeader } from '@/components/layout';

<DashboardHeader
  title="Dashboard"
  breadcrumbs={[
    { label: 'Home' },
    { label: 'Dashboard' },
  ]}
  notificationCount={3}
  onSearch={(query) => console.log(query)}
  userInitials="JD"
  onSignOut={() => navigate('/login')}
/>
```

**Props:**
- `title`: string
- `breadcrumbs`: Array<{ label: string; href?: string }>
- `onSearch`: (query: string) => void
- `notificationCount`: number
- `onNotificationClick`: () => void
- `userInitials`: string
- `userRole`: string
- `onMenuItemClick`: (itemId: string) => void
- `onSignOut`: () => void

### PageHeader
Page-level header with breadcrumbs and action buttons.

```tsx
import { PageHeader } from '@/components/layout';

<PageHeader
  title="Bookings"
  description="Manage all property bookings"
  breadcrumbs={[
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Bookings' },
  ]}
  showBack
  onBack={() => navigate(-1)}
  actions={[
    {
      label: 'New Booking',
      onClick: () => navigate('/bookings/new'),
      variant: 'primary',
    },
  ]}
/>
```

**Props:**
- `title`: string
- `description`: string
- `breadcrumbs`: Breadcrumb[]
- `action`: Single action button
- `actions`: Multiple action buttons
- `showBack`: boolean
- `onBack`: () => void

## Getting Started

### Installation

All components are co-located in the project:
- UI Components: `/src/components/ui`
- Layout Components: `/src/components/layout`

### Import Examples

```tsx
// Individual imports
import { Button, Input, Modal } from '@/components/ui';
import { Sidebar, DashboardHeader } from '@/components/layout';

// Or use the index files
import * as UI from '@/components/ui';
import * as Layout from '@/components/layout';
```

### Provider Setup

For toast notifications, wrap your app with ToastProvider:

```tsx
import { ToastProvider } from '@/components/ui';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
```

## Design System

### Colors
- Primary: Blue (blue-600)
- Secondary: Gray (gray-600)
- Success: Green (green-600)
- Warning: Yellow (yellow-600)
- Danger: Red (red-600)

### Typography
- Headings: Bold, dark gray (gray-900)
- Body: Regular, medium gray (gray-700)
- Small: Regular, light gray (gray-600)

### Spacing
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px

### Border Radius
- Default: 8px (rounded-lg)
- Large: 12px (rounded-xl)

### Accessibility
All components include:
- ARIA attributes
- Keyboard navigation support
- Focus management
- Screen reader compatibility
- High contrast colors

### Typography Standards
- All components use Tailwind CSS for consistent styling
- ForwardRef implementation for direct DOM access
- DisplayName for debugging
- Full TypeScript support
