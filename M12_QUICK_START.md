# Module M12: System Administration - Quick Start Guide

## Overview
Module M12 provides a complete system administration interface for managing users, roles, feature flags, system configuration, and monitoring system health.

## Accessing the Admin Dashboard

### URL: `/admin`

The admin dashboard serves as the central hub with:
- System health status
- Quick statistics
- Navigation to admin sections

## Admin Sections

### 1. Users Management (`/admin/users`)

**Features:**
- View all users in the system
- Search by name or email
- Pagination support
- Assign roles to users
- View active sessions
- Revoke individual sessions
- Deactivate users

**Quick Actions:**
```typescript
// Assign role to user
api.admin.role.assignToUser.mutate({
  userId: "user_id",
  roleId: "role_id",
  scope: "GLOBAL"
})

// Revoke session
api.admin.user.revokeSession.mutate({
  sessionId: "session_id"
})
```

### 2. Roles & Permissions (`/admin/roles`)

**Features:**
- View all roles (system and custom)
- Create new custom roles
- Edit custom roles
- Delete unused roles
- Permission matrix for granular control
- View users assigned to each role

**Permission Structure:**
Permissions follow format: `MODULE:ACTION`

**Modules (M1-M12):**
- M1: Booking & Management
- M2: Guest & Employee Portal
- M3: Property & Room Management
- M4: Financial Management
- M5: Maintenance & Facilities
- M6: Security & Access Control
- M7: Communications
- M8: Reporting & Analytics
- M9: Clubhouse & Amenities
- M10: Compliance & Audit
- M11: Integration Hub
- M12: System Administration

**Actions:**
- READ - View/read access
- WRITE - Create/edit access
- DELETE - Delete access
- ADMIN - Administrative access

**Pre-built Roles:**
```
SUPER_ADMIN     - All permissions (M1-M12)
ADMIN           - All except M12 system config
PROPERTY_MANAGER - M1-M5, M9 (read, write)
STAFF           - M1, M7 (read, write), M2-M3 (read)
GUEST           - M1-M2 (read only)
```

**Create a Custom Role:**
1. Click "Create Role" button
2. Enter role name and description
3. Use permission matrix to select permissions
4. Click "Create Role"

### 3. Feature Flags (`/admin/feature-flags`)

**Features:**
- Toggle features on/off
- Gradual rollout with percentage (0-100%)
- View flag statistics
- Search and filter
- Create new feature flags

**Quick Actions:**
```typescript
// Toggle feature flag
api.admin.feature.toggle.mutate({ id: "flag_id" })

// Update rollout percentage
api.admin.feature.update.mutate({
  id: "flag_id",
  rolloutPercentage: 50
})

// Check if feature enabled (client-side)
const isEnabled = await api.admin.feature.checkFlag.query({
  key: "feature_key",
  userId: "user_id" // optional
})
```

**Rollout Strategy:**
- 0% = Disabled for all users
- 1-99% = Gradual rollout to percentage of users
- 100% = Enabled for all users

**Example Use Cases:**
- Test new UI with 10% of users
- Gradual production rollout in 25%, 50%, 75%, 100% increments
- A/B testing with specific user segments

### 4. System Settings (`/admin/settings`)

**Features:**
- Configure system parameters
- Settings grouped by category
- Secret value masking
- Track who changed what and when

**Categories:**
- General - Basic system config
- Email - Email server settings
- Security - Security policies
- Notifications - Notification settings
- Integrations - Third-party integrations
- Maintenance - Maintenance schedules

**Working with Settings:**
1. Navigate to appropriate category tab
2. Edit configuration values
3. Click "Save" button
4. Changes are applied immediately

**Secret Values:**
- Marked with "Secret" badge
- Automatically masked with dots
- Click eye icon to show/hide
- Values encrypted at rest

### 5. Admin Audit Log (`/admin/audit`)

**Features:**
- View all admin actions
- Filter by action type and admin user
- Detailed action information
- Timestamp and user tracking
- "Time ago" relative timestamps

**Tracked Actions:**
- Role creation/update/deletion
- User role assignment/revocation
- Configuration updates
- User deactivation
- Session revocation
- Feature flag changes
- Backup triggers

## Common Tasks

### Assign Admin Role to User

```typescript
// Get list of users
const users = await api.admin.user.list.query({ page: 1, limit: 20 })

// Get admin role ID
const roles = await api.admin.role.list.query()
const adminRole = roles.find(r => r.name === 'Admin')

// Assign role
await api.admin.role.assignToUser.mutate({
  userId: user.id,
  roleId: adminRole.id,
  scope: 'GLOBAL',
  grantedBy: currentUserId
})
```

### Create Role with Specific Permissions

```typescript
// Create editor role with content permissions
await api.admin.role.create.mutate({
  name: 'Editor',
  description: 'Can create and edit content',
  permissions: [
    'M1:READ', 'M1:WRITE',  // Booking read/write
    'M3:READ', 'M3:WRITE',  // Property read/write
    'M8:READ'               // Reporting read-only
  ]
})
```

### Gradual Feature Rollout

```typescript
// Step 1: Create feature flag
await api.admin.feature.create.mutate({
  key: 'new_dashboard',
  name: 'New Dashboard UI',
  description: 'Redesigned user dashboard',
  isEnabled: true,
  rolloutPercentage: 0  // Start disabled
})

// Step 2: Increase rollout gradually
// Day 1: 10%
await api.admin.feature.update.mutate({
  id: flag.id,
  rolloutPercentage: 10
})

// Day 3: 50%
await api.admin.feature.update.mutate({
  id: flag.id,
  rolloutPercentage: 50
})

// Day 5: 100%
await api.admin.feature.update.mutate({
  id: flag.id,
  rolloutPercentage: 100
})
```

### Check Feature Availability

**On Frontend:**
```typescript
const { data: isEnabled } = useQuery({
  queryKey: ['feature.checkFlag', 'new_dashboard'],
  queryFn: () => api.admin.feature.checkFlag.query({
    key: 'new_dashboard',
    userId: currentUser.id
  })
})

if (isEnabled) {
  return <NewDashboard />
} else {
  return <OldDashboard />
}
```

### Deactivate User and Revoke Access

```typescript
// Step 1: Deactivate user (revokes all sessions)
await api.admin.user.deactivate.mutate({ id: userId })

// Step 2: Revoke all user roles
const userRoles = await api.admin.role.getUserRoles.query({ userId })
for (const role of userRoles) {
  await api.admin.role.revokeFromUser.mutate({
    userId,
    roleId: role.roleId
  })
}
```

### Monitor System Health

**Programmatically:**
```typescript
const { data: metrics } = useQuery({
  queryKey: ['admin.health.getMetrics'],
  queryFn: () => api.admin.health.getMetrics.query(),
  refetchInterval: 30000  // Every 30 seconds
})

if (metrics.health.dbStatus !== 'healthy') {
  alert('Database connection issue!')
}

if (metrics.health.memoryPercentage > 85) {
  alert('High memory usage!')
}
```

## Permission Checking in Code

**Check permission before action:**
```typescript
const hasPermission = await api.admin.role.checkPermission.query({
  userId: currentUser.id,
  module: 'M1',  // Booking module
  action: 'WRITE'
})

if (!hasPermission) {
  throw new Error('Insufficient permissions')
}
```

## System Configuration Management

**Get configuration:**
```typescript
const emailConfig = await api.admin.config.get.query({
  key: 'email_server_url'
})
```

**Update configuration:**
```typescript
await api.admin.config.set.mutate({
  key: 'email_server_url',
  value: { url: 'smtp.example.com', port: 587 },
  category: 'Email',
  description: 'Primary email server',
  isSecret: false
})
```

**List all configs by category:**
```typescript
const emailConfigs = await api.admin.config.getByCategory.query({
  category: 'Email'
})
```

## Protection & Security

### Admin Procedures
All admin endpoints are protected by `adminProcedure` which verifies:
- User is authenticated
- User has admin role

### Role Hierarchy
Higher roles inherit lower role permissions:
1. SUPER_ADMIN (highest)
2. ADMIN
3. PROPERTY_MANAGER
4. STAFF
5. GUEST (lowest)

### Audit Trail
Every admin action is logged with:
- Timestamp
- Admin user
- Action type
- Affected entity
- Before/after values (for updates)

## Best Practices

1. **Role Management**
   - Create specific roles for different teams
   - Use scoped assignments for multi-property setups
   - Regularly audit role usage
   - Document role purposes

2. **Feature Flags**
   - Use descriptive keys (e.g., `new_dashboard_v2`)
   - Always test with small rollout percentage first
   - Monitor metrics during gradual rollout
   - Document flag purpose and timeline

3. **Configuration**
   - Use meaningful keys with prefixes (e.g., `email_` prefix for email configs)
   - Mark sensitive values as secret
   - Document configuration purpose
   - Test configuration changes in staging first

4. **User Management**
   - Regularly audit active sessions
   - Revoke sessions when changing passwords
   - Document access level justifications
   - Review user access quarterly

5. **System Health**
   - Monitor memory usage trends
   - Check database connectivity regularly
   - Keep backup schedule current
   - Set alerts for anomalies

## Troubleshooting

### User Cannot Access Feature
1. Check user's assigned roles: `/admin/users` → select user
2. Check role permissions: `/admin/roles` → select role
3. Verify permission includes required module:action
4. Check for scoped assignments if using PROPERTY scope

### Feature Flag Not Working
1. Check if flag is enabled: `/admin/feature-flags`
2. Check rollout percentage matches user population
3. Verify flag key matches code implementation
4. Check for feature flag conditions

### Configuration Not Applied
1. Verify configuration key is correct
2. Check configuration value format
3. Confirm save was successful (no error)
4. May require application restart for some settings

## Support

For issues or questions about Module M12, refer to:
- API documentation in `admin.ts` router
- Service documentation in `admin.service.ts` and `rbac.service.ts`
- Component storybook for UI components
- Audit log for action history

---

**Last Updated**: 2026-03-23
