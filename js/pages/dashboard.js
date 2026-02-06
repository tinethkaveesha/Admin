/**
 * Dashboard Page Script - Firestore Integration
 */

/**
 * Initialize dashboard page
 */
async function initializePage() {
    try {
        console.log('Initializing dashboard...');
        
        // Wait for Firebase to initialize
        await waitForFirebase();
        console.log('Firebase ready, loading dashboard data...');
        
        await loadDashboardData();

        // Set up refresh handler
        handleRefresh = refreshDashboard;

        // Auto-refresh every 60 seconds
        setInterval(refreshDashboard, 60000);

        console.log('Dashboard initialized successfully');
    } catch (error) {
        console.error('Dashboard initialization error:', error);
        showToast('Failed to initialize dashboard: ' + error.message, 'error');
    }
}

/**
 * Load dashboard data from Firestore
 */
async function loadDashboardData() {
    try {
        console.log('Loading dashboard data from Firestore...');
        
        // Fetch analytics data from Firestore
        const analytics = await getAnalyticsData();

        console.log('Analytics data received:', analytics);

        // Update stat cards
        document.getElementById('totalUsersCount').textContent = analytics.totalUsers || 0;
        document.getElementById('activeUsersCount').textContent = analytics.activeUsers || 0;
        document.getElementById('disabledUsersCount').textContent = analytics.disabledUsers || 0;
        document.getElementById('totalSessionsCount').textContent = analytics.totalSessions || 0;

        // Initialize charts with Firestore data
        await initializeChartsWithFirestoreData();

        updateLastUpdatedTime();
        console.log('Dashboard data loaded successfully');
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showToast('Failed to load dashboard data: ' + error.message, 'error');
    }
}

/**
 * Initialize charts with Firestore data
 */
async function initializeChartsWithFirestoreData() {
    try {
        console.log('Initializing charts...');
        
        // Get feature usage data for user activity chart
        const featureData = await getFeatureUsageData();
        
        const labels = Object.keys(featureData).map(key => 
            key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1)
        );
        const values = Object.values(featureData);

        // User Activity Chart (Doughnut)
        const userActivityCtx = document.getElementById('userActivityChart');
        if (userActivityCtx) {
            if (window.charts && window.charts.userActivity) {
                window.charts.userActivity.destroy();
            }
            
            if (!window.charts) window.charts = {};
            
            window.charts.userActivity = new Chart(userActivityCtx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: values,
                        backgroundColor: [
                            '#2ecc71',
                            '#3498db',
                            '#e74c3c',
                            '#f39c12',
                            '#9b59b6'
                        ],
                        borderColor: [
                            '#27ae60',
                            '#2980b9',
                            '#c0392b',
                            '#d68910',
                            '#8e44ad'
                        ],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 15,
                                font: {
                                    size: 12
                                }
                            }
                        }
                    }
                }
            });
        }

        // Get user growth data for session trends chart
        const growthData = await getUserGrowthData();
        
        // Session Trends Chart (Line)
        const sessionTrendsCtx = document.getElementById('sessionTrendsChart');
        if (sessionTrendsCtx) {
            if (window.charts && window.charts.sessionTrends) {
                window.charts.sessionTrends.destroy();
            }
            
            if (!window.charts) window.charts = {};
            
            // Use last 7 months or available data
            const recentData = growthData.slice(-7);
            const chartLabels = recentData.map(d => {
                const [year, month] = d.month.split('-');
                return new Date(year, parseInt(month) - 1).toLocaleString('default', { month: 'short' });
            });
            const chartValues = recentData.map(d => d.count);

            window.charts.sessionTrends = new Chart(sessionTrendsCtx, {
                type: 'line',
                data: {
                    labels: chartLabels,
                    datasets: [{
                        label: 'Sessions',
                        data: chartValues,
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#667eea',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            labels: {
                                padding: 15,
                                font: {
                                    size: 12
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)'
                            }
                        }
                    }
                }
            });
        }

        console.log('Charts initialized successfully');
    } catch (error) {
        console.error('Error initializing charts:', error);
        showToast('Failed to initialize charts: ' + error.message, 'error');
    }
}

/**
 * Refresh dashboard
 */
async function refreshDashboard() {
    try {
        await loadDashboardData();
        showToast('Dashboard refreshed', 'success');
    } catch (error) {
        console.error('Error refreshing dashboard:', error);
    }
}
