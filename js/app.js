/**
 * Admin Dashboard Main Application Logic
 * Handles UI interactions, data fetching, and real-time updates
 */

// Global state
let currentUser = null;
let currentUserPage = 1;
let currentActivityPage = 1;
let selectedUserForOperations = null;

/**
 * ==========================================
 * INITIALIZATION
 * ==========================================
 */

/**
 * Initialize the admin dashboard
 */
async function initializeDashboard() {
    try {
        // Check admin access
        const accessResult = await checkAdminAccess();

        if (!accessResult.granted) {
            showToast('Access Denied. Only admins can access this dashboard.', 'error');
            setTimeout(() => {
                window.location.href = '/indedx';
            }, 2000);
            return;
        }

        currentUser = accessResult.user;
        document.getElementById('adminEmail').textContent = currentUser.email || 'Admin';

        // Initialize event listeners
        setupEventListeners();

        // Load initial data
        await loadDashboardData();

        // Set up auto-refresh
        setInterval(() => {
            refreshAllData();
        }, 60000); // Refresh every 60 seconds

        console.log('Dashboard initialized successfully');
    } catch (error) {
        console.error('Dashboard initialization error:', error);
        showToast('Failed to initialize dashboard', 'error');
    }
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', refreshAllData);

    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Users section
    document.getElementById('searchBtn').addEventListener('click', handleUserSearch);
    document.getElementById('userSearchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleUserSearch();
    });

    document.getElementById('prevPageBtn').addEventListener('click', () => {
        if (currentUserPage > 1) {
            currentUserPage--;
            loadUsers();
        }
    });

    document.getElementById('nextPageBtn').addEventListener('click', () => {
        currentUserPage++;
        loadUsers();
    });

    // Activities section
    document.getElementById('activityTypeFilter').addEventListener('change', loadActivityLogs);
    document.getElementById('activityDateFilter').addEventListener('change', loadActivityLogs);

    document.getElementById('prevActivityPageBtn').addEventListener('click', () => {
        if (currentActivityPage > 1) {
            currentActivityPage--;
            loadActivityLogs();
        }
    });

    document.getElementById('nextActivityPageBtn').addEventListener('click', () => {
        currentActivityPage++;
        loadActivityLogs();
    });

    // Edit user form
    document.getElementById('editUserForm').addEventListener('submit', handleEditUserSubmit);

    // Delete confirmation
    document.getElementById('confirmDeleteBtn').addEventListener('click', handleConfirmDelete);
    document.getElementById('confirmResetBtn').addEventListener('click', handleConfirmReset);

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.target.getAttribute('data-modal');
            closeModal(modalId);
        });
    });

    // Modal button close
    document.querySelectorAll('.btn-secondary').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.target.getAttribute('data-modal');
            if (modalId) closeModal(modalId);
        });
    });

    // Close modal on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

/**
 * ==========================================
 * NAVIGATION & SECTIONS
 * ==========================================
 */

/**
 * Handle navigation between sections
 */
function handleNavigation(e) {
    e.preventDefault();
    const section = e.currentTarget.getAttribute('data-section');

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    e.currentTarget.classList.add('active');

    // Update active section
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(section).classList.add('active');

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        users: 'User Management',
        activities: 'Activity Logs',
        analytics: 'Analytics'
    };
    document.getElementById('pageTitle').textContent = titles[section] || 'Dashboard';

    // Load section-specific data
    if (section === 'users') {
        currentUserPage = 1;
        loadUsers();
    } else if (section === 'activities') {
        currentActivityPage = 1;
        loadActivityLogs();
    } else if (section === 'analytics') {
        initializeCharts();
    }
}

/**
 * ==========================================
 * DASHBOARD DATA
 * ==========================================
 */

/**
 * Load all dashboard data
 */
async function loadDashboardData() {
    try {
        const analytics = await getAnalyticsData();

        // Update stats
        document.getElementById('totalUsersCount').textContent = analytics.totalUsers;
        document.getElementById('activeUsersCount').textContent = analytics.activeUsers;
        document.getElementById('disabledUsersCount').textContent = analytics.disabledUsers;
        document.getElementById('totalSessionsCount').textContent = analytics.totalSessions;

        // Initialize charts
        await initializeCharts();

        // Update timestamp
        updateLastUpdatedTime();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

/**
 * Refresh all data
 */
async function refreshAllData() {
    try {
        const currentSection = document.querySelector('.content-section.active');
        const sectionId = currentSection.getAttribute('id');

        if (sectionId === 'dashboard') {
            await loadDashboardData();
        } else if (sectionId === 'users') {
            await loadUsers();
        } else if (sectionId === 'activities') {
            await loadActivityLogs();
        } else if (sectionId === 'analytics') {
            await initializeCharts();
        }

        updateLastUpdatedTime();
        showToast('Data refreshed successfully', 'success');
    } catch (error) {
        console.error('Error refreshing data:', error);
        showToast('Failed to refresh data', 'error');
    }
}

/**
 * Update last updated time
 */
function updateLastUpdatedTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString();
    document.getElementById('lastUpdated').textContent = `Last updated: ${timeStr}`;
}

/**
 * ==========================================
 * USERS MANAGEMENT
 * ==========================================
 */

/**
 * Load users table
 */
async function loadUsers() {
    try {
        const usersTable = document.getElementById('usersTableBody');
        usersTable.innerHTML = '<tr><td colspan="6" class="no-data"><i class="fas fa-spinner fa-spin"></i> Loading users...</td></tr>';

        const result = await fetchUsers(currentUserPage);

        if (result.users.length === 0) {
            usersTable.innerHTML = '<tr><td colspan="6" class="no-data">No users found</td></tr>';
            document.getElementById('prevPageBtn').disabled = true;
            document.getElementById('nextPageBtn').disabled = true;
            return;
        }

        usersTable.innerHTML = '';

        result.users.forEach((user) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(user.username || 'N/A')}</td>
                <td>${escapeHtml(user.email || 'N/A')}</td>
                <td>
                    <span class="status-badge status-${user.status || 'active'}">
                        ${(user.status || 'active').charAt(0).toUpperCase() + (user.status || 'active').slice(1)}
                    </span>
                </td>
                <td>${formatDate(user.createdAt) || 'N/A'}</td>
                <td>${formatDate(user.lastActive) || 'Never'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-small btn-edit" onclick="openEditUserModal('${user.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-small btn-reset" onclick="openResetDataModal('${user.id}')">
                            <i class="fas fa-sync"></i> Reset
                        </button>
                        <button class="btn-small btn-delete" onclick="openDeleteConfirmModal('${user.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            `;
            usersTable.appendChild(row);
        });

        // Update pagination
        document.getElementById('pageInfo').textContent = `Page ${result.currentPage} of ${result.totalPages}`;
        document.getElementById('prevPageBtn').disabled = !result.hasPrevPage;
        document.getElementById('nextPageBtn').disabled = !result.hasNextPage;
    } catch (error) {
        console.error('Error loading users:', error);
        showToast('Failed to load users', 'error');
        document.getElementById('usersTableBody').innerHTML = '<tr><td colspan="6" class="no-data">Error loading users</td></tr>';
    }
}

/**
 * Handle user search
 */
async function handleUserSearch() {
    try {
        const searchQuery = document.getElementById('userSearchInput').value.trim();

        if (!searchQuery) {
            currentUserPage = 1;
            loadUsers();
            return;
        }

        const usersTable = document.getElementById('usersTableBody');
        usersTable.innerHTML = '<tr><td colspan="6" class="no-data"><i class="fas fa-spinner fa-spin"></i> Searching...</td></tr>';

        const result = await searchUsers(searchQuery, 1);
        currentUserPage = 1;

        if (result.users.length === 0) {
            usersTable.innerHTML = '<tr><td colspan="6" class="no-data">No users found matching your search</td></tr>';
            return;
        }

        usersTable.innerHTML = '';

        result.users.forEach((user) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(user.username || 'N/A')}</td>
                <td>${escapeHtml(user.email || 'N/A')}</td>
                <td>
                    <span class="status-badge status-${user.status || 'active'}">
                        ${(user.status || 'active').charAt(0).toUpperCase() + (user.status || 'active').slice(1)}
                    </span>
                </td>
                <td>${formatDate(user.createdAt) || 'N/A'}</td>
                <td>${formatDate(user.lastActive) || 'Never'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-small btn-edit" onclick="openEditUserModal('${user.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-small btn-reset" onclick="openResetDataModal('${user.id}')">
                            <i class="fas fa-sync"></i> Reset
                        </button>
                        <button class="btn-small btn-delete" onclick="openDeleteConfirmModal('${user.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            `;
            usersTable.appendChild(row);
        });

        document.getElementById('pageInfo').textContent = `Page 1 of ${result.totalPages}`;
        document.getElementById('prevPageBtn').disabled = true;
        document.getElementById('nextPageBtn').disabled = !result.hasNextPage;
    } catch (error) {
        console.error('Error searching users:', error);
        showToast('Search failed', 'error');
    }
}

/**
 * ==========================================
 * USER EDIT OPERATIONS
 * ==========================================
 */

/**
 * Open edit user modal
 */
async function openEditUserModal(userId) {
    try {
        selectedUserForOperations = userId;
        const user = await getUserById(userId);

        document.getElementById('editUsername').value = user.username || '';
        document.getElementById('editEmail').value = user.email || '';
        document.getElementById('editStatus').value = user.status || 'active';
        document.getElementById('editRole').value = user.role || 'user';

        openModal('editUserModal');
    } catch (error) {
        console.error('Error opening edit modal:', error);
        showToast('Failed to load user data', 'error');
    }
}

/**
 * Handle edit user form submission
 */
async function handleEditUserSubmit(e) {
    e.preventDefault();

    if (!selectedUserForOperations) {
        showToast('Error: No user selected', 'error');
        return;
    }

    try {
        const updates = {
            username: document.getElementById('editUsername').value.trim(),
            email: document.getElementById('editEmail').value.trim(),
            status: document.getElementById('editStatus').value,
            role: document.getElementById('editRole').value.trim() || 'user'
        };

        // Validate
        if (!updates.username || !updates.email) {
            showToast('Username and email are required', 'error');
            return;
        }

        await updateUser(selectedUserForOperations, updates);

        showToast('User updated successfully', 'success');
        closeModal('editUserModal');
        loadUsers();
    } catch (error) {
        console.error('Error updating user:', error);
        showToast('Failed to update user', 'error');
    }
}

/**
 * ==========================================
 * USER DELETE OPERATIONS
 * ==========================================
 */

/**
 * Open delete confirmation modal
 */
function openDeleteConfirmModal(userId) {
    selectedUserForOperations = userId;
    openModal('deleteConfirmModal');
}

/**
 * Handle delete confirmation
 */
async function handleConfirmDelete() {
    if (!selectedUserForOperations) {
        showToast('Error: No user selected', 'error');
        return;
    }

    try {
        await deleteUser(selectedUserForOperations);
        showToast('User deleted successfully', 'success');
        closeModal('deleteConfirmModal');
        currentUserPage = 1;
        loadUsers();
    } catch (error) {
        console.error('Error deleting user:', error);
        showToast('Failed to delete user', 'error');
    }
}

/**
 * ==========================================
 * USER DATA RESET
 * ==========================================
 */

/**
 * Open reset data modal
 */
function openResetDataModal(userId) {
    selectedUserForOperations = userId;
    openModal('resetDataModal');
}

/**
 * Handle reset data confirmation
 */
async function handleConfirmReset() {
    if (!selectedUserForOperations) {
        showToast('Error: No user selected', 'error');
        return;
    }

    try {
        await resetUserData(selectedUserForOperations);
        showToast('User data reset successfully', 'success');
        closeModal('resetDataModal');
        loadUsers();
    } catch (error) {
        console.error('Error resetting user data:', error);
        showToast('Failed to reset user data', 'error');
    }
}

/**
 * ==========================================
 * ACTIVITIES LOG
 * ==========================================
 */

/**
 * Load activity logs
 */
async function loadActivityLogs() {
    try {
        const activitiesContainer = document.getElementById('activitiesContainer');
        activitiesContainer.innerHTML = '<div class="loading-state"><i class="fas fa-spinner fa-spin"></i> Loading activities...</div>';

        const filterType = document.getElementById('activityTypeFilter').value || null;
        const filterDate = document.getElementById('activityDateFilter').value || null;

        const result = await fetchActivityLogs(currentActivityPage, filterType, filterDate);

        if (result.activities.length === 0) {
            activitiesContainer.innerHTML = '<div class="no-data" style="text-align: center; padding: 40px;"><i class="fas fa-inbox"></i><p>No activities found</p></div>';
            document.getElementById('prevActivityPageBtn').disabled = true;
            document.getElementById('nextActivityPageBtn').disabled = true;
            return;
        }

        activitiesContainer.innerHTML = '';

        result.activities.forEach((activity) => {
            const actItem = document.createElement('div');
            actItem.className = 'activity-item';

            const typeClass = activity.type.replace(/_/g, '-');
            const typeLabel = activity.type.replace(/_/g, ' ').toUpperCase();

            actItem.innerHTML = `
                <div class="activity-header">
                    <span class="activity-type ${typeClass}">${typeLabel}</span>
                    <span class="activity-time">${formatDate(activity.createdAt)}</span>
                </div>
                <div class="activity-user">
                    <i class="fas fa-user-circle"></i> ${activity.userId || 'System'}
                </div>
                <div class="activity-description">
                    ${escapeHtml(activity.description || 'Activity recorded')}
                </div>
            `;

            activitiesContainer.appendChild(actItem);
        });

        // Update pagination
        document.getElementById('activityPageInfo').textContent = `Page ${result.currentPage} of ${result.totalPages}`;
        document.getElementById('prevActivityPageBtn').disabled = !result.hasPrevPage;
        document.getElementById('nextActivityPageBtn').disabled = !result.hasNextPage;
    } catch (error) {
        console.error('Error loading activities:', error);
        showToast('Failed to load activities', 'error');
        document.getElementById('activitiesContainer').innerHTML = '<div class="no-data">Error loading activities</div>';
    }
}

/**
 * ==========================================
 * UTILITIES
 * ==========================================
 */

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return null;

    try {
        const date = new Date(dateString);
        return date.toLocaleString();
    } catch {
        return null;
    }
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Open modal
 */
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

/**
 * Close modal
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast active ${type}`;

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

/**
 * Handle logout
 */
async function handleLogout() {
    try {
        const success = await logoutUser();
        if (success) {
            showToast('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = '/index';
            }, 1000);
        } else {
            showToast('Logout failed', 'error');
        }
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Error during logout', 'error');
    }
}

/**
 * ==========================================
 * APPLICATION START
 * ==========================================
 */

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Introduce a small delay to ensure Firebase is loaded
    setTimeout(initializeDashboard, 500);
});
