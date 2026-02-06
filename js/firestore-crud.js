/**
 * Firestore CRUD Operations Module
 * Secure database operations for user management and activity logging
 */

const ITEMS_PER_PAGE = 10;
const ACTIVITIES_PER_PAGE = 20;

/**
 * Check if database is available
 */
function ensureDbAvailable() {
    if (typeof db === 'undefined' || db === null) {
        throw new Error('Database not initialized. Firebase may still be loading.');
    }
    return db;
}

/**
 * ==========================================
 * USER MANAGEMENT OPERATIONS
 * ==========================================
 */

/**
 * Fetch all users with pagination
 */
async function fetchUsers(pageNumber = 1) {
    try {
        const database = ensureDbAvailable();
        let query = database.collection('users')
            .where('role', '!=', 'admin') // Exclude admin accounts from user list
            .orderBy('role')
            .orderBy('createdAt', 'desc');

        // Get total count
        const countSnapshot = await query.get();
        const totalCount = countSnapshot.size;

        // Fetch paginated data
        const startAt = (pageNumber - 1) * ITEMS_PER_PAGE;
        const usersSnapshot = await query
            .limit(ITEMS_PER_PAGE)
            .offset(startAt)
            .get();

        const users = [];
        usersSnapshot.forEach((doc) => {
            users.push({
                id: doc.id,
                ...doc.data()
            });
        });

        const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

        return {
            users,
            currentPage: pageNumber,
            totalPages,
            totalCount,
            hasNextPage: pageNumber < totalPages,
            hasPrevPage: pageNumber > 1
        };
    } catch (error) {
        console.error('Error fetching users:', error);
        throw error;
    }
}

/**
 * Search users by username or email
 */
async function searchUsers(query, pageNumber = 1) {
    try {
        const database = ensureDbAvailable();
        // Search by username (case-insensitive via full-text search)
        const startAt = (pageNumber - 1) * ITEMS_PER_PAGE;
        const queryLower = query.toLowerCase();

        // Firebase Firestore doesn't support case-insensitive searches natively
        // Fetch all and filter client-side for demo (in production, use Algolia or similar)
        const usersSnapshot = await database.collection('users')
            .where('role', '!=', 'admin')
            .get();

        let filteredUsers = [];
        usersSnapshot.forEach((doc) => {
            const userData = doc.data();
            const username = (userData.username || '').toLowerCase();
            const email = (userData.email || '').toLowerCase();

            if (username.includes(queryLower) || email.includes(queryLower)) {
                filteredUsers.push({
                    id: doc.id,
                    ...userData
                });
            }
        });

        const totalCount = filteredUsers.length;
        const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

        // Apply pagination
        filteredUsers = filteredUsers.slice(startAt, startAt + ITEMS_PER_PAGE);

        return {
            users: filteredUsers,
            currentPage: pageNumber,
            totalPages,
            totalCount,
            hasNextPage: pageNumber < totalPages,
            hasPrevPage: pageNumber > 1
        };
    } catch (error) {
        console.error('Error searching users:', error);
        throw error;
    }
}

/**
 * Get user by ID
 */
async function getUserById(userId) {
    try {
        const database = ensureDbAvailable();
        const userDoc = await database.collection('users').doc(userId).get();
        if (userDoc.exists) {
            return {
                id: userDoc.id,
                ...userDoc.data()
            };
        } else {
            throw new Error('User not found');
        }
    } catch (error) {
        console.error('Error fetching user:', error);
        throw error;
    }
}

/**
 * Update user information
 * Only updates non-sensitive fields: username, email status, role
 */
async function updateUser(userId, updates) {
    try {
        const database = ensureDbAvailable();
        // Sanitize updates - only allow certain fields
        const allowedFields = ['username', 'email', 'status', 'role', 'displayName'];
        const sanitizedUpdates = {};

        for (const field of allowedFields) {
            if (field in updates) {
                sanitizedUpdates[field] = updates[field];
            }
        }

        // Add update timestamp
        sanitizedUpdates['updatedAt'] = firebase.firestore.FieldValue.serverTimestamp();

        await database.collection('users').doc(userId).update(sanitizedUpdates);

        // Log this admin action
        await logActivity({
            type: 'user_updated',
            userId: getCurrentUserUID(),
            targetUserId: userId,
            description: `Updated user: ${sanitizedUpdates.username || 'N/A'}`,
            details: sanitizedUpdates
        });

        return { success: true, message: 'User updated successfully' };
    } catch (error) {
        console.error('Error updating user:', error);
        throw error;
    }
}

/**
 * Disable/Enable user account
 */
async function toggleUserStatus(userId, status) {
    try {
        const database = ensureDbAvailable();
        const validStatuses = ['active', 'disabled'];
        if (!validStatuses.includes(status)) {
            throw new Error('Invalid status');
        }

        await database.collection('users').doc(userId).update({
            status,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        // Log this admin action
        await logActivity({
            type: 'account_status_changed',
            userId: getCurrentUserUID(),
            targetUserId: userId,
            description: `Account ${status === 'active' ? 'enabled' : 'disabled'}`,
            details: { newStatus: status }
        });

        return { success: true, message: `User account ${status}` };
    } catch (error) {
        console.error('Error toggling user status:', error);
        throw error;
    }
}

/**
 * Delete user account and associated data
 */
async function deleteUser(userId) {
    try {
        const database = ensureDbAvailable();
        const batch = database.batch();

        // Delete user document
        batch.delete(database.collection('users').doc(userId));

        // Delete user study sessions
        const sessionsSnapshot = await database.collection('studySessions')
            .where('userId', '==', userId)
            .get();

        sessionsSnapshot.forEach((doc) => {
            batch.delete(doc.ref);
        });

        // Delete user tasks/planners
        const tasksSnapshot = await database.collection('tasks')
            .where('userId', '==', userId)
            .get();

        tasksSnapshot.forEach((doc) => {
            batch.delete(doc.ref);
        });

        // Delete user activity logs
        const activitiesSnapshot = await database.collection('activityLogs')
            .where('userId', '==', userId)
            .get();

        activitiesSnapshot.forEach((doc) => {
            batch.delete(doc.ref);
        });

        // Commit batch delete
        await batch.commit();

        // Log this admin action
        await logActivity({
            type: 'user_deleted',
            userId: getCurrentUserUID(),
            targetUserId: userId,
            description: `Deleted user and associated data`
        });

        return { success: true, message: 'User deleted successfully' };
    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
}

/**
 * Reset user data (all study sessions and tasks)
 */
async function resetUserData(userId) {
    try {
        const database = ensureDbAvailable();
        const batch = database.batch();

        // Delete study sessions
        const sessionsSnapshot = await database.collection('studySessions')
            .where('userId', '==', userId)
            .get();

        sessionsSnapshot.forEach((doc) => {
            batch.delete(doc.ref);
        });

        // Delete tasks
        const tasksSnapshot = await database.collection('tasks')
            .where('userId', '==', userId)
            .get();

        tasksSnapshot.forEach((doc) => {
            batch.delete(doc.ref);
        });

        await batch.commit();

        // Log this admin action
        await logActivity({
            type: 'user_data_reset',
            userId: getCurrentUserUID(),
            targetUserId: userId,
            description: 'Cleared all user study sessions and tasks'
        });

        return { success: true, message: 'User data reset successfully' };
    } catch (error) {
        console.error('Error resetting user data:', error);
        throw error;
    }
}

/**
 * ==========================================
 * ACTIVITY LOGGING OPERATIONS
 * ==========================================
 */

/**
 * Log user and admin activities
 */
async function logActivity(activityData) {
    try {
        const database = ensureDbAvailable();
        const timestamp = firebase.firestore.FieldValue.serverTimestamp();

        const activity = {
            type: activityData.type || 'unknown',
            userId: activityData.userId || getCurrentUserUID(),
            targetUserId: activityData.targetUserId || null,
            description: activityData.description || '',
            details: activityData.details || {},
            timestamp,
            createdAt: new Date().toISOString()
        };

        await database.collection('activityLogs').add(activity);
        return true;
    } catch (error) {
        console.error('Error logging activity:', error);
        return false;
    }
}

/**
 * Fetch activity logs with filters and pagination
 */
async function fetchActivityLogs(pageNumber = 1, filterType = null, filterDate = null) {
    try {
        const database = ensureDbAvailable();
        let query = database.collection('activityLogs').orderBy('createdAt', 'desc');

        let activities = [];

        // Get all activities (client-side filtering for demo)
        const snapshot = await query.get();
        const allActivities = [];

        snapshot.forEach((doc) => {
            allActivities.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Apply type filter
        if (filterType) {
            activities = allActivities.filter(a => a.type === filterType);
        } else {
            activities = allActivities;
        }

        // Apply date filter
        if (filterDate) {
            const filterDateObj = new Date(filterDate);
            activities = activities.filter(a => {
                const actDate = new Date(a.createdAt);
                return actDate.toDateString() === filterDateObj.toDateString();
            });
        }

        const totalCount = activities.length;
        const totalPages = Math.ceil(totalCount / ACTIVITIES_PER_PAGE);
        const startAt = (pageNumber - 1) * ACTIVITIES_PER_PAGE;

        activities = activities.slice(startAt, startAt + ACTIVITIES_PER_PAGE);

        return {
            activities,
            currentPage: pageNumber,
            totalPages,
            totalCount,
            hasNextPage: pageNumber < totalPages,
            hasPrevPage: pageNumber > 1
        };
    } catch (error) {
        console.error('Error fetching activities:', error);
        throw error;
    }
}

/**
 * Get user study sessions
 */
async function getUserSessions(userId) {
    try {
        const snapshot = await db.collection('studySessions')
            .where('userId', '==', userId)
            .orderBy('startTime', 'desc')
            .limit(50)
            .get();

        const sessions = [];
        snapshot.forEach((doc) => {
            sessions.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return sessions;
    } catch (error) {
        console.error('Error fetching user sessions:', error);
        throw error;
    }
}

/**
 * ==========================================
 * ANALYTICS OPERATIONS
 * ==========================================
 */

/**
 * Get dashboard analytics data
 */
async function getAnalyticsData() {
    try {
        const database = ensureDbAvailable();
        const analyticsData = {
            totalUsers: 0,
            activeUsers: 0,
            disabledUsers: 0,
            totalSessions: 0,
            monthlyRevenue: 0,
            conversionRate: 0,
            avgSessionDuration: 0,
            userRetention: 0,
            userGrowthTrend: [],
            revenueTrend: [],
            featureUsage: {}
        };

        // Get total users
        const usersSnapshot = await database.collection('users')
            .where('role', '!=', 'admin')
            .get();

        analyticsData.totalUsers = usersSnapshot.size;
        analyticsData.activeUsers = 0;
        analyticsData.disabledUsers = 0;

        usersSnapshot.forEach((doc) => {
            const user = doc.data();
            if (user.status === 'active') {
                analyticsData.activeUsers++;
            } else if (user.status === 'disabled') {
                analyticsData.disabledUsers++;
            }
        });

        // Get total sessions
        const sessionsSnapshot = await database.collection('studySessions').get();
        analyticsData.totalSessions = sessionsSnapshot.size;

        // Calculate average session duration
        let totalDuration = 0;
        sessionsSnapshot.forEach((doc) => {
            const session = doc.data();
            if (session.duration) {
                totalDuration += session.duration;
            }
        });
        analyticsData.avgSessionDuration = sessionsSnapshot.size > 0
            ? Math.round(totalDuration / sessionsSnapshot.size)
            : 0;

        // Get revenue analytics (if available in database)
        try {
            const revenueSnapshot = await database.collection('analytics')
                .doc('revenue')
                .get();

            if (revenueSnapshot.exists) {
                const revenueData = revenueSnapshot.data();
                analyticsData.monthlyRevenue = revenueData.monthlyRevenue || 0;
                analyticsData.conversionRate = revenueData.conversionRate || 0;
                analyticsData.userRetention = revenueData.userRetention || 0;
            }
        } catch (e) {
            console.warn('Revenue analytics not available');
        }

        return analyticsData;
    } catch (error) {
        console.error('Error fetching analytics data:', error);
        throw error;
    }
}

/**
 * Get user growth data for charting
 */
async function getUserGrowthData() {
    try {
        const database = ensureDbAvailable();
        const usersSnapshot = await database.collection('users')
            .where('role', '!=', 'admin')
            .orderBy('createdAt', 'desc')
            .get();

        // Group users by creation month
        const monthlyData = {};

        usersSnapshot.forEach((doc) => {
            const user = doc.data();
            if (user.createdAt) {
                const date = new Date(user.createdAt);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

                monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
            }
        });

        // Sort by month
        const sortedData = Object.keys(monthlyData).sort().slice(-12); // Last 12 months

        return sortedData.map(month => ({
            month,
            count: monthlyData[month]
        }));
    } catch (error) {
        console.error('Error fetching user growth data:', error);
        throw error;
    }
}

/**
 * Get feature usage statistics
 */
async function getFeatureUsageData() {
    try {
        const database = ensureDbAvailable();
        const activitiesSnapshot = await database.collection('activityLogs')
            .get();

        const featureUsage = {
            study_session: 0,
            task_created: 0,
            task_updated: 0,
            planner_update: 0,
            user_login: 0
        };

        activitiesSnapshot.forEach((doc) => {
            const activity = doc.data();
            if (activity.type in featureUsage) {
                featureUsage[activity.type]++;
            }
        });

        return featureUsage;
    } catch (error) {
        console.error('Error fetching feature usage data:', error);
        throw error;
    }
}

/**
 * Get revenue analytics data for charting
 */
async function getRevenueAnalytics() {
    try {
        // Mock data - in production, fetch from analytics collection
        const months = ['January', 'February', 'March', 'April', 'May', 'June'];
        const values = [12000, 15000, 18000, 22000, 25000, 28000];

        return { months, values };
    } catch (error) {
        console.error('Error fetching revenue analytics:', error);
        throw error;
    }
}

/**
 * Get user growth analytics data for charting
 */
async function getUserGrowthAnalytics() {
    try {
        const growthData = await getUserGrowthData();
        
        const months = growthData.map(d => {
            const [year, month] = d.month.split('-');
            const date = new Date(year, parseInt(month) - 1);
            return date.toLocaleString('default', { month: 'short', year: '2-digit' });
        });

        const counts = growthData.map(d => d.count);

        return { months, counts };
    } catch (error) {
        console.error('Error fetching user growth analytics:', error);
        throw error;
    }
}

/**
 * Get feature usage analytics data for charting
 */
async function getFeatureUsageAnalytics() {
    try {
        const usageData = await getFeatureUsageData();
        
        const features = Object.keys(usageData).map(f => 
            f.replace(/_/g, ' ').charAt(0).toUpperCase() + f.replace(/_/g, ' ').slice(1)
        );
        
        const usage = Object.values(usageData);

        return { features, usage };
    } catch (error) {
        console.error('Error fetching feature usage analytics:', error);
        throw error;
    }
}

/**
 * Get comprehensive analytics metrics
 */
async function getAnalyticsMetrics() {
    try {
        const database = ensureDbAvailable();
        const data = await getAnalyticsData();
        
        // Count completed tasks
        const tasksSnapshot = await database.collection('tasks').get();
        let completedTasks = 0;
        let totalTasks = 0;

        tasksSnapshot.forEach((doc) => {
            const task = doc.data();
            totalTasks++;
            if (task.status === 'completed') {
                completedTasks++;
            }
        });

        const taskCompletionRate = totalTasks > 0 
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

        // Format average session duration
        const hours = Math.floor(data.avgSessionDuration / 60);
        const minutes = data.avgSessionDuration % 60;
        const avgSessionDuration = `${hours}h ${minutes}m`;

        return {
            totalUsers: data.totalUsers,
            activeUsers: data.activeUsers,
            totalSessions: data.totalSessions,
            avgSessionDuration,
            totalEarned: Math.round(data.monthlyRevenue),
            totalTasks,
            completedTasks,
            taskCompletionRate
        };
    } catch (error) {
        console.error('Error fetching analytics metrics:', error);
        throw error;
    }
}
