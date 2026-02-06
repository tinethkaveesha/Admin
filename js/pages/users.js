/**
 * Users Page Script
 */

let currentUserPage = 1;
let selectedUserForOperations = null;

/**
 * Initialize users page
 */
async function initializePage() {
    try {
        // Wait for Firebase to initialize
        await waitForFirebase();
        console.log('Firebase ready, loading users...');
        
        setupUserListeners();
        await loadUsers();

        // Set up refresh handler
        handleRefresh = refreshUsers;

        console.log('Users page initialized');
    } catch (error) {
        console.error('Users page initialization error:', error);
        showToast('Failed to initialize users page', 'error');
    }
}

/**
 * Setup event listeners
 */
function setupUserListeners() {
    // Search
    document.getElementById('searchBtn').addEventListener('click', handleUserSearch);
    document.getElementById('userSearchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleUserSearch();
    });

    // Pagination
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

    // Edit user form
    document.getElementById('editUserForm').addEventListener('submit', handleEditUserSubmit);

    // Delete confirmation
    document.getElementById('confirmDeleteBtn').addEventListener('click', handleConfirmDelete);
    document.getElementById('confirmResetBtn').addEventListener('click', handleConfirmReset);
}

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

        updateLastUpdatedTime();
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

        if (!updates.username || !updates.email) {
            showToast('Username and email are required', 'error');
            return;
        }

        await updateUser(selectedUserForOperations, updates);
        showToast('User updated successfully', 'success');
        closeModal('editUserModal');
        currentUserPage = 1;
        loadUsers();
    } catch (error) {
        console.error('Error updating user:', error);
        showToast('Failed to update user', 'error');
    }
}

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
 * Refresh users page
 */
async function refreshUsers() {
    try {
        await loadUsers();
        showToast('Users refreshed', 'success');
    } catch (error) {
        console.error('Error refreshing users:', error);
    }
}
