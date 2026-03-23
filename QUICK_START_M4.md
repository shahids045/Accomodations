# Module M4: Financial Management - Quick Start Guide

## 🚀 Getting Started

### Access the Module

Navigate to `/finance` in your dashboard to access the Financial Management Module:
- **Dashboard:** `/finance` - Overview and key metrics
- **Invoices:** `/finance/invoices` - List and manage invoices
- **Invoice Detail:** `/finance/invoices/[id]` - View single invoice
- **Budgets:** `/finance/budgets` - Budget management
- **Reports:** `/finance/reports` - Financial analytics

---

## 📋 Core Workflows

### Creating an Invoice

**Via UI:**
1. Go to `/finance/invoices`
2. Click "New Invoice" button
3. Select booking from list
4. Review auto-calculated amounts
5. Click "Generate Invoice"

**Via API:**
```typescript
const invoice = await trpc.financial.invoice.generateFromBooking.mutate({
  bookingId: 'booking-id-123',
  daysUntilDue: 30,
  taxRate: 0.1, // 10%
  discountAmount: 0,
});
```

### Managing Invoice Status

**UI Actions:**
- View status badge on invoice card
- Click invoice to see detail page
- Use action buttons: Send, Mark Paid, Void, Export PDF

**API:**
```typescript
// Mark as paid
await trpc.financial.invoice.markAsPaid.mutate({
  invoiceId: 'invoice-123',
});

// Send reminder for overdue
await trpc.financial.invoice.sendReminder.mutate({
  invoiceId: 'invoice-123',
});
```

### Tracking Budgets

**By Fiscal Year:**
1. Go to `/finance/budgets`
2. Select fiscal year (2024, 2025, 2026, etc.)
3. View department budget cards
4. Check progress bars for utilization

**Check Utilization:**
```typescript
const utilization = await trpc.financial.budget.utilization.query({
  budgetId: 'budget-123',
});
// Returns: { remaining, percentageUsed }
```

### Reconciling Payments

**Payment Status:**
1. Click invoice detail
2. View "Payment History" section
3. See summary of paid/outstanding amounts
4. Review timeline of individual payments

**API:**
```typescript
const result = await trpc.financial.payment.reconcile.mutate({
  invoiceId: 'invoice-123',
});
// Returns: { matchedPayments, remainingBalance, isReconciled }
```

### Generating Reports

**Available Reports:**
- **Revenue:** Monthly/weekly revenue trends
- **Occupancy Cost:** Cost per room night analysis
- **Budget:** Department budget utilization
- **Reconciliation:** Payment reconciliation status

**Steps:**
1. Go to `/finance/reports`
2. Select report type
3. Set date range
4. Click "Generate Report"
5. View charts and tables
6. Export as PDF (placeholder)

---

## 🔧 Service Methods Quick Reference

### Financial Service

```typescript
// Budgets
await financialService.createBudget(input)
await financialService.updateBudget(budgetId, input)
await financialService.getBudgetById(budgetId)
await financialService.listBudgets(filters)
await financialService.calculateRemainingBudget(budgetId)

// Invoices
await financialService.createInvoiceFromBooking(input)
await financialService.getInvoiceById(invoiceId)
await financialService.listInvoices(filters)
await financialService.updateInvoiceStatus(invoiceId, status)

// Cost Centers
await financialService.createCostCenter(input)
await financialService.listCostCenters(filters)

// Payments
await financialService.reconcilePayments(invoiceId)
await financialService.getOutstandingBalance(invoiceId)

// Reports
await financialService.getRevenueByPeriod(startDate, endDate)
await financialService.getBudgetUtilization(deptId, fiscalYear)
await financialService.getCostAnalysis(costCenterId)
```

### Invoice Service

```typescript
// Generation
await invoiceService.generateInvoiceNumber()
await invoiceService.calculateLineItems(bookingId)
await invoiceService.calculateTax(subtotal, property?, taxRate?)

// Operations
await invoiceService.createFromBooking(input)
await invoiceService.getById(invoiceId)
await invoiceService.list(filters)

// Lifecycle
await invoiceService.updateStatus(invoiceId, status)
await invoiceService.markAsPaid(invoiceId)
await invoiceService.void(invoiceId)

// Notifications
await invoiceService.sendInvoiceNotification(invoiceId)
await invoiceService.sendPaymentReminder(invoiceId)
await invoiceService.checkAndUpdateOverdue()
```

---

## 🎨 Component Usage

### InvoiceCard
```tsx
<InvoiceCard
  id="inv-123"
  invoiceNumber="INV-2026-00012"
  bookingRef="BK-001234"
  guestName="John Smith"
  amount={1250}
  status="PAID"
  dueDate={new Date('2026-03-30')}
  createdAt={new Date('2026-02-28')}
/>
```

### BudgetMeter
```tsx
<BudgetMeter
  spent={45200}
  allocated={50000}
  total={50000}
  department="Operations"
/>
```

### PaymentTimeline
```tsx
<PaymentTimeline
  payments={[
    { id: 'p1', amount: 1000, status: 'COMPLETED', date: new Date() }
  ]}
  invoiceTotal={1155}
/>
```

### RevenueChart
```tsx
<RevenueChart
  data={[
    { period: '2026-01-01', revenue: 8500, bookings: 5 }
  ]}
  title="Monthly Revenue"
/>
```

---

## 📊 Data Flow

```
Booking Created
    ↓
Invoice Generated (via button or API)
    ↓
Invoice Status: DRAFT
    ↓
Invoice Sent (notify customer)
    ↓
Invoice Status: SENT
    ↓
Payment Received (payment processing)
    ↓
Invoice Status: PAID or PARTIALLY_PAID
    ↓
Payment Reconciliation Complete
```

---

## 🔐 Status Codes & Colors

| Status | Color | Meaning |
|--------|-------|---------|
| DRAFT | Slate | Not yet sent |
| SENT | Blue | Sent to customer |
| PARTIALLY_PAID | Amber | Some payment received |
| PAID | Green | Fully paid |
| OVERDUE | Red | Past due date |
| CANCELLED | Dark Slate | Voided invoice |

---

## 📱 Mobile Responsive

All pages are fully responsive:
- Dashboard collapses to single column
- Tables become cards on mobile
- Charts adjust to screen size
- Touch-friendly buttons and inputs

---

## 🧪 Testing with Mock Data

**All pages include mock data:**
- Dashboard: Sample metrics and tables
- Invoices: 4 sample invoices
- Budgets: 5 departments
- Reports: Complete data for all report types

**To switch to real data:**
Replace mock data arrays with tRPC calls:

```typescript
// Change from:
const [invoices] = useState<Invoice[]>(mockInvoices);

// To:
const { data: invoices } = trpc.financial.invoice.list.useQuery({});
```

---

## 🔌 Integration Points

### With Booking Module
- Invoices created from bookings
- Booking details included in invoice
- Payment linked to booking

### With Notification Module
- Invoice sent notifications
- Payment reminders
- Overdue alerts
- Budget warnings

### With Employee Module
- Department budget tracking
- Employee chargeback reports
- Manager budget oversight

---

## 🚨 Common Issues

### Invoice not created
**Check:** Booking exists and is in correct state

### Budget calculations wrong
**Check:** Fiscal year is correct, spent budget is updated

### Payments not matching
**Check:** Payment status is COMPLETED, transaction IDs match

### Report not generating
**Check:** Date range is valid, filters are correct

See full troubleshooting in `docs/M4_FINANCIAL_MANAGEMENT.md`

---

## 📚 Documentation

- **Full Documentation:** `docs/M4_FINANCIAL_MANAGEMENT.md`
- **Build Summary:** `M4_BUILD_SUMMARY.md`
- **API Types:** Check generated TypeScript from Prisma schema
- **Code Comments:** Extensive JSDoc comments in services

---

## 🎯 Key Configuration

**Tax Rates (src/server/services/invoice.service.ts):**
```typescript
const TAX_RULES = {
  US: { rate: 0.08, description: 'Sales Tax' },
  CA: { rate: 0.05, description: 'GST' },
  UK: { rate: 0.2, description: 'VAT' },
  EU: { rate: 0.21, description: 'VAT' },
};
```

**Invoice Number Format:**
- Format: `INV-YYYY-NNNNN`
- Example: `INV-2026-00012`

**Default Due Date:**
- 30 days from invoice creation

---

## 📈 Next Steps

1. **Connect to API:**
   - Replace mock data with tRPC calls
   - Test all endpoints
   - Verify data flow

2. **Customize:**
   - Adjust tax rates for your region
   - Configure due date defaults
   - Customize email templates

3. **Extend:**
   - Add PDF invoice generation
   - Implement payment processing
   - Add more report types

4. **Monitor:**
   - Set up background jobs
   - Monitor overdue invoices
   - Generate regular reports

---

## ❓ FAQ

**Q: How do I change the invoice number format?**
A: Edit `invoiceService.generateInvoiceNumber()` in `src/server/services/invoice.service.ts`

**Q: Can I have multiple invoices per booking?**
A: Currently no (unique constraint). Modify schema if needed.

**Q: How are taxes calculated?**
A: Based on region in `TAX_RULES`. Customize the rates there.

**Q: Can I edit an invoice after sending?**
A: Not in current implementation. Void and recreate instead.

**Q: How do I export invoices as PDF?**
A: Use a library like `pdfkit` or `html2pdf` in invoice export handler.

---

## 💡 Pro Tips

1. **Bulk actions** save time for many invoices
2. **Fiscal year selector** makes budget tracking easier
3. **Payment timeline** shows full transaction history
4. **Status badges** give quick visual reference
5. **Mock data** helps testing before API integration

---

## 🆘 Support

For issues or questions:
1. Check `docs/M4_FINANCIAL_MANAGEMENT.md`
2. Review code comments in services
3. Check component prop types
4. Review tRPC router schemas

---

**Happy Financial Managing! 💰**
