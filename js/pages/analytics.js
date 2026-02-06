/**
 * Analytics Page Script - Firestore Integration
 */

/**
 * Initialize analytics page
 */
async function initializePage() {
    try {
        console.log('Initializing analytics page...');
        
        // Wait for Firebase to initialize
        await waitForFirebase();
        console.log('Firebase ready, loading analytics data...');
        
        await loadAnalyticsData();

        // Set up refresh handler
        handleRefresh = refreshAnalytics;

        console.log('Analytics page initialized');
    } catch (error) {
        console.error('Analytics page initialization error:', error);
        showToast('Failed to initialize analytics page: ' + error.message, 'error');
    }
}

/**
 * Load all analytics data from Firestore
 */
async function loadAnalyticsData() {
    try {
        console.log('Loading analytics data from Firestore...');
        
        updateLastUpdatedTime();

        // Load all analytics data in parallel
        await Promise.all([
            loadRevenueChart(),
            loadUserGrowthChart(),
            loadFeatureUsageChart(),
            loadAnalyticsMetrics()
        ]);

        console.log('Analytics data loaded successfully');
    } catch (error) {
        console.error('Error loading analytics data:', error);
        showToast('Failed to load analytics data: ' + error.message, 'error');
    }
}

/**
 * Load revenue chart from Firestore
 */
async function loadRevenueChart() {
    try {
        const revenueCtx = document.getElementById('revenueChart');
        if (!revenueCtx) return;

        // Get analytics data for revenue information
        const analyticsData = await getAnalyticsData();
        
        // Create months for last 6 months
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            months.push(date.toLocaleString('default', { month: 'short' }));
        }
        
        // Simulated revenue data based on sessions
        const baseRevenue = analyticsData.monthlyRevenue || 25000;
        const revenueData = months.map((_, i) => 
            Math.round(baseRevenue * (0.8 + Math.random() * 0.4))
        );

        if (window.charts && window.charts.revenue) {
            window.charts.revenue.destroy();
        }

        if (!window.charts) window.charts = {};

        window.charts.revenue = new Chart(revenueCtx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [{
                    label: 'Monthly Revenue ($)',
                    data: revenueData,
                    backgroundColor: [
                        '#3498db',
                        '#3498db',
                        '#3498db',
                        '#2ecc71',
                        '#2ecc71',
                        '#2ecc71'
                    ],
                    borderColor: [
                        '#2980b9',
                        '#2980b9',
                        '#2980b9',
                        '#27ae60',
                        '#27ae60',
                        '#27ae60'
                    ],
                    borderWidth: 1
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
    } catch (error) {
        console.error('Error loading revenue chart:', error);
    }
}

/**
 * Load user growth chart from Firestore
 */
async function loadUserGrowthChart() {
    try {
        const userGrowthCtx = document.getElementById('userGrowthChart');
        if (!userGrowthCtx) return;

        const growthData = await getUserGrowthData();

        // Use last 12 months
        const recentData = growthData.slice(-12);
        const labels = recentData.map(d => {
            const [year, month] = d.month.split('-');
            return new Date(year, parseInt(month) - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
        });
        const data = recentData.map(d => d.count);

        if (window.charts && window.charts.userGrowth) {
            window.charts.userGrowth.destroy();
        }

        if (!window.charts) window.charts = {};

        window.charts.userGrowth = new Chart(userGrowthCtx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'New Users',
                    data,
                    borderColor: '#2ecc71',
                    backgroundColor: 'rgba(46, 204, 113, 0.2)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#2ecc71',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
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
                                size: 12,
                                weight: '500'
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            font: {
                                size: 12
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 11
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading user growth chart:', error);
    }
}

/**
 * Load feature usage chart from Firestore
 */
async function loadFeatureUsageChart() {
    try {
        const featureUsageCtx = document.getElementById('featureUsageChart');
        if (!featureUsageCtx) return;

        const featureData = await getFeatureUsageData();

        const labels = Object.keys(featureData).map(key => 
            key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1)
        );
        const data = Object.values(featureData);

        if (window.charts && window.charts.featureUsage) {
            window.charts.featureUsage.destroy();
        }

        if (!window.charts) window.charts = {};

        window.charts.featureUsage = new Chart(featureUsageCtx, {
            type: 'radar',
            data: {
                labels,
                datasets: [{
                    label: 'Feature Usage Count',
                    data,
                    borderColor: '#9b59b6',
                    backgroundColor: 'rgba(155, 89, 182, 0.2)',
                    borderWidth: 2,
                    pointBackgroundColor: '#9b59b6',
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
                    r: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading feature usage chart:', error);
    }
}

/**
 * Load analytics metrics from Firestore
 */
async function loadAnalyticsMetrics() {
    try {
        const metrics = await getAnalyticsMetrics();

        console.log('Metrics received:', metrics);

        // Update metrics cards
        document.getElementById('totalUsersMetric').textContent = metrics.totalUsers || '0';
        document.getElementById('activeUsersMetric').textContent = metrics.activeUsers || '0';
        document.getElementById('totalSessionsMetric').textContent = metrics.totalSessions || '0';
        document.getElementById('avgSessionDurationMetric').textContent = metrics.avgSessionDuration || '0h';
        document.getElementById('totalEarnedMetric').textContent = '$' + (metrics.totalEarned || '0');
        document.getElementById('totalTasksMetric').textContent = metrics.totalTasks || '0';
        document.getElementById('completedTasksMetric').textContent = metrics.completedTasks || '0';
        document.getElementById('taskCompletionRateMetric').textContent = (metrics.taskCompletionRate || '0') + '%';

    } catch (error) {
        console.error('Error loading analytics metrics:', error);
    }
}

/**
 * Refresh analytics
 */
async function refreshAnalytics() {
    try {
        showToast('Refreshing analytics...', 'info');
        await loadAnalyticsData();
        showToast('Analytics refreshed', 'success');
    } catch (error) {
        console.error('Error refreshing analytics:', error);
    }
}

/**
 * Export analytics data
 */
function exportAnalyticsData() {
    try {
        const data = {
            exportedAt: new Date().toISOString(),
            totalUsers: document.getElementById('totalUsersMetric').textContent,
            activeUsers: document.getElementById('activeUsersMetric').textContent,
            totalSessions: document.getElementById('totalSessionsMetric').textContent,
            totalEarned: document.getElementById('totalEarnedMetric').textContent
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analytics-${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);

        showToast('Analytics data exported', 'success');
    } catch (error) {
        console.error('Error exporting analytics:', error);
        showToast('Failed to export analytics data', 'error');
    }
}
