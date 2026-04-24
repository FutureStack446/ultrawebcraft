document.addEventListener('DOMContentLoaded', () => {
    // Common Chart.js Defaults for Glassmorphism
    Chart.defaults.color = '#f8fafc';
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';

    const activeSessionsCtx = document.getElementById('activeSessionsChart')?.getContext('2d');
    if (activeSessionsCtx) {
        new Chart(activeSessionsCtx, {
            type: 'line',
            data: {
                labels: ['10 AM', '11 AM', '12 PM', '01 PM', '02 PM', '03 PM', '04 PM'],
                datasets: [{
                    label: 'Active Sessions',
                    data: [800, 1200, 1500, 1300, 1700, 1900, 2200],
                    borderColor: '#10b981', // Accent color for active sessions
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

    const trafficCtx = document.getElementById('trafficChart')?.getContext('2d');
    if (trafficCtx) {
        new Chart(trafficCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Page Views',
                    data: [12000, 19000, 15000, 25000, 22000, 30000, 45000],
                    borderColor: '#00a8e8',
                    backgroundColor: 'rgba(0, 168, 228, 0.2)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    const geoCtx = document.getElementById('geoChart')?.getContext('2d');
    if (geoCtx) {
        new Chart(geoCtx, {
            type: 'bar',
            data: {
                labels: ['USA', 'UK', 'Germany', 'France', 'Japan', 'Canada'],
                datasets: [{
                    label: 'Users by Region',
                    data: [45000, 12000, 8000, 5000, 4000, 11000],
                    backgroundColor: [
                        '#00a8e8', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'
                    ],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
});