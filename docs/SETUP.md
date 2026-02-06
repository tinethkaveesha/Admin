# Firebase Configuration & Environment Guide

## 📋 Table of Contents
1. [Firebase Project Setup](#firebase-project-setup)
2. [Firestore Configuration](#firestore-configuration)
3. [Authentication Setup](#authentication-setup)
4. [Environment Variables](#environment-variables)
5. [Database Schema](#database-schema)
6. [Security Rules Deployment](#security-rules-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Firebase Project Setup

### Create Firebase Project

#### Step 1: Go to Firebase Console
- Visit: https://console.firebase.google.com/
- Click "Create a project"

#### Step 2: Project Configuration
```
Project Name:    Study Planner Admin
Region:          Choose closest to your users
Google Analytics: Optional (recommended for tracking)
```

#### Step 3: Get Firebase Credentials

1. Click your project
2. Click settings icon ⚙️ → "Project Settings"
3. Scroll to "Your apps"
4. Click "Add app" → Select "Web" (</>)
5. Register app name: "Admin Dashboard"
6. Copy the entire config object:

```javascript
const firebaseConfig = {
  apiKey: "xxxxx",
  authDomain: "xxxxx.firebaseapp.com",
  projectId: "xxxxx",
  storageBucket: "xxxxx.appspot.com",
  messagingSenderId: "xxxxx",
  appId: "xxxxx"
};
```

7. Paste in `js/firebase-config.js`

---

## Firestore Configuration

### Enable Firestore Database

#### Step 1: Create Database
1. Firebase Console → Select your project
2. Left sidebar → "Firestore Database"
3. Click "Create Database"

#### Step 2: Choose Mode
```
Development Mode:
- Open read/write for testing
- Use this for development ONLY

Production Mode:
- Locked by default
- Configure security rules first
- Use for production
```

For this setup, start with **Development Mode**, then move to **Production Mode**.

#### Step 3: Select Region
- US: us-central1 (default, lowest latency for US)
- EU: europe-west1 (GDPR compliance)
- Asia: asia-southeast1

**Choice**: Select region closest to your primary user base.

#### Step 4: Create Collections

Create the following collections in Firestore:

##### 1. Users Collection
```
Collection: users
Document ID Type: Automatic or UID from Auth

Sample Doc:
{
  username: "John Doe",
  email: "john@example.com",
  role: "user" or "admin",
  isAdmin: false,
  status: "active" or "disabled",
  displayName: "John",
  createdAt: Timestamp(2024-02-03 00:00:00),
  updatedAt: Timestamp(2024-02-03 00:00:00),
  lastActive: Timestamp(2024-02-03 10:30:00)
}
```

##### 2. Study Sessions Collection
```
Collection: studySessions

Sample Doc:
{
  userId: "uid_from_auth",
  subject: "Mathematics",
  startTime: "2024-02-03T09:00:00Z",
  endTime: "2024-02-03T10:30:00Z",
  duration: 90,
  notes: "Studied calculus",
  createdAt: Timestamp(2024-02-03 10:30:00)
}
```

##### 3. Tasks Collection
```
Collection: tasks

Sample Doc:
{
  userId: "uid_from_auth",
  title: "Complete Math Assignment",
  description: "Chapter 5 exercises",
  deadline: "2024-02-10T23:59:59Z",
  status: "pending" or "completed",
  priority: "high",
  createdAt: Timestamp(2024-02-03 09:00:00),
  updatedAt: Timestamp(2024-02-03 09:00:00)
}
```

##### 4. Activity Logs Collection
```
Collection: activityLogs

Sample Doc:
{
  userId: "admin_uid",
  targetUserId: "user_uid",
  type: "user_updated",
  description: "Updated user status to active",
  details: { newStatus: "active" },
  createdAt: "2024-02-03T11:00:00Z",
  timestamp: FieldValue.serverTimestamp()
}
```

##### 5. Analytics Collection
```
Collection: analytics
Document ID: revenue

Sample Doc:
{
  monthlyRevenue: 5200,
  conversionRate: 3.5,
  userRetention: 65,
  updatedAt: Timestamp(2024-02-03 00:00:00)
}
```

---

## Authentication Setup

### Enable Email/Password Authentication

#### Step 1: Configure Auth
1. Firebase Console → "Authentication"
2. Click "Get started"
3. Click "Email/Password"
4. Enable "Email/Password" 
5. Optional: Enable "Email link (passwordless sign-in)"
6. Click "Save"

#### Step 2: Create Admin User

**Via Firebase Console:**
1. Authentication tab → "Users"
2. Click "Add user"
3. Email: `admin@studyplanner.com`
4. Password: `SecureAdminPassword123!`
5. Click "Add user"
6. Copy the User UID

**Via Code (Frontend):**
```javascript
firebase.auth().createUserWithEmailAndPassword(
    "admin@studyplanner.com",
    "SecureAdminPassword123!"
).then((userCredential) => {
    console.log("Admin created:", userCredential.user.uid);
});
```

#### Step 3: Create Admin Document in Firestore

After getting the UID from step 2:

1. Go to Firestore Database
2. Click "users" collection
3. Click "Add document"
4. Document ID: [Paste the UID from above]
5. Add fields:

```
username: "Admin"
email: "admin@studyplanner.com"
role: "admin"
isAdmin: true (set as boolean)
status: "active"
createdAt: [Set to server timestamp or current date]
updatedAt: [Set to server timestamp or current date]
displayName: "Administrator"
```

### Optional: Enable Other Auth Methods

**Google Sign-in:**
1. Authentication → Sign-in method
2. Google → Enable
3. Add support email
4. Save

**GitHub Sign-in:**
1. Authentication → Sign-in method
2. GitHub → Enable
3. Provide OAuth credentials
4. Save

---

## Environment Variables

### For Production Deployment

Create a `.env` file (if using build process) or environment configuration:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=xxxxx
VITE_FIREBASE_AUTH_DOMAIN=xxxxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=xxxxx
VITE_FIREBASE_STORAGE_BUCKET=xxxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=xxxxx
VITE_FIREBASE_APP_ID=xxxxx

# Admin Panel Settings
VITE_ADMIN_EMAIL=admin@studyplanner.com
VITE_APP_NAME=Study Planner
VITE_APP_VERSION=1.0.0

# API Settings
VITE_API_BASE_URL=https://yourapi.com
VITE_API_TIMEOUT=30000

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_NOTIFICATIONS=false
VITE_ENABLE_EXPORTS=true
```

### Load Environment in firebase-config.js

**For Vite/Build Process:**
```javascript
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};
```

**For Webpack:**
```javascript
const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    // ... etc
};
```

---

## Database Schema

### Detailed Field Specifications

#### Users Collection
| Field | Type | Description |
|-------|------|-------------|
| username | String | Unique user display name |
| email | String | User email address |
| role | String | "user", "admin", "moderator" |
| isAdmin | Boolean | Admin privilege flag |
| status | String | "active", "disabled", "pending" |
| displayName | String | Full name |
| createdAt | Timestamp | Account creation date |
| updatedAt | Timestamp | Last profile update |
| lastActive | Timestamp | Last login/activity |
| profilePicture | String | URL to profile image (optional) |
| preferences | Map | User preferences (optional) |

#### Study Sessions Collection
| Field | Type | Description |
|-------|------|-------------|
| userId | String | Reference to users collection |
| subject | String | Subject studied |
| startTime | String | ISO 8601 timestamp |
| endTime | String | ISO 8601 timestamp |
| duration | Number | Minutes studied |
| notes | String | Study notes |
| focusLevel | Number | 1-10 scale (optional) |
| createdAt | Timestamp | Record creation time |

#### Tasks Collection
| Field | Type | Description |
|-------|------|-------------|
| userId | String | Reference to users collection |
| title | String | Task title |
| description | String | Detailed description |
| deadline | String | ISO 8601 deadline |
| status | String | "pending", "completed", "cancelled" |
| priority | String | "low", "medium", "high" |
| tags | Array | Task categories |
| createdAt | Timestamp | Task creation |
| updatedAt | Timestamp | Last modification |
| completedAt | Timestamp | Completion time (optional) |

#### Activity Logs Collection
| Field | Type | Description |
|-------|------|-------------|
| userId | String | Admin user ID |
| targetUserId | String | Affected user (if applicable) |
| type | String | Activity type string |
| description | String | Human-readable description |
| details | Map | Additional context data |
| ipAddress | String | Request IP (optional) |
| createdAt | String | ISO timestamp |
| timestamp | Timestamp | Server timestamp |

---

## Security Rules Deployment

### Step 1: Prepare Rules
1. Copy entire content from `docs/firebase-rules.txt`
2. Review the rules
3. Customize if needed

### Step 2: Deploy Rules

**In Firebase Console:**
1. Firestore Database → Rules tab
2. Delete existing test rules
3. Paste production rules
4. Click "Publish"
5. Confirm changes

**Via Firebase CLI:**
```bash
firebase login
firebase deploy --only firestore:rules
```

### Step 3: Test Rules
1. Firestore Console → Rules tab → "Rules playground"
2. Test read access as different users
3. Verify admin can read all
4. Verify users can't access others' data

---

## Troubleshooting

### Issue: "Permission denied" error

**Check:**
1. Are security rules applied correctly?
2. Is user authenticated?
3. Does user have admin role?

**Solution:**
```javascript
// Debug: Check user auth
auth.onAuthStateChanged(user => {
    if (user) {
        console.log("User UID:", user.uid);
        // Check Firestore document
        db.collection('users').doc(user.uid).get()
            .then(doc => console.log(doc.data()));
    }
});
```

### Issue: Collections not found

**Check:**
1. Did you create the collections?
2. Are collection names spelled correctly (case-sensitive)?

**Solution:**
- Manually create each collection in Firebase Console
- Verify collection names match code exactly

### Issue: Authentication fails

**Check:**
1. Is Firebase configured correctly?
2. Are API keys correct?
3. Is auth method enabled?

**Solution:**
```javascript
// Test Firebase init
try {
    console.log("Firebase initialized:", app);
    console.log("Auth:", auth);
    console.log("Firestore:", db);
} catch (e) {
    console.error("Firebase error:", e);
}
```

### Issue: Can't login

**Check:**
1. Does admin user exist?
2. Is password correct?
3. Is user document in Firestore?

**Solution:**
1. Create new admin user in Firebase Auth
2. Create corresponding document in users collection
3. Test login with correct credentials

---

## Production Checklist

- [ ] Switch from Development to Production mode
- [ ] Deploy security rules
- [ ] Create backup retention policy
- [ ] Enable monitoring and alerts
- [ ] Set API key restrictions
- [ ] Configure CORS properly
- [ ] Test all security rules
- [ ] Set up admin notification alerts
- [ ] Enable Firestore automatic backups
- [ ] Document all configurations
- [ ] Train admin team on dashboard
- [ ] Set up incident response process

---

For more information, see main [README.md](README.md)
