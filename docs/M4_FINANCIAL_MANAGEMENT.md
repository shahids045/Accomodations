# Module M4: Financial Management

Comprehensive financial management system for the AMS (Accommodation Management System) project. This module handles budgets, invoices, payments, cost centers, and financial reporting.

## Overview

The Financial Management Module provides:
- Budget creation and tracking by department and fiscal year
- Automated invoice generation from bookings with tax calculations
- Invoice lifecycle management (DRAFT → SENT → PAID/OVERDUE)
- Payment reconciliation and outstanding balance tracking
- Cost center management and expense allocation
- Comprehensive financial reports and analytics

## Architecture

### Backend Services

#### 1. Financial Service (`src/server/services/financial.service.ts`)
Core business logic for all financial operations:

**Budget Management:**
- `createBudget()` - Create departmental budget
- `updateBudget()` - Update budget amounts
- `getBudgetById()` - Retrieve specific budget
- `getBudgetByDepartmentAndYear()` - Get budget for department in fiscal year
- `listBudgets()` - List with pagination and filters
- `calculateRemainingBudget()` - Get utilization metrics

**Invoice Management:**
- `createInvoiceFromBooking()` - Auto-generate invoice from booking with calculations
- `generateInvoiceNumber()` - Format: INV-YYYY-NNNNN
- `getInvoiceById()` - Retrieve with full details
- `listInvoices()` - List with status, date, amount filters
- `updateInvoiceStatus()` - Lifecycle management
- `markInvoicePartiallyPaid()` - Track partial payments
- `detectOverdueInvoices()` - Update status for past-due invoices

**Cost Center Management:**
- `createCostCenter()` - Create new cost center
- `updateCostCenter()` - Update cost center details
- `getCostCenterById()` - Retrieve specific cost center
- `getCostCenterByCode()` - Lookup by code
- `listCostCenters()` - List with department/status filters

**Payment Reconciliation:**
- `reconcilePayments()` - Match payments to invoices
- `getOutstandingBalance()` - Calculate amount still owed
- `getDepartmentChargebacks()` - Aggregate charges by department

**Financial Reporting:**
- `getRevenueByPeriod()` - Revenue trends over time
- `getBudgetUtilization()` - Budget vs spent analysis
- `getCostAnalysis()` - Cost center expense analysis
- `getDepartmentChargebacks()` - Department-level chargeback reports

#### 2. Invoice Service (`src/server/services/invoice.service.ts`)
Invoice-specific operations and workflows:

**Generation & Calculation:**
- `generateInvoiceNumber()` - Sequential numbering
- `calculateLineItems()` - Derive from booking (room rate × nights)
- `calculateTax()` - Apply configurable tax rates
- Tax rules by region (US: 8%, CA: 5%, UK/EU: 20%)

**Lifecycle Management:**
- `createFromBooking()` - Full invoice creation with calculations
- `getById()` / `getByNumber()` - Retrieve invoice
- `updateStatus()` - Move through states
- `markAsPaid()` / `markAsPartiallyPaid()` - Payment tracking
- `void()` - Cancel invoice

**Notifications & Alerts:**
- `sendInvoiceNotification()` - Notify on creation/sending
- `sendPaymentReminder()` - Alert for overdue invoices
- `checkAndUpdateOverdue()` - Batch overdue detection

**Reporting:**
- `getSummary()` - Full invoice summary with payment status

### tRPC Router (`src/server/routers/financial.ts`)

All endpoints are protected and require authentication. Structured into sub-routers:

```typescript
financial.budget.create()
financial.budget.update()
financial.budget.getById()
financial.budget.getByDepartment()
financial.budget.list()
financial.budget.utilization()

financial.invoice.create()
financial.invoice.generateFromBooking()
financial.invoice.getById()
financial.invoice.list()
financial.invoice.updateStatus()
financial.invoice.markAsPaid()
financial.invoice.sendReminder()
financial.invoice.getSummary()

financial.costCenter.create()
financial.costCenter.update()
financial.costCenter.getById()
financial.costCenter.list()

financial.payment.reconcile()
financial.payment.getOutstandingBalance()
financial.payment.refund()

financial.reports.revenueByPeriod()
financial.reports.budgetUtilization()
financial.reports.costAnalysis()
financial.reports.departmentChargebacks()

financial.checkOverdueInvoices()
```

### Frontend Components

#### 1. InvoiceCard (`src/components/finance/InvoiceCard.tsx`)
Compact invoice display for lists:
- Invoice number and booking reference
- Guest name and amount
- Status badge with color coding
- Due date with overdue indicator
- View action button

#### 2. BudgetMeter (`src/components/finance/BudgetMeter.tsx`)
Visual SVG gauge showing budget utilization:
- Color-coded arc (green < 80%, amber 80-99%, red ≥ 100%)
- Percentage display
- Spent vs allocated amounts
- Department label

#### 3. PaymentTimeline (`src/components/finance/PaymentTimeline.tsx`)
Timeline visualization of payments:
- Payment summary (total paid, invoice total, outstanding)
- Timeline of individual payments
- Status icons (completed, pending, failed)
- Transaction details

#### 4. RevenueChart (`src/components/finance/RevenueChart.tsx`)
Monthly revenue bar chart using CSS bars:
- Interactive bars with hover tooltips
- Period labels with booking counts
- Summary statistics (total, average)
- Pure CSS/div implementation (no library dependencies)

### Frontend Pages

#### 1. Finance Dashboard (`src/app/(dashboard)/finance/page.tsx`)
Main financial overview:
- Revenue cards (total, this month, outstanding)
- Budget utilization by department
- Invoice status breakdown (draft, sent, paid, overdue, etc.)
- Recent invoices table
- Quick navigation to other sections

#### 2. Invoices List (`src/app/(dashboard)/finance/invoices/page.tsx`)
Invoice management interface:
- DataTable with invoice number, booking ref, guest, amount, status, due date
- Search by invoice #, guest name, or booking ref
- Status filter buttons
- Bulk actions (send reminders, export)
- Pagination

#### 3. Invoice Detail (`src/app/(dashboard)/finance/invoices/[id]/page.tsx`)
Single invoice view:
- Invoice header with number, dates, status
- Billing party information
- Property and room details
- Line items table
- Tax and total summary
- Payment history timeline
- Actions: Send, Mark Paid, Void, Export PDF

#### 4. Budgets (`src/app/(dashboard)/finance/budgets/page.tsx`)
Budget management dashboard:
- Fiscal year selector
- Budget summary cards by department
- Progress bars with color coding
- Budget vs actual comparison
- Over-budget alerts
- Department-level budget details

#### 5. Reports (`src/app/(dashboard)/finance/reports/page.tsx`)
Financial reporting interface:
- Report type selector (Revenue, Occupancy Cost, Budget, Reconciliation)
- Date range picker
- Report display area
- Export buttons
- Charts and tables with mock data

## Database Schema

### Models

**Budget**
```prisma
model Budget {
  id              String   @id @default(cuid())
  departmentId    String
  fiscalYear      Int
  totalBudget     Float
  allocatedBudget Float
  spentBudget     Float    @default(0)
  currency        String   @default("USD")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@unique([departmentId, fiscalYear])
}
```

**Invoice**
```prisma
model Invoice {
  id            String        @id @default(cuid())
  bookingId     String        (unique relation to Booking)
  invoiceNumber String        @unique (format: INV-YYYY-NNNNN)
  lineItems     Json          (array of line items)
  subtotal      Float
  taxAmount     Float         @default(0)
  totalAmount   Float
  dueDate       DateTime
  paidDate      DateTime?
  status        InvoiceStatus (DRAFT, SENT, PARTIALLY_PAID, PAID, OVERDUE, CANCELLED)
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
}
```

**CostCenter**
```prisma
model CostCenter {
  id        String    @id @default(cuid())
  code      String    @unique
  name      String
  department String
  managerId String?
  isActive  Boolean   @default(true)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}
```

**Payment** (Enhanced)
```prisma
model Payment {
  id                   String    @id @default(cuid())
  bookingId            String
  amount               Float
  currency             String    @default("USD")
  status               String    @default("PENDING")
  method               String
  transactionId        String    @unique
  invoiceNumber        String?
  taxAmount            Float     @default(0)
  discountAmount       Float     @default(0)
  refundAmount         Float     @default(0)
  refundReason         String?
  reconciliationStatus String?
  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt
}
```

### Enums

**InvoiceStatus**
- DRAFT - Initial state, not yet sent
- SENT - Invoice sent to customer
- PARTIALLY_PAID - Partial payment received
- PAID - Fully paid
- OVERDUE - Past due date and unpaid
- CANCELLED - Voided invoice

## Usage Examples

### Creating an Invoice

```typescript
// Using the service directly
const invoice = await invoiceService.createFromBooking({
  bookingId: 'booking-123',
  daysUntilDue: 30,
  taxRate: 0.1, // 10%
  discountAmount: 50,
});

// Using the tRPC router
const result = await trpc.financial.invoice.generateFromBooking.mutate({
  bookingId: 'booking-123',
});
```

### Listing Invoices with Filters

```typescript
const invoices = await invoiceService.list({
  status: 'OVERDUE',
  dateFrom: new Date('2026-01-01'),
  dateTo: new Date('2026-03-31'),
  minAmount: 100,
  maxAmount: 5000,
  page: 1,
  limit: 20,
});
```

### Generating Revenue Report

```typescript
const report = await financialService.getRevenueByPeriod(
  new Date('2026-01-01'),
  new Date('2026-03-31')
);
// Returns: [{ period, revenue, bookings, averageValue }, ...]
```

### Budget Utilization

```typescript
const utilization = await financialService.getBudgetUtilization(
  'dept-123',
  2026
);
// Returns budget metrics with percentages
```

## Dark Theme & Styling

All components use dark theme styling:
- Primary background: `bg-slate-800` / `bg-slate-900`
- Text: `text-slate-50` (light), `text-slate-400` (secondary)
- Accent: `text-green-500` / `bg-green-600`
- Borders: `border-slate-700`
- Status colors: Green (paid), Blue (sent), Amber (warning), Red (error)

Icons from Lucide React: `FileText`, `DollarSign`, `TrendingUp`, `AlertCircle`, `Send`, `Check`, `X`, `Download`, etc.

## Integration Points

### With Booking Module
- Invoices are created from bookings
- Booking details included in invoice
- Payment status linked to booking lifecycle

### With Notification Module
- Invoice sent notifications
- Payment reminders for overdue invoices
- Budget alert notifications

### With User/Employee Module
- Department associations
- Budget manager assignments
- Employee chargeback tracking

## API Endpoints Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/financial/budget.create` | POST | Create budget |
| `/financial/budget.list` | GET | List budgets |
| `/financial/invoice.create` | POST | Create invoice |
| `/financial/invoice.list` | GET | List invoices |
| `/financial/invoice.getById` | GET | Get invoice details |
| `/financial/invoice.updateStatus` | POST | Update invoice status |
| `/financial/costCenter.list` | GET | List cost centers |
| `/financial/payment.reconcile` | POST | Reconcile payments |
| `/financial/reports.revenueByPeriod` | GET | Revenue report |
| `/financial/reports.budgetUtilization` | GET | Budget utilization |

## Testing

Mock data is provided in frontend pages for development:
- `mockInvoices` - Sample invoice data
- `mockBudgets` - Sample budget data
- `mockRevenueData` - Sample revenue trends

Replace with actual API calls when implementing.

## Future Enhancements

- Multi-currency support
- Recurring budget templates
- Payment method integrations (Stripe, PayPal)
- Automated invoice reminders
- PDF invoice generation
- Advanced financial forecasting
- Expense categorization
- Department quota enforcement
- Audit trail for all financial transactions
- Role-based access control for sensitive reports

## Troubleshooting

### Invoice not appearing in list
- Check invoice status is not DRAFT
- Verify booking exists and is associated
- Check date filters match invoice creation date

### Budget calculations incorrect
- Ensure fiscal year matches your query
- Check if spentBudget is being updated correctly
- Verify allocatedBudget ≤ totalBudget

### Payments not reconciling
- Check payment status is COMPLETED
- Verify payment amount matches invoice line items
- Ensure transaction IDs are unique

## Related Documentation

- [M0: Authentication](./M0_AUTH.md)
- [M1: Booking Management](./M1_BOOKING.md)
- [M2: Portal System](./M2_PORTAL.md)
- [M3: Property Management](./M3_PROPERTY.md)
- [M5: Maintenance](./M5_MAINTENANCE.md)
