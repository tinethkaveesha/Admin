# Study Planner - Admin Dashboard

Comprehensive Admin Dashboard for the Study-Planner web application with Firebase Firestore integration, user management, activity logging, and analytics visualization.

## 🎯 Features

### 1. **User Management**
- Display all users in a responsive table
- View user details (username, email, status, creation date, last active)
- Search users by username or email
- Edit user information (username, email, status, role)
- Disable/Enable user accounts
- Delete users and their associated data
- Reset user study data (sessions and tasks)

### 2. **Activity Logging**
- View comprehensive activity logs
- Filter activities by type or date
- Track all user and admin actions
- Immutable audit trail
- Real-time activity updates

### 3. **Analytics Dashboard**
- Total users count and status breakdown
- Active vs. disabled user statistics
- Study session tracking and trends
- User growth visualization
- Feature usage analytics
- Revenue performance metrics
- Marketing performance indicators

### 4. **Security Features**
- Admin-only authentication enforcement
- Firestore security rules for data protection
- No raw password exposure
- Secure CRUD operations
- Activity logging for audit trail
- XSS protection through HTML escaping
- Field-level access control

### 5. **Responsive Design**
- Mobile-first design
- Adaptive layouts for all screen sizes
- Touch-friendly navigation
- Optimized for desktop and tablet viewing

### 6. **Charts & Visualizations**
- Chart.js integration for data visualization
- User activity distribution (doughnut chart)
- Study session trends (line chart)
- Revenue performance (bar chart)
- User growth trends (area chart)
- Feature usage radar chart

## 📁 Project Structure

```
Admin/
├── index.html                 # Main dashboard HTML
├── css/
│   └── styles.css            # Responsive styling
├── js/
│   ├── firebase-config.js    # Firebase setup & authentication
│   ├── firestore-crud.js     # Database CRUD operations
│   ├── chart-utils.js        # Chart.js utilities
│   └── app.js                # Main application logic
└── docs/
    └── firebase-rules.txt    # Firestore security rules
```

## 🚀 Setup Instructions

### Prerequisites
- Firebase project set up
- Firestore database created
- Firebase Authentication enabled
- Node.js or similar for local testing (optional)

### Step 1: Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Get your Firebase credentials:
   - Go to Project Settings > General
   - Copy the Firebase config object

4. Update `js/firebase-config.js`:
   ```javascript
   const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
       projectId: "YOUR_PROJECT_ID",
       storageBucket: "YOUR_PROJECT_ID.appspot.com",
       messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
       appId: "YOUR_APP_ID"
   };
   ```

### Step 2: Set Up Firestore Security Rules

1. In Firebase Console, go to Firestore Database > Rules
2. Copy the contents from `docs/firebase-rules.txt`
3. Replace the existing rules and publish

### Step 3: Create Admin User

1. In Firestore, create a new document in the `users` collection:
   ```
   Document ID: [Your User UID from Firebase Auth]
   {
       username: "Admin",
       email: "admin@studyplanner.com",
       role: "admin",
       isAdmin: true,
       status: "active",
       createdAt: [current timestamp]
   }
   ```

### Step 4: Deploy

**Option A: Firebase Hosting**
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Choose your Firebase project
# Link your project folder
firebase deploy
```

**Option B: Any Web Server**
- Upload all files to your web server
- Ensure HTTPS is enabled
- Access via your domain

### Step 5: Create Test Users (Optional)

Use Firebase Authentication to create test users:
1. Firebase Console > Authentication > Users
2. Add test users
3. Create corresponding documents in `users` collection

## 📋 Firestore Database Schema

### Users Collection (`/users/{userId}`)
```javascript
{
  username: string,
  email: string,
  displayName: string,
  status: "active" | "disabled",
  role: "user" | "admin",
  isAdmin: boolean,
  createdAt: timestamp,
  updatedAt: timestamp,
  lastActive: timestamp
}
```

### Study Sessions Collection (`/studySessions/{sessionId}`)
```javascript
{
  userId: string,
  subject: string,
  startTime: string (ISO),
  endTime: string (ISO),
  duration: number (minutes),
  notes: string,
  createdAt: timestamp
}
```

### Tasks Collection (`/tasks/{taskId}`)
```javascript
{
  userId: string,
  title: string,
  description: string,
  deadline: string (ISO),
  status: "pending" | "completed",
  priority: "low" | "medium" | "high",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Activity Logs Collection (`/activityLogs/{logId}`)
```javascript
{
  userId: string (admin),
  targetUserId: string (optional, if user-specific),
  type: string,
  description: string,
  details: object,
  createdAt: string (ISO),
  timestamp: server timestamp
}
```

### Analytics Collection (`/analytics/{documentId}`)
```javascript
{
  monthlyRevenue: number,
  conversionRate: number,
  userRetention: number,
  updatedAt: timestamp
}
```

## 🔐 Security Best Practices

### 1. Authentication
- Uses Firebase Authentication with custom claims
- Admin role verified on every admin operation
- Session management handled by Firebase

### 2. Authorization
- Firestore Security Rules enforce role-based access
- Admin-only operations throw errors if not authorized
- Server-side validation on all CRUD operations

### 3. Data Protection
- No raw passwords stored or transmitted
- Password authentication delegated to Firebase Auth
- Sensitive fields (password, passwordHash) blocked by rules
- Activity logs maintained for audit trail

### 4. Frontend Security
- XSS prevention through HTML escaping
- CSRF tokens (implementation recommended)
- Input validation on all forms
- No sensitive data in localStorage without encryption

### 5. Network Security
- HTTPS required (Firebase enforces this)
- API key restrictions optional but recommended
- Firebase security rules as primary defense

## 📊 Usage Guide

### Managing Users

**View Users**
1. Click "Users" in sidebar
2. Scroll through paginated list
3. Use search to find specific users

**Edit User**
1. Click "Edit" button on user row
2. Modify username, email, status, or role
3. Click "Save Changes"
4. Activity logged automatically

**Disable Account**
1. Click "Edit" on user
2. Change status to "Disabled"
3. Save changes

**Reset User Data**
1. Click "Reset" button on user row
2. Confirm in modal
3. All study sessions and tasks deleted
4. User account remains active

**Delete User**
1. Click "Delete" button on user row
2. Confirm deletion in modal
3. User and all associated data permanently deleted

### Viewing Activities

**Filter Activities**
1. Click "Activity Logs" in sidebar
2. Use "Activity Type" dropdown to filter
3. Use date picker to filter by date
4. Navigate through pages

### Analyzing Data

**Dashboard Metrics**
- Total users, active users, disabled accounts, total sessions displayed as cards
- Real-time statistics updated on refresh

**Charts**
- User activity distribution (pie chart)
- Study session trends (line chart over 7 days)
- Revenue performance (bar chart)
- User growth (area chart over 12 months)
- Feature usage (radar chart)

## 🛠️ Modular Functions Reference

### Firebase Configuration (`firebase-config.js`)
```javascript
checkAdminAccess()          // Verify current user is admin
getCurrentUserUID()         // Get current user ID
getCurrentUserEmail()       // Get current user email
logoutUser()               // Sign out user
getSecureTimestamp()       // Get server timestamp
```

### Firestore CRUD (`firestore-crud.js`)
```javascript
// User Operations
fetchUsers(pageNumber)                    // Get paginated users
searchUsers(query, pageNumber)            // Search users
getUserById(userId)                       // Get single user
updateUser(userId, updates)               // Update user
toggleUserStatus(userId, status)          // Enable/disable account
deleteUser(userId)                        // Delete user
resetUserData(userId)                     // Clear user's study data

// Activity Operations
logActivity(activityData)                 // Log admin action
fetchActivityLogs(pageNumber, type, date) // Get filtered activities
getUserSessions(userId)                   // Get user's sessions

// Analytics Operations
getAnalyticsData()                        // Get dashboard stats
getUserGrowthData()                       // Get growth trends
getFeatureUsageData()                     // Get feature stats
```

### Chart Utilities (`chart-utils.js`)
```javascript
initializeCharts()                // Initialize all charts
renderUserActivityChart()         // Doughnut chart
renderSessionTrendsChart()        // Line chart
renderRevenueChart()              // Bar chart
renderUserGrowthChart()           // Area chart
renderFeatureUsageChart()         // Radar chart
destroyAllCharts()                // Cleanup charts
```

### Application Logic (`app.js`)
```javascript
initializeDashboard()             // Main initialization
setupEventListeners()             // Attach event handlers
loadDashboardData()               // Load dashboard stats
loadUsers()                       // Render users table
loadActivityLogs()                // Render activity logs
openEditUserModal(userId)         // Show edit window
handleConfirmDelete()             // Process deletion
showToast(message, type)          // Show notifications
```

## 📱 Responsive Breakpoints

- **Desktop**: 1024px and above
- **Tablet**: 768px - 1023px
- **Mobile**: Below 768px
- **Small Mobile**: Below 480px

## 🔄 Real-time Updates

The dashboard includes:
- Auto-refresh every 60 seconds (configurable)
- Manual refresh button in header
- Last updated timestamp display
- Real-time activity logging

## 🎨 UI Components

- **Sidebar Navigation**: Fixed sidebar with active state
- **Stat Cards**: Quick metrics display
- **Data Tables**: Paginated, sortable user list
- **Activity Display**: Timestamped activity feed
- **Charts**: Interactive Chart.js visualizations
- **Modals**: Edit, delete, reset confirmation dialogs
- **Toast Notifications**: Success, error, info messages
- **Pagination**: Navigation through large datasets

## 🐛 Troubleshooting

### Authentication Issues
- Verify Firebase credentials in `firebase-config.js`
- Check that admin user exists in Firestore
- Ensure Firebase Authentication is enabled

### Database Errors
- Check Firestore security rules are applied
- Verify collection paths match expected structure
- Check Firebase quota and limits

### Chart Display Issues
- Ensure Chart.js CDN is accessible
- Check browser console for errors
- Verify canvas elements exist in HTML

### Dashboard Not Loading
- Check browser console for JavaScript errors
- Verify all script files are accessible
- Clear browser cache and reload
- Check network requests in DevTools

## 📈 Performance Optimization

### For Large User Bases
1. Implement pagination (already included)
2. Add Firestore indexes for filtered queries
3. Consider caching with service workers
4. Enable Firestore offline persistence

### For Large Activity Logs
1. Archive old logs to separate collection
2. Implement log retention policies
3. Use cloud functions for batch operations

## 🔗 Integration with Main App

### Necessary Collections
Make sure your main Study Planner app creates these collections:
- `users` - User profiles
- `studySessions` - Study session records
- `tasks` - User tasks/planner items
- `activityLogs` - Activity records (optional, can be admin-only)

### Activity Logging
Call this function from your main app:
```javascript
logActivity({
    type: 'activity_type',
    userId: currentUserUID,
    description: 'User action description',
    details: { /* additional data */ }
});
```

## 📝 License

This project is part of the Study Planner application.

## 🤝 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review Firestore rules and permissions
3. Check Firebase Console logs
4. Test with Firebase Emulator Suite

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules Guide](https://firebase.google.com/docs/firestore/security/start)
- [Chart.js Documentation](https://www.chartjs.org/docs/latest/)
- [Firebase Best Practices](https://firebase.google.com/docs/rules/best-practices)
