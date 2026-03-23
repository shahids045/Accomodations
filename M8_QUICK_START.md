# Module M8: Quick Start Guide

## Overview
Module M8 adds powerful reporting and analytics capabilities to the AMS platform. This guide helps you get started quickly.

---

## Key Endpoints

### Generate a Report
```bash
POST /trpc/reporting.report.generate
{
  "type": "OCCUPANCY|REVENUE|BOOKINGS|MAINTENANCE|GUEST_SATISFACTION",
  "startDate": "2026-01-01",
  "endDate": "2026-01-31",
  "format": "PDF|EXCEL|CSV",
  "groupingPeriod": "DAILY|WEEKLY|MONTHLY",
  "propertyIds": ["prop1", "prop2"]  // optional
}
```

### List Dashboards
```bash
GET /trpc/reporting.dashboard.list
```

### Access Audit Trail
```bash
GET /trpc/reporting.audit.list?startDate=2026-01-01&endDate=2026-01-31
```

---

## UI Navigation

### Reports
- **Center**: `/reports` - View all generated reports
- **Builder**: `/reports/builder` - Create new report (4-step wizard)

### Analytics
- **Dashboard**: `/analytics` - Main dashboard with widgets
- **Audit Trail**: `/analytics/audit-trail` - System activity logs
- **Dashboard Management**: `/analytics/dashboards` - Create/manage dashboards

---

## Common Tasks

### Generate Occupancy Report
1. Go to `/reports/builder`
2. Step 1: Select "Occupancy Rate"
3. Step 2: Set date range (default: last 30 days), select properties
4. Step 3: Choose format (PDF recommended for professional reports)
5. Step 4: Download or view in reports list

### Create Custom Dashboard
1. Go to `/analytics/dashboards`
2. Click "New Dashboard"
3. Choose template or create blank
4. Edit dashboard to customize widgets
5. Share with team members

### Monitor System Activity
1. Go to `/analytics/audit-trail`
2. Filter by entity type (e.g., BOOKING, PROPERTY)
3. Select specific action (CREATE, UPDATE, DELETE)
4. Expand rows to see detailed changes (old → new values)
5. Export results as CSV

---

## Architecture at a Glance

```
┌─────────────────────────────────────┐
│       Frontend Pages & Components    │
│  /reports, /analytics, /dashboards  │
└──────────────────┬──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│       tRPC Router (reporting.ts)     │
│  report.*, dashboard.*, audit.*     │
└──────────────────┬──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│      Backend Services (~/services/)  │
│  reporting, dashboard, audit         │
└──────────────────┬──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│     Database (Prisma Models)        │
│  Report, Dashboard, AuditLog        │
└─────────────────────────────────────┘
```

---

## Permission Model

| Operation | Required Role | Notes |
|-----------|---------------|-------|
| Generate Report | Staff | Own properties only |
| Create Dashboard | Staff | Personal use or sharing |
| View Own Dashboard | Staff | Owner or shared user |
| Access Audit Trail | Admin | Full system activity |
| Export Audit Logs | Admin | CSV/JSON formats |

---

## Data Flow Example

### Report Generation
```
User clicks "Generate Report"
  ↓
Report Builder validates inputs
  ↓
reportingService.generateReport() processes data
  ↓
Data aggregation (occupancy, revenue, trends)
  ↓
reportingService.saveReport() saves to DB
  ↓
auditService.logAudit() logs the action
  ↓
User sees report in /reports list
  ↓
Can download or delete
```

### Dashboard Updates
```
User creates/updates dashboard
  ↓
dashboardService validates access
  ↓
Dashboard saved to database with widgets
  ↓
auditService logs the change
  ↓
Dashboard appears in user's dashboard list
  ↓
Can share with other users
```

### Audit Logging
```
Any CRUD operation
  ↓
auditService.logAudit() captures:
  - Who (userId)
  - What (action: CREATE/UPDATE/DELETE)
  - Where (entityType, entityId)
  - How (ipAddress, userAgent)
  - Before/After (previousValue, newValue)
  ↓
Admins can query via /analytics/audit-trail
  ↓
Changes automatically diffed for display
```

---

## Widget Types Reference

| Type | Use Case | Example |
|------|----------|---------|
| `stat_card` | Single metric display | "68% Occupancy Rate" |
| `line_chart` | Trends over time | Revenue trend line |
| `bar_chart` | Comparisons | Weekly booking volume |
| `pie_chart` | Distribution | Maintenance cost breakdown |
| `table` | Data grid | Upcoming bookings list |
| `heatmap` | Spatial/temporal | Room occupancy calendar |

---

## Report Types Explained

### 1. Occupancy Report
- **Metrics**: Occupancy rate %, occupied rooms, total rooms
- **Grouping**: Daily/Weekly/Monthly
- **Use Case**: Track property utilization
- **Example Output**: "Average 68% occupancy with peaks on weekends"

### 2. Revenue Report
- **Metrics**: Total revenue, average booking price, booking count
- **Grouping**: Daily/Weekly/Monthly
- **Use Case**: Financial analysis and forecasting
- **Example Output**: "$45,000 total revenue from 120 bookings"

### 3. Bookings Report
- **Metrics**: Total bookings, confirmed, cancelled, cancellation rate
- **Grouping**: Daily/Weekly/Monthly
- **Use Case**: Booking trends and reliability
- **Example Output**: "3% cancellation rate, 28% growth month-over-month"

### 4. Maintenance Report
- **Metrics**: Total costs, work order count, average cost
- **Grouping**: Daily/Weekly/Monthly
- **Use Case**: Budget tracking and maintenance planning
- **Example Output**: "$12,500 spent on 45 work orders"

### 5. Guest Satisfaction Report
- **Metrics**: Average rating, review count, rating trends
- **Grouping**: Daily/Weekly/Monthly
- **Use Case**: Quality monitoring and improvement
- **Example Output**: "4.5/5 stars from 128 reviews"

---

## Dashboard Templates

### Executive Overview
Best for: C-level decision making
Includes: Occupancy, Revenue, Bookings, Trends

### Property Manager
Best for: Day-to-day operations
Includes: Current occupancy, Upcoming check-ins, Maintenance tasks

### Finance
Best for: Financial analysis
Includes: Revenue YTD, Costs, Revenue vs Costs trend

### Operations
Best for: Operational status
Includes: Occupancy heatmap, Open work orders

---

## Troubleshooting

### No reports generated
- Check date range is valid
- Ensure properties exist
- Verify user permissions (staff role)

### Dashboard not loading
- Clear browser cache
- Verify dashboard owner/sharing
- Check database connection

### Audit trail empty
- Ensure audit logging is enabled
- Check date range filters
- Verify admin access

---

## Performance Tips

1. **Report Generation**
   - Limit date ranges for faster generation
   - Use weekly/monthly grouping for large datasets
   - Consider scheduling for off-peak hours

2. **Dashboard Performance**
   - Limit widgets per dashboard (6-8 recommended)
   - Use appropriate date ranges
   - Lazy-load heavy visualizations

3. **Audit Queries**
   - Use specific filters (entity type, action)
   - Limit date ranges
   - Archive old logs regularly

---

## API Examples

### Using the reporting router from frontend

```typescript
import { api } from '@/lib/trpc';

// Generate report
const report = await api.reporting['report.generate'].mutate({
  type: 'OCCUPANCY',
  startDate: new Date('2026-01-01'),
  endDate: new Date('2026-01-31'),
  format: 'PDF',
});

// Create dashboard
const dashboard = await api.reporting['dashboard.create'].mutate({
  name: 'My Dashboard'
});

// Query audit
const logs = await api.reporting['audit.list'].query({
  entityType: 'BOOKING',
  action: 'CREATE',
});
```

---

## Next Steps

1. **Explore Reports**: Navigate to `/reports` to see all available reports
2. **Create Dashboard**: Build your first dashboard at `/analytics/dashboards`
3. **Monitor Activity**: Check `/analytics/audit-trail` for system activity
4. **Customize**: Add widgets to dashboards for your specific KPIs
5. **Share**: Share dashboards with team members for collaboration

---

## Support Resources

- **Service Documentation**: See M8_BUILD_SUMMARY.md for detailed architecture
- **Code Comments**: Services include inline documentation
- **Type Definitions**: Check interfaces in service files for API contracts

---

**Ready to use M8! Start at `/reports` or `/analytics`** 🚀
