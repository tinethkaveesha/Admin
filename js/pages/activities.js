/**
 * Activities Page Script - Firestore Integration
 */

let currentActivityPage = 1;

/**
 * Initialize activities page
 */
async function initializePage() {
    try {
        console.log('Initializing activities page...');
        
        // Wait for Firebase to initialize
        await waitForFirebase();
        console.log('Firebase ready, loading activity logs...');
        
        setupActivityListeners();
        await loadActivityLogs();

        // Set up refresh handler
        handleRefresh = refreshActivities;

        console.log('Activities page initialized');
    } catch (error) {
        console.error('Activities page initialization error:', error);
        showToast('Failed to initialize activities page: ' + error.message, 'error');
    }
}

/**
 * Setup event listeners
 */
function setupActivityListeners() {
    // Filters
    const typeFilter = document.getElementById('activityTypeFilter');
    const dateFilter = document.getElementById('activityDateFilter');
    
    if (typeFilter) typeFilter.addEventListener('change', () => {
        currentActivityPage = 1;
        loadActivityLogs();
    });
    
    if (dateFilter) dateFilter.addEventListener('change', () => {
        currentActivityPage = 1;
        loadActivityLogs();
    });

    // Pagination
    const prevBtn = document.getElementById('prevActivityPageBtn');
    const nextBtn = document.getElementById('nextActivityPageBtn');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentActivityPage > 1) {
                currentActivityPage--;
                loadActivityLogs();
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentActivityPage++;
            loadActivityLogs();
        });
    }
}

/**
 * Load activity logs from Firestore
 */
async function loadActivityLogs() {
    try {
        const activitiesContainer = document.getElementById('activitiesContainer');
        if (!activitiesContainer) return;
        
        activitiesContainer.innerHTML = '<div class="loading-state"><i class="fas fa-spinner fa-spin"></i> Loading activities...</div>';

        const filterType = document.getElementById('activityTypeFilter')?.value || null;
        const filterDate = document.getElementById('activityDateFilter')?.value || null;

        console.log('Fetching activities with filters:', { filterType, filterDate, page: currentActivityPage });

        const result = await fetchActivityLogs(currentActivityPage, filterType, filterDate);

        console.log('Activities result:', result);

        if (!result || result.activities.length === 0) {
            activitiesContainer.innerHTML = '<div class="no-data" style="text-align: center; padding: 40px;"><i class="fas fa-inbox"></i><p>No activities found</p></div>';
            document.getElementById('prevActivityPageBtn').disabled = true;
            document.getElementById('nextActivityPageBtn').disabled = true;
            updateLastUpdatedTime();
            return;
        }

        activitiesContainer.innerHTML = '';

        result.activities.forEach((activity) => {
            const actItem = document.createElement('div');
            actItem.className = 'activity-item';

            const typeClass = (activity.type || 'activity').replace(/_/g, '-');
            const typeLabel = (activity.type || 'activity').replace(/_/g, ' ').toUpperCase();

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
        const pageInfo = document.getElementById('activityPageInfo');
        if (pageInfo) {
            pageInfo.textContent = `Page ${result.currentPage} of ${result.totalPages}`;
        }
        
        const prevBtn = document.getElementById('prevActivityPageBtn');
        const nextBtn = document.getElementById('nextActivityPageBtn');
        
        if (prevBtn) prevBtn.disabled = !result.hasPrevPage;
        if (nextBtn) nextBtn.disabled = !result.hasNextPage;

        updateLastUpdatedTime();
        console.log('Activities loaded successfully');
    } catch (error) {
        console.error('Error loading activities:', error);
        showToast('Failed to load activities: ' + error.message, 'error');
        document.getElementById('activitiesContainer').innerHTML = '<div class="no-data" style="color: #e74c3c;">Error loading activities</div>';
    }
}

/**
 * Refresh activities
 */
async function refreshActivities() {
    try {
        currentActivityPage = 1;
        await loadActivityLogs();
        showToast('Activities refreshed', 'success');
    } catch (error) {
        console.error('Error refreshing activities:', error);
    }
}
