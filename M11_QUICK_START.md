# Module M11: Integration Hub - Quick Start Guide

## Overview
The Integration Hub provides enterprise-grade data synchronization and webhook management for the AMS platform.

## Getting Started

### 1. Access the Integration Hub

Navigate to the main integration dashboard:
```
/integrations
```

You'll see:
- **Active Integrations** count
- **Sync Success Rate** percentage
- **Active Webhooks** count
- **Last Sync** timestamp

### 2. Configure Your First Integration

#### Step 1: Go to Connectors
```
/integrations/connectors
```

#### Step 2: Select a Connector Type
Choose from available connector types:
- **HCM** - Human Capital Management (Workday, SuccessFactors)
- **Payroll** - Payroll Systems (ADP)
- **CMMS** - Maintenance Management (Infor EAM)
- **SSO** - Single Sign-On (Okta)
- **Calendar** - Booking Systems (Google Calendar)
- **Chat** - Notifications (Slack)

#### Step 3: Configure the Integration
Click "Setup" and fill in:
- **Name**: Integration display name
- **Provider**: System name (Workday, ADP, etc.)
- **API Endpoint**: Full URL to external system API
- **Sync Frequency**: Cron expression (e.g., `0 * * * *` for hourly)

#### Step 4: Save Configuration
Click "Save Configuration" to create the integration.

### 3. Test the Connection

After creating an integration:
1. Navigate to the integration detail page
2. Click "Test Connection"
3. Verify the response is successful (HTTP 200)

### 4. Set Up Field Mappings

Configure how data transforms between systems:

1. Go to integration detail page
2. Scroll to "Field Mappings" section
3. Add mappings for required fields:
   ```
   Source: employee_id → Destination: employeeId
   Source: first_name → Destination: firstName
   Source: department → Destination: department
   ```
4. Set the data type (string, number, boolean, datetime)
5. Save mappings

### 5. Execute a Manual Sync

To manually sync data:

1. Go to connector card or detail page
2. Click "Sync Now" button
3. Monitor progress in the dashboard
4. View results in `/integrations/logs`

### 6. Set Up Webhooks

Create webhooks for real-time event notifications:

#### Step 1: Go to Webhooks
```
/integrations/webhooks
```

#### Step 2: Add Webhook
Click "Add Webhook" and enter:
- **Webhook URL**: Your receiving endpoint
- **Events**: Select events to subscribe:
  - `integration.sync.complete`
  - `integration.sync.failed`
  - `integration.error`
  - `webhook.failed`
  - etc.

#### Step 3: Save Webhook
Click "Create Webhook"

#### Step 4: Test Webhook
Click "Test" button to verify endpoint is reachable

### 7. Monitor Activity

#### View Integration Logs
```
/integrations/logs
```

Features:
- Filter by integration, status, or direction
- View detailed sync metrics
- Track records processed and failed
- Monitor response times

#### Check Integration Health
- Navigate to integration detail page
- View "Health Status" section
- Monitor success rate and last sync time

## Common Tasks

### Creating a Workday HCM Integration

```javascript
// Using tRPC client
const integration = await trpc.integration.config.create.mutate({
  name: "Workday HCM",
  type: "HCM",
  provider: "Workday",
  endpoint: "https://[tenant].workday.com/ccx/api",
  credentials: {
    apiKey: "your-api-key",
    tenantId: "your-tenant-id"
  },
  syncFrequency: "0 * * * *" // Every hour
});
```

### Creating a Slack Webhook

```javascript
const webhook = await trpc.integration.webhook.create.mutate({
  url: "https://hooks.slack.com/services/YOUR/WEBHOOK/URL",
  events: ["integration.sync.failed", "integration.error"]
});
```

### Executing a Sync

```javascript
const result = await trpc.integration.config.sync.mutate({
  id: "integration-id",
  direction: "INBOUND" // or "OUTBOUND"
});

console.log(`Synced ${result.data.recordsProcessed} records`);
```

### Monitoring Integration Health

```javascript
const health = await trpc.integration.config.getHealth.query({
  id: "integration-id"
});

console.log(`Success Rate: ${health.successRate}%`);
console.log(`Status: ${health.status}`); // HEALTHY, DEGRADED, UNHEALTHY
```

## Dashboard Features

### Integration Cards
Each integration card shows:
- ✅ Health status (green/yellow/red)
- 📊 Success rate percentage
- 🕐 Last sync timestamp
- ⚙️ Configure button
- ⚡ Sync Now button

### Sync Status Badge
Shows real-time sync progress:
- 🟢 **SUCCESS** - All records synced
- 🟡 **PARTIAL** - Some failures
- 🔴 **FAILURE** - Complete failure
- ⏳ **IN_PROGRESS** - Syncing now

### Webhook Delivery Log
Tracks webhook delivery attempts:
- Timestamp of each delivery
- HTTP status code
- Error messages (if failed)
- Retry attempt counter
- Expandable details view

## Field Mapping Guide

### Supported Data Types
- `string` - Text values
- `number` - Numeric values
- `boolean` - True/false values
- `datetime` - Date/time values
- `email` - Email addresses

### Example Mappings

**HCM → AMS**
```
employee_id        → employeeId
first_name         → firstName
last_name          → lastName
email              → email
department         → department
grade              → gradeLevel
hire_date          → hireDate (datetime)
is_active          → isActive (boolean)
```

**Payroll → AMS**
```
employee_id        → employeeId
gross_pay          → grossSalary (number)
net_pay            → netSalary (number)
pay_period         → payPeriod
tax_amount         → taxAmount (number)
deductions         → deductions (number)
```

## Webhook Events Reference

| Event | Trigger | Payload |
|-------|---------|---------|
| `integration.sync.complete` | Sync finished successfully | Records processed, duration |
| `integration.sync.failed` | Sync failed | Error message, records failed |
| `integration.sync.partial` | Sync with failures | Records processed/failed |
| `integration.error` | Integration error | Error details |
| `webhook.delivered` | Webhook sent successfully | HTTP status |
| `webhook.failed` | Webhook delivery failed | Error message |
| `integration.degraded` | Health status degraded | Current metrics |
| `integration.unhealthy` | Health status unhealthy | Current metrics |

## Troubleshooting

### Integration not connecting
1. Verify API endpoint URL is correct
2. Check credentials are valid
3. Confirm firewall allows outbound connections
4. Test connection from detail page

### Sync is failing
1. Check integration logs for error message
2. Verify API credentials are still valid
3. Ensure source data format matches field mappings
4. Review error details in expanded log row

### Webhook not delivering
1. Verify webhook URL is publicly accessible
2. Click "Test" to validate endpoint
3. Check webhook failure count
4. View delivery history in webhook details

### High failure rate
1. Monitor integration health status
2. Review recent sync logs
3. Check external system API status
4. Adjust field mapping if needed

## Performance Tips

1. **Optimize Sync Frequency**: Don't sync more often than needed
2. **Batch Operations**: Sync larger datasets in off-peak hours
3. **Monitor Health**: Set alerts when success rate drops
4. **Review Logs**: Regularly audit integration logs
5. **Test Changes**: Always test connection before saving

## Security Notes

- ✅ Credentials are encrypted at rest
- ✅ Webhooks signed with HMAC-SHA256
- ✅ Secrets can be rotated without downtime
- ✅ Disabled after 10 consecutive failures (circuit breaker)
- ✅ All operations logged and audited

## Next Steps

1. ✅ Set up your first integration
2. ✅ Configure field mappings
3. ✅ Test the connection
4. ✅ Execute a manual sync
5. ✅ Create webhooks for notifications
6. ✅ Monitor health and logs
7. ✅ Set up automated syncs

## Additional Resources

- **Main Dashboard**: `/integrations`
- **Connectors**: `/integrations/connectors`
- **Webhooks**: `/integrations/webhooks`
- **Logs**: `/integrations/logs`
- **Connector Details**: `/integrations/connectors/[id]`

## Support

For issues or questions:
1. Check integration logs for error details
2. Review webhook delivery history
3. Verify credentials and endpoints
4. Test connection from integration detail page
