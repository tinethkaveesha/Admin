/**
 * Common Utilities & Shared Functions
 * Used across all pages
 */

// Global state
let currentUser = null;

/**
 * Check authorization and redirect if needed
 */
function checkAuthorization() {
    try {
        // Check if user is logged in
        if (localStorage.getItem('adminLoggedIn') !== 'true') {
            showToast('Access Denied. Please log in first.', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return false;
        }

        currentUser = {
            email: localStorage.getItem('adminEmail') || 'Admin'
        };
        updateAdminEmail();
        return true;
    } catch (error) {
        console.error('Authorization check error:', error);
        showToast('Authorization error', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return false;
    }
}

/**
 * Update admin email display
 */
function updateAdminEmail() {
    const adminEmailElement = document.getElementById('adminEmail');
    if (adminEmailElement && currentUser) {
        adminEmailElement.textContent = currentUser.email || 'Admin';
    }
}

/**
 * Update last updated time
 */
function updateLastUpdatedTime() {
    const lastUpdated = document.getElementById('lastUpdated');
    if (lastUpdated) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString();
        lastUpdated.textContent = `Last updated: ${timeStr}`;
    }
}

/**
 * Setup common event listeners
 */
function setupCommonListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', handleRefresh);
    }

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
 * Handle logout
 */
function handleLogout() {
    try {
        // Clear login state from localStorage
        localStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('adminEmail');
        
        showToast('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Error during logout', 'error');
    }
}

/**
 * Handle refresh
 */
async function handleRefresh() {
    // To be overridden by page-specific refresh logic
    updateLastUpdatedTime();
    showToast('Data refreshed', 'success');
}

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
    return String(text).replace(/[&<>"']/g, m => map[m]);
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
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast active ${type}`;

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

/**
 * Initialize page on load
 */
document.addEventListener('DOMContentLoaded', async () => {
    // Check authorization
    const authorized = checkAuthorization();
    if (!authorized) return;

    // Setup common listeners
    setupCommonListeners();

    // Call page-specific initialization if it exists
    if (typeof initializePage === 'function') {
        await initializePage();
    }
});
