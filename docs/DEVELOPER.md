# Admin Dashboard - Developer Guide

## 📚 API Reference & Extension Guide

This guide covers how to extend, customize, and maintain the Admin Dashboard.

---

## Table of Contents

1. [Project Architecture](#project-architecture)
2. [API Reference](#api-reference)
3. [Adding New Features](#adding-new-features)
4. [Modifying Database Schema](#modifying-database-schema)
5. [Testing Guide](#testing-guide)
6. [Performance Optimization](#performance-optimization)
7. [Deployment Guide](#deployment-guide)

---

## Project Architecture

### File Structure Overview

```
Admin/
├── index.html                    # Main HTML structure
│   ├── Navigation sidebar
│   ├── Dashboard section
│   ├── Users management section
│   ├── Activity logs section
│   ├── Analytics section
│   └── Modals (Edit, Delete, Reset)
│
├── css/
│   └── styles.css               # Responsive styling
│       ├── Global styles
│       ├── Sidebar styles
│       ├── Main content styles
│       ├── Tables and forms
│       ├── Charts
│       ├── Modals
│       └── Responsive breakpoints
│
├── js/
│   ├── firebase-config.js       # Firebase initialization
│   │   ├── Firebase setup
│   │   ├── Auth persistence
│   │   ├── Admin verification
│   │   └── User utilities
│   │
│   ├── firestore-crud.js        # Database operations
│   │   ├── User CRUD operations
│   │   ├── Activity logging
│   │   ├── Analytics data
│   │   └── Pagination helpers
│   │
│   ├── chart-utils.js           # Chart.js utilities
│   │   ├── Chart initialization
│   │   ├── Dashboard charts
│   │   ├── Analytics charts
│   │   └── Chart destruction
│   │
│   └── app.js                   # Main application logic
│       ├── Dashboard initialization
│       ├── Event listeners
│       ├── Section navigation
│       ├── Data loading
│       ├── UI interactions
│       └── Utility functions
│
└── docs/
    ├── firebase-rules.txt       # Security rules
    ├── SETUP.md                 # Setup guide
    ├── DEVELOPER.md             # This file
    └── API-REFERENCE.md         # API docs
```

### Data Flow

```
User Action (Click, Input)
    ↓
Event Listener (app.js)
    ↓
Validation/Processing
    ↓
Database Operation (firestore-crud.js)
    ↓
Firestore Rules Check
    ↓
Database Update/Read
    ↓
Response Handler
    ↓
UI Update/Chart Refresh
    ↓
Toast Notification
```

---

## API Reference

### Firebase Config Module (`firebase-config.js`)

#### `checkAdminAccess()`
Check if current user is an admin.

```javascript
async function checkAdminAccess()

Returns: Promise<{granted: boolean, user: FirebaseUser|null}>

Example:
const result = await checkAdminAccess();
if (result.granted) {
    console.log("Admin:", result.user.email);
}
```

#### `getCurrentUserUID()`
Get current user's unique ID.

```javascript
function getCurrentUserUID()

Returns: string|null

Example:
const uid = getCurrentUserUID();
```

#### `getCurrentUserEmail()`
Get current user's email.

```javascript
function getCurrentUserEmail()

Returns: string|null

Example:
const email = getCurrentUserEmail();
```

#### `logoutUser()`
Sign out current user.

```javascript
async function logoutUser()

Returns: Promise<boolean>

Example:
const success = await logoutUser();
if (success) console.log("Logged out");
```

### Firestore CRUD Module (`firestore-crud.js`)

#### User Operations

##### `fetchUsers(pageNumber)`
Get paginated list of users.

```javascript
async function fetchUsers(pageNumber = 1)

Parameters:
  pageNumber (number): Page to fetch

Returns: Promise<{
  users: Array<User>,
  currentPage: number,
  totalPages: number,
  totalCount: number,
  hasNextPage: boolean,
  hasPrevPage: boolean
}>

Example:
const result = await fetchUsers(1);
result.users.forEach(user => console.log(user.username));
```

##### `searchUsers(query, pageNumber)`
Search users by name or email.

```javascript
async function searchUsers(query, pageNumber = 1)

Parameters:
  query (string): Search term
  pageNumber (number): Page number

Returns: Promise<SearchResult>

Example:
const results = await searchUsers("john", 1);
```

##### `getUserById(userId)`
Get single user details.

```javascript
async function getUserById(userId)

Parameters:
  userId (string): User's Firestore document ID

Returns: Promise<User>

Throws: Error if user not found

Example:
const user = await getUserById("uid123");
console.log(user.email);
```

##### `updateUser(userId, updates)`
Update user information.

```javascript
async function updateUser(userId, updates)

Parameters:
  userId (string): User ID
  updates (object): Fields to update
    - username: string
    - email: string
    - status: "active"|"disabled"
    - role: string

Returns: Promise<{success: boolean, message: string}>

Example:
await updateUser("uid123", {
    username: "New Name",
    status: "disabled"
});
```

##### `toggleUserStatus(userId, status)`
Enable or disable user account.

```javascript
async function toggleUserStatus(userId, status)

Parameters:
  userId (string): User ID
  status (string): "active" or "disabled"

Returns: Promise<{success: boolean, message: string}>

Example:
await toggleUserStatus("uid123", "disabled");
```

##### `deleteUser(userId)`
Permanently delete user and all data.

```javascript
async function deleteUser(userId)

Parameters:
  userId (string): User ID

Returns: Promise<{success: boolean, message: string}>

Deletes:
  - User document
  - All study sessions
  - All tasks
  - Activity logs

Example:
await deleteUser("uid123");
```

##### `resetUserData(userId)`
Clear all study sessions and tasks.

```javascript
async function resetUserData(userId)

Parameters:
  userId (string): User ID

Returns: Promise<{success: boolean, message: string}>

Example:
await resetUserData("uid123");
```

#### Activity Operations

##### `logActivity(activityData)`
Log an admin action.

```javascript
async function logActivity(activityData)

Parameters:
  activityData (object):
    - type: string (activity type)
    - userId: string (admin performing action)
    - targetUserId: string (affected user, optional)
    - description: string
    - details: object (additional info)

Returns: Promise<boolean>

Example:
await logActivity({
    type: 'user_updated',
    userId: getCurrentUserUID(),
    targetUserId: 'uid123',
    description: 'Updated user email',
    details: { email: 'newemail@test.com' }
});
```

##### `fetchActivityLogs(pageNumber, filterType, filterDate)`
Get activity logs with filters.

```javascript
async function fetchActivityLogs(pageNumber = 1, filterType = null, filterDate = null)

Parameters:
  pageNumber (number): Page to fetch
  filterType (string|null): Filter by activity type
  filterDate (string|null): Filter by date (YYYY-MM-DD)

Returns: Promise<{
  activities: Array<Activity>,
  currentPage: number,
  totalPages: number,
  totalCount: number,
  hasNextPage: boolean,
  hasPrevPage: boolean
}>

Example:
const logs = await fetchActivityLogs(1, 'user_updated', null);
```

#### Analytics Operations

##### `getAnalyticsData()`
Get dashboard statistics.

```javascript
async function getAnalyticsData()

Returns: Promise<{
  totalUsers: number,
  activeUsers: number,
  disabledUsers: number,
  totalSessions: number,
  monthlyRevenue: number,
  conversionRate: number,
  avgSessionDuration: number,
  userRetention: number
}>

Example:
const stats = await getAnalyticsData();
console.log("Total users:", stats.totalUsers);
```

##### `getUserGrowthData()`
Get monthly user growth.

```javascript
async function getUserGrowthData()

Returns: Promise<Array<{month: string, count: number}>>

Example:
const growth = await getUserGrowthData();
// Result: [{month: "2024-01", count: 10}, ...]
```

##### `getFeatureUsageData()`
Get feature usage statistics.

```javascript
async function getFeatureUsageData()

Returns: Promise<{
  study_session: number,
  task_created: number,
  task_updated: number,
  planner_update: number,
  user_login: number
}>
```

### Chart Utilities Module (`chart-utils.js`)

#### `initializeCharts()`
Initialize all dashboard charts.

```javascript
async function initializeCharts()

Initializes:
  - User activity distribution
  - Study session trends
  - Revenue performance
  - User growth
  - Feature usage

Example:
await initializeCharts();
```

#### `renderUserActivityChart()`
Render user activity doughnut chart.

```javascript
async function renderUserActivityChart()

Chart type: Doughnut
Data: Active, Disabled, Inactive users
```

#### `renderSessionTrendsChart()`
Render study session trends.

```javascript
async function renderSessionTrendsChart()

Chart type: Line
Data: Sessions per day (last 7 days)
```

#### `renderRevenueChart()`
Render revenue bar chart.

```javascript
async function renderRevenueChart()

Chart type: Bar
Data: Monthly revenue
```

#### `renderUserGrowthChart()`
Render user growth area chart.

```javascript
async function renderUserGrowthChart()

Chart type: Area
Data: New users per month (12 months)
```

#### `renderFeatureUsageChart()`
Render feature usage radar.

```javascript
async function renderFeatureUsageChart()

Chart type: Radar
Data: Usage count by feature
```

### Application Module (`app.js`)

#### UI Functions

##### `openModal(modalId)`
Open a modal dialog.

```javascript
function openModal(modalId)

Parameters:
  modalId (string): Modal element ID

Example:
openModal('editUserModal');
```

##### `closeModal(modalId)`
Close a modal dialog.

```javascript
function closeModal(modalId)

Parameters:
  modalId (string): Modal element ID

Example:
closeModal('editUserModal');
```

##### `showToast(message, type)`
Display notification toast.

```javascript
function showToast(message, type = 'info')

Parameters:
  message (string): Notification text
  type (string): 'success'|'error'|'warning'|'info'

Example:
showToast('User updated successfully', 'success');
```

#### Data Loading

##### `loadDashboardData()`
Load and display dashboard statistics.

```javascript
async function loadDashboardData()

Updates:
  - Stat cards
  - Dashboard charts
  - Last updated timestamp
```

##### `loadUsers()`
Load and display users table.

```javascript
async function loadUsers()

Uses: currentUserPage global variable
Updates: Users table with pagination
```

##### `loadActivityLogs()`
Load and display activity logs.

```javascript
async function loadActivityLogs()

Uses:
  - currentActivityPage
  - Activity type filter
  - Activity date filter
Updates: Activity logs container
```

---

## Adding New Features

### Example: Add User Bulk Delete

#### Step 1: Add HTML Checkbox
Edit `index.html` in users table:
```html
<th>
  <input type="checkbox" id="selectAll" />
</th>
<td>
  <input type="checkbox" class="user-checkbox" value="${user.id}" />
</td>
```

#### Step 2: Add Button
Add in section-header:
```html
<button id="bulkDeleteBtn" class="btn-danger">
  <i class="fas fa-trash"></i> Delete Selected
</button>
```

#### Step 3: Add CSS
```css
input[type="checkbox"] {
  cursor: pointer;
  width: 18px;
  height: 18px;
}
```

#### Step 4: Add JavaScript in `app.js`
```javascript
document.getElementById('bulkDeleteBtn').addEventListener('click', async () => {
    const checked = document.querySelectorAll('.user-checkbox:checked');
    if (checked.length === 0) {
        showToast('No users selected', 'warning');
        return;
    }

    if (!confirm(`Delete ${checked.length} users?`)) return;

    for (const checkbox of checked) {
        await deleteUser(checkbox.value);
    }

    showToast('Users deleted successfully', 'success');
    loadUsers();
});

document.getElementById('selectAll').addEventListener('change', (e) => {
    document.querySelectorAll('.user-checkbox').forEach(cb => {
        cb.checked = e.target.checked;
    });
});
```

### Example: Add Email Notifications

#### Step 1: Update User Creation
Modify `firestore-crud.js`:
```javascript
async function notifyAdmin(message) {
    await logActivity({
        type: 'admin_notification',
        userId: getCurrentUserUID(),
        description: message
    });
    
    // Call backend function
    const response = await fetch('/api/send-email', {
        method: 'POST',
        body: JSON.stringify({
            to: getCurrentUserEmail(),
            subject: 'Admin Alert',
            message: message
        })
    });
}
```

#### Step 2: Use in Operations
```javascript
async function deleteUser(userId) {
    // ... deletion code ...
    await notifyAdmin(`User ${userId} was deleted`);
}
```

### Example: Add User Export to CSV

#### Step 1: Add Export Button
```html
<button id="exportBtn" class="btn-primary">
  <i class="fas fa-download"></i> Export CSV
</button>
```

#### Step 2: Add Export Function in `app.js`
```javascript
function exportUsersToCSV() {
    const users = /* get current users data */;
    
    let csv = 'Username,Email,Status,Created\n';
    users.forEach(user => {
        csv += `"${user.username}","${user.email}","${user.status}","${user.createdAt}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users.csv';
    a.click();
}

document.getElementById('exportBtn').addEventListener('click', exportUsersToCSV);
```

---

## Modifying Database Schema

### Adding a New Field to Users

#### Step 1: Update Firestore Document
In your main app or manually in Firebase:
```javascript
// Add field to existing users
db.collection('users').doc(userId).update({
    newField: "value",
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
});
```

#### Step 2: Update Firestore Rules
Edit `docs/firebase-rules.txt`:
```
// In users/{userId} match block:
allow create: if ...existing conditions... &&
              request.resource.data.get('newField', '') is string;
```

#### Step 3: Update App Code
Update where needed:
- UI to display field
- Edit modal to allow changing it
- Search to filter by it

### Adding a New Collection

#### Step 1: Create Collection in Firestore
1. Firestore Console → Create Collection
2. Add document(s)

#### Step 2: Add Firestore Rules
```
match /newCollection/{docId} {
  allow read: if isAdmin();
  allow write: if isAdmin();
}
```

#### Step 3: Add CRUD Functions
```javascript
async function fetchNewCollectionData() {
    const snapshot = await db.collection('newCollection').get();
    const data = [];
    snapshot.forEach(doc => {
        data.push({id: doc.id, ...doc.data()});
    });
    return data;
}
```

#### Step 4: Add UI Elements
- New section in sidebar
- HTML section for displaying data
- Event listeners

---

## Testing Guide

### Manual Testing Checklist

- [ ] Admin login works
- [ ] Dashboard loads all sections
- [ ] Users table displays correctly
- [ ] User search works
- [ ] User edit saves changes
- [ ] User delete works
- [ ] Activity logs display filtered
- [ ] Charts render without errors
- [ ] All modals open/close properly
- [ ] Pagination works correctly
- [ ] Responsive design on mobile
- [ ] Toast notifications appear
- [ ] Last updated timestamp updates

### Browser Testing

Test in:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Chrome

### Performance Testing

```javascript
// Add to app.js to measure load times
console.time('loadDashboardData');
await loadDashboardData();
console.timeEnd('loadDashboardData');
```

### Security Testing

- [ ] Try accessing without login
- [ ] Try accessing with non-admin user
- [ ] Test SQL injection in search
- [ ] Test XSS in user data
- [ ] Verify passwords never logged
- [ ] Check network requests (DevTools)

---

## Performance Optimization

### Database Queries

```javascript
// Good: Single query with limit
const users = await db.collection('users')
    .limit(10)
    .get();

// Avoid: Fetching all data
const users = await db.collection('users').get();
```

### Chart Optimization

```javascript
// Destroy and recreate only updated chart
if (charts.userActivity) {
    charts.userActivity.destroy();
}
charts.userActivity = new Chart(...);
```

### Caching

```javascript
let cachedUsers = null;
let cacheTime = null;

async function getCachedUsers(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedUsers && (now - cacheTime) < 60000) {
        return cachedUsers;
    }
    
    cachedUsers = await fetchUsers(1);
    cacheTime = now;
    return cachedUsers;
}
```

---

## Deployment Guide

### Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize
firebase init hosting

# Deploy
firebase deploy --only hosting

# Check deployment
firebase open hosting:site
```

### Custom Server

1. Copy all files to server
2. Ensure HTTPS enabled
3. Set correct MIME types for JS/CSS
4. Configure CORS if needed
5. Test all functionality

### Environment-Specific Configuration

```javascript
// firebase-config.js
const environment = window.location.hostname;
const configs = {
    'localhost': {...dev config...},
    'dev.example.com': {...staging config...},
    'admin.example.com': {...production config...}
};

const firebaseConfig = configs[environment];
```

---

## Debugging Tips

### Enable Debug Logging
```javascript
// In app.js
const DEBUG = true;
function debug(...args) {
    if (DEBUG) console.log('[DEBUG]', ...args);
}
```

### Firestore Query Debugging
```javascript
// In console
db.collection('users').get().then(snap => {
    console.log('Total docs:', snap.size);
    snap.forEach(doc => console.log(doc.id, doc.data()));
});
```

### Chart Debugging
```javascript
console.log('Chart data:', charts.userActivity.data);
console.log('Chart options:', charts.userActivity.options);
```

---

For support and issues, refer to main [README.md](../README.md)
