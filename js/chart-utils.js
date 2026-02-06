/**
 * Chart.js Utilities for Dashboard Analytics
 * Initialize and render various charts for data visualization
 */

let charts = {};

/**
 * Initialize all charts
 */
async function initializeCharts() {
    try {
        await renderUserActivityChart();
        await renderSessionTrendsChart();
        await renderRevenueChart();
        await renderUserGrowthChart();
        await renderFeatureUsageChart();
    } catch (error) {
        console.error('Error initializing charts:', error);
    }
}

/**
 * ==========================================
 * DASHBOARD CHARTS
 * ==========================================
 */

/**
 * User Activity Distribution Chart
 */
async function renderUserActivityChart() {
    try {
        const ctx = document.getElementById('userActivityChart');
        if (!ctx) return;

        const analytics = await getAnalyticsData();

        // Destroy existing chart if it exists
        if (charts.userActivity) {
            charts.userActivity.destroy();
        }

        charts.userActivity = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Active Users', 'Disabled Accounts', 'Inactive'],
                datasets: [{
                    data: [
                        analytics.activeUsers,
                        analytics.disabledUsers,
                        Math.max(0, analytics.totalUsers - analytics.activeUsers - analytics.disabledUsers)
                    ],
                    backgroundColor: [
                        '#2ecc71',
                        '#e74c3c',
                        '#ecf0f1'
                    ],
                    borderColor: '#fff',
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
                                size: 12,
                                weight: '500'
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 13
                        },
                        bodyFont: {
                            size: 12
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error rendering user activity chart:', error);
    }
}

/**
 * Study Session Trends Chart
 */
async function renderSessionTrendsChart() {
    try {
        const ctx = document.getElementById('sessionTrendsChart');
        if (!ctx) return;

        // Get last 7 days of session data
        const sessionsSnapshot = await db.collection('studySessions').get();
        const dailyData = {};

        // Initialize last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];
            dailyData[dateKey] = 0;
        }

        // Count sessions per day
        sessionsSnapshot.forEach((doc) => {
            const session = doc.data();
            if (session.startTime) {
                const dateKey = session.startTime.split('T')[0];
                if (dateKey in dailyData) {
                    dailyData[dateKey]++;
                }
            }
        });

        const labels = Object.keys(dailyData).sort();
        const data = labels.map(label => dailyData[label]);

        // Destroy existing chart if it exists
        if (charts.sessionTrends) {
            charts.sessionTrends.destroy();
        }

        charts.sessionTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Study Sessions',
                    data,
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3498db',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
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
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 13
                        },
                        bodyFont: {
                            size: 12
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1,
                            font: {
                                size: 12
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        ticks: {
                            font: {
                                size: 11
                            }
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error rendering session trends chart:', error);
    }
}

/**
 * ==========================================
 * ANALYTICS SECTION CHARTS
 * ==========================================
 */

/**
 * Revenue Performance Chart
 */
async function renderRevenueChart() {
    try {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;

        // Sample revenue data - replace with actual data from Firestore
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const revenueData = [1200, 1900, 1500, 2200, 2600, 3100];

        // Destroy existing chart if it exists
        if (charts.revenue) {
            charts.revenue.destroy();
        }

        charts.revenue = new Chart(ctx, {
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
                    borderWidth: 1,
                    borderRadius: 8
                }]
            },
            options: {
                indexAxis: undefined,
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
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                return '$' + context.parsed.y.toLocaleString();
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            },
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
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error rendering revenue chart:', error);
    }
}

/**
 * User Growth Chart
 */
async function renderUserGrowthChart() {
    try {
        const ctx = document.getElementById('userGrowthChart');
        if (!ctx) return;

        const growthData = await getUserGrowthData();

        const labels = growthData.map(d => d.month);
        const data = growthData.map(d => d.count);

        // Destroy existing chart if it exists
        if (charts.userGrowth) {
            charts.userGrowth.destroy();
        }

        charts.userGrowth = new Chart(ctx, {
            type: 'area',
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
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12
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
        console.error('Error rendering user growth chart:', error);
    }
}

/**
 * Feature Usage Chart
 */
async function renderFeatureUsageChart() {
    try {
        const ctx = document.getElementById('featureUsageChart');
        if (!ctx) return;

        const featureData = await getFeatureUsageData();

        const labels = Object.keys(featureData).map(key => 
            key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1)
        );
        const data = Object.values(featureData);

        // Destroy existing chart if it exists
        if (charts.featureUsage) {
            charts.featureUsage.destroy();
        }

        charts.featureUsage = new Chart(ctx, {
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
                                size: 12,
                                weight: '500'
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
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
        console.error('Error rendering feature usage chart:', error);
    }
}

/**
 * Destroy all charts (cleanup)
 */
function destroyAllCharts() {
    Object.values(charts).forEach(chart => {
        if (chart) {
            chart.destroy();
        }
    });
    charts = {};
}
