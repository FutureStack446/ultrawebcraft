// ...existing code...
document.addEventListener('DOMContentLoaded', () => {
    // ===== Session Guard Logic =====
    const publicPages = ['index', 'features', 'pricing', 'contact', ''];
    const currentPage = window.location.pathname.split('/').pop().replace('.html', '');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    // Redirect to login if not logged in and trying to access a protected page
    if (!isLoggedIn && !publicPages.includes(currentPage) && currentPage !== 'index') {
        window.location.href = 'index';
        return;
    }

    // If already logged in and visiting the home/login page, skip to dashboard
    if (isLoggedIn && (currentPage === 'index' || currentPage === '')) {
        window.location.href = 'dashboard';
        return;
    }

    const langSwitcher = document.getElementById('langSwitcher');
    // ===== i18n Logic =====
    let translations = {};

    const applyLanguage = (lang) => {
        if (!translations[lang]) return;
        
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang][key]) el.textContent = translations[lang][key];
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (translations[lang][key]) el.placeholder = translations[lang][key];
        });
        
        localStorage.setItem('selectedLang', lang);
        if (langSwitcher) langSwitcher.value = lang;
    };

    // Load Translations from JSON
    fetch('translations.json')
        .then(response => {
            if (!response.ok) throw new Error('Translation file not found');
            return response.json();
        })
        .then(data => {
            translations = data;
            const savedLang = localStorage.getItem('selectedLang') || 'en';
            applyLanguage(savedLang);
            console.log('Translations loaded successfully ✅');
        })
        .catch(err => console.error('Failed to load translations ❌:', err));

    document.getElementById('langSwitcher')?.addEventListener('change', (e) => {
        applyLanguage(e.target.value);
        UI.showToast(`Language changed to ${e.target.value.toUpperCase()} 🌐`);
    });

    // ===== Core Utils =====
    const UI = {
        showToast: (msg) => {
            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.textContent = msg;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        },
        revealCards: () => {
            const cards = document.querySelectorAll('.card');
            cards.forEach((card, index) => {
                setTimeout(() => card.classList.add('show'), index * 100);
            });
        },
        toggleActive: (elements, target) => {
            elements.forEach(el => el.classList.remove('active'));
            target?.classList.add('active');
        },
        debounce: (func, delay) => {
            let timeout;
            return (...args) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), delay);
            };
        }
    };

    // ===== Hamburger Menu (Mobile) =====
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    hamburger?.addEventListener('click', () => navLinks?.classList.toggle('active'));

    // ===== Auth Flow (Event Delegation) =====
    const container = document.getElementById('container');
    if (container) {
        container.addEventListener('click', (e) => {
            if (e.target.id === 'signupLink' || e.target.id === 'signupBtn') {
                container.classList.add('signup-mode');
            } else if (e.target.id === 'loginLink' || e.target.id === 'loginBtn') {
                container.classList.remove('signup-mode');
            }
        });
    }

    // ===== Password Show/Hide =====
    document.body.addEventListener('click', (e) => {
        if (e.target.classList.contains('eye-icon')) {
            const target = document.getElementById(e.target.dataset.target);
            if (!target) return;
            const isPass = target.type === 'password';
            target.type = isPass ? 'text' : 'password';
            e.target.textContent = isPass ? '🙈' : '👁️';
        }
    });

    // ===== Form Submissions =====
    const handleAuth = (e, msg) => {
        e.preventDefault();
        UI.showToast(msg);
        localStorage.setItem('isLoggedIn', 'true'); // Set session flag
        setTimeout(() => window.location.href = 'dashboard', 1000);
    };
    document.getElementById('loginForm')?.addEventListener('submit', (e) => handleAuth(e, 'Authorizing... 🚀'));
    document.getElementById('signupForm')?.addEventListener('submit', (e) => handleAuth(e, 'Creating your account... 🌟'));

    // ===== Password Strength Logic =====
    const checkStrength = (password, bar, text) => {
        let strength = 0;
        if (password.length > 5) strength++;
        if (password.length > 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        const colors = ['#ef4444', '#f59e0b', '#10b981'];
        const widths = ['33%', '66%', '100%'];
        const labels = ['Weak', 'Medium', 'Strong'];

        if (bar && text) {
            bar.style.width = password ? widths[strength - 1] || '10%' : '0';
            bar.style.backgroundColor = colors[strength - 1] || '#ef4444';
            text.textContent = password ? labels[strength - 1] || 'Very Weak' : '';
        }
    };

    document.getElementById('signupPassword')?.addEventListener('input', (e) => {
        checkStrength(e.target.value, document.getElementById('signupStrengthBar'), document.getElementById('signupStrengthText'));
    });

    document.getElementById('loginPassword')?.addEventListener('input', (e) => {
        checkStrength(e.target.value, document.getElementById('loginStrengthBar'), document.getElementById('loginStrengthText'));
    });

    // ===== Global Page Navigation (SPA style for internal demo) =====
    document.body.addEventListener('click', (e) => {
        const link = e.target.closest('[data-section]');
        if (link) {
            const sectionId = link.dataset.section + '-section';
            const target = document.getElementById(sectionId);
            if (target) {
                e.preventDefault();
                UI.toggleActive(document.querySelectorAll('.content-section'), target);
                navLinks?.classList.remove('active');
            } else {
                // If file exists, let normal navigation happen
                return;
            }
        }
    });

    // ===== Search Filter for Cards =====
    const handleSearch = (e) => {
        const term = e.target.value.toLowerCase();
        document.querySelectorAll('.card').forEach(card => {
            const match = card.textContent.toLowerCase().includes(term);
            card.style.display = match ? '' : 'none';
            card.style.opacity = match ? '1' : '0';
        });
    };
    document.getElementById('searchInput')?.addEventListener('input', UI.debounce(handleSearch, 300));

    // ===== Live Clock =====
    const clock = document.getElementById('liveClock');
    if (clock) {
        function updateClock() {
            clock.textContent = new Date().toLocaleTimeString();
        }
        updateClock();
        setInterval(updateClock, 1000);
    }

    // ===== Floating Particles Background =====
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) {
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            const size = Math.random() * 8 + 4;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            particle.style.left = (Math.random() * 100) + '%';
            particle.style.top = (Math.random() * 100) + '%';
            particle.style.animationDelay = (Math.random() * 10) + 's';
            particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
            particlesContainer.appendChild(particle);
        }
    }

    // ===== Notification Bell Dropdown =====
    document.getElementById('notificationBell')?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('notificationDropdown')?.classList.toggle('active');
        document.getElementById('userDropdown')?.classList.remove('active');
    });

    // ===== User Avatar Dropdown =====
    document.getElementById('userAvatar')?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('userDropdown')?.classList.toggle('active');
        document.getElementById('notificationDropdown')?.classList.remove('active');
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
        document.getElementById('notificationDropdown')?.classList.remove('active');
        document.getElementById('userDropdown')?.classList.remove('active');
    });

    // ===== Card Click → Modal =====
    const featureModal = document.getElementById('featureModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('click', () => {
            const h3 = card.querySelector('h3');
            const p = card.querySelector('p');
            if (featureModal && modalTitle && modalDescription && h3) {
                modalTitle.textContent = h3.textContent || '';
                modalDescription.textContent = (p ? p.textContent : '') + ' — Feature activated!';
                featureModal.style.display = 'flex';
            }
        });
    });

    // Close Modal
    document.querySelector('.close-modal')?.addEventListener('click', () => {
        if (featureModal) featureModal.style.display = 'none';
    });

    // Close modal when clicking outside
    featureModal?.addEventListener('click', (e) => {
        if (e.target === featureModal) {
            featureModal.style.display = 'none';
        }
    });

    // ===== Forgot Password Modal Logic =====
    const forgotModal = document.getElementById('forgotPasswordModal');
    const forgotLink = document.getElementById('forgotPasswordLink');
    const closeForgotModal = document.getElementById('closeForgotModal');
    const sendResetBtn = document.getElementById('sendResetBtn');

    forgotLink?.addEventListener('click', (e) => {
        e.preventDefault();
        if (forgotModal) forgotModal.style.display = 'flex';
    });

    closeForgotModal?.addEventListener('click', () => {
        if (forgotModal) forgotModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === forgotModal) {
            forgotModal.style.display = 'none';
        }
    });

    sendResetBtn?.addEventListener('click', () => {
        const email = document.getElementById('resetEmail').value;
        if (email) {
            UI.showToast(`Reset link sent to ${email} 📧`);
            setTimeout(() => { if (forgotModal) forgotModal.style.display = 'none'; }, 2000);
        } else {
            UI.showToast('Please enter a valid email address.');
        }
    });

    // ===== FAQ Search Logic =====
    document.getElementById('faqSearchInput')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        document.querySelectorAll('.faq-item').forEach(item => {
            const questionText = item.querySelector('.faq-question')?.textContent.toLowerCase() || '';
            const answerText = item.querySelector('.faq-answer')?.textContent.toLowerCase() || '';

            if (questionText.includes(searchTerm) || answerText.includes(searchTerm)) {
                item.style.display = ''; // Show the item
            } else {
                item.style.display = 'none'; // Hide the item
            }
        });
    });

    // ===== FAQ Accordion Logic =====
    document.body.addEventListener('click', (e) => {
        const question = e.target.closest('.faq-question');
        if (question) {
            const item = question.parentElement;
            item.classList.toggle('active');
        }
    });

    // ===== Logout =====
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('isLoggedIn'); // Clear session
        alert('You have been logged out successfully. See you soon! 👋');
        window.location.href = 'index';
    });

    // ===== Dynamic Activity Table & Notifications =====
    const recentActivityTableBody = document.getElementById('recentActivityTableBody');
    const notificationCountElement = document.getElementById('notificationCount');
    const notificationDropdown = document.getElementById('notificationDropdown');

    // Initial sample notifications
    let notifications = [
        { id: 1, message: "New AI tool released!", type: "info", timestamp: new Date().toISOString() },
        { id: 2, message: "Your monthly report is ready", type: "report", timestamp: new Date().toISOString() },
        { id: 3, message: "Profile successfully updated", type: "success", timestamp: new Date().toISOString() },
        { id: 4, message: "Welcome bonus activated!", type: "success", timestamp: new Date().toISOString() }
    ];
    
    // Example activity data for simulation
    const simulatedActivities = [
        { activity: "activity_ai_content", source: "Marketing Bot", status: "status_completed" },
        { activity: "activity_analytics_export", source: "Admin System", status: "status_pending" },
        { activity: "activity_user_update", source: "User Interface", status: "status_completed" },
        { activity: "New Feature Released", source: "Dev Team", status: "status_completed" },
        { activity: "Security Breach Attempt", source: "Security System", status: "status_failed" }
    ];

    const updateNotificationsUI = () => {
        if (notificationCountElement && notificationDropdown) {
            notificationCountElement.textContent = String(notifications.length);
            notificationDropdown.innerHTML = ''; // Clear existing
            notifications.forEach(note => {
                const item = document.createElement('div');
                item.className = 'notification-item';
                item.textContent = note.message;
                // Optional: add click handler to mark as read or navigate
                item.addEventListener('click', () => {
                    UI.showToast(`Notification: ${note.message}`);
                    // Remove notification after click (or mark as read)
                    notifications = notifications.filter(n => n.id !== note.id);
                    updateNotificationsUI();
                });
                notificationDropdown.appendChild(item);
            });
        }
    };

    const addActivityToTable = (activityData) => {
        if (recentActivityTableBody) {
            const newRow = document.createElement('tr');
            const timeAgo = (Math.floor(Math.random() * 59) + 1) + " mins ago"; // Simulate recent time
            const translatedStatus = translations[localStorage.getItem('selectedLang') || 'en'][activityData.status] || activityData.status.replace('status_', '');
            const translatedActivity = translations[localStorage.getItem('selectedLang') || 'en'][activityData.activity] || activityData.activity;

            newRow.innerHTML = `
                <td>${translatedActivity}</td>
                <td>${activityData.source}</td>
                <td>${timeAgo}</td>
                <td><span class="status-badge ${activityData.status.replace('status_', '')}">${translatedStatus}</span></td>
            `;
            recentActivityTableBody.prepend(newRow); // Add to the top

            // Limit table rows to 5 for cleanliness
            if (recentActivityTableBody.children.length > 5) {
                recentActivityTableBody.removeChild(recentActivityTableBody.lastChild);
            }
        }
    };

    // Initial load of notifications
    updateNotificationsUI();

    // ===== Active Users Counter Animation =====
    const activeUsersElement = document.getElementById('activeUsersCount');
    if (activeUsersElement) {
        setInterval(() => {
            let currentCount = parseInt(activeUsersElement.textContent.replace(',', ''));
            const change = Math.floor(Math.random() * 21) - 10; // -10 to +10
            const newCount = Math.max(1000, currentCount + change);
            
            activeUsersElement.style.opacity = '0';
            setTimeout(() => {
                activeUsersElement.textContent = newCount.toLocaleString();
                activeUsersElement.style.opacity = '1';
            }, 300);
        }, 5000);
    }

    // Simulate new activity/notifications every 7-10 seconds
    let notificationIdCounter = notifications.length;
    setInterval(() => {
        const randomActivity = simulatedActivities[Math.floor(Math.random() * simulatedActivities.length)];
        notificationIdCounter++;
        const newNotification = { id: notificationIdCounter, message: `New Activity: ${randomActivity.activity} (${randomActivity.source})`, type: "activity", timestamp: new Date().toISOString() };
        notifications.unshift(newNotification); // Add to the beginning of notifications array
        UI.showToast(`New Notification: ${randomActivity.activity} 🔔`);
        updateNotificationsUI();
        addActivityToTable(randomActivity); // Also add to activity table
    }, Math.floor(Math.random() * 4000) + 7000); // Between 7 and 11 seconds

    // ===== Active Sessions Chart Initialization =====
    const sessionsCtx = document.getElementById('activeSessionsChart')?.getContext('2d');
    if (sessionsCtx) {
        const gradient = sessionsCtx.createLinearGradient(0, 0, 0, 350);
        gradient.addColorStop(0, 'rgba(0, 168, 232, 0.4)');
        gradient.addColorStop(1, 'rgba(0, 168, 232, 0)');

        new Chart(sessionsCtx, {
            type: 'line',
            data: {
                labels: ['12 AM', '4 AM', '8 AM', '12 PM', '4 PM', '8 PM', '11 PM'],
                datasets: [{
                    label: 'Active Sessions',
                    data: [450, 300, 800, 1240, 950, 1100, 1200],
                    borderColor: '#00a8e8',
                    backgroundColor: gradient,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#00a8e8'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: false, // Disable native tooltip
                        external: function(context) {
                            // Tooltip Element
                            let tooltipEl = document.getElementById('chartjs-tooltip');

                            // Create element on first render
                            if (!tooltipEl) {
                                tooltipEl = document.createElement('div');
                                tooltipEl.id = 'chartjs-tooltip';
                                document.body.appendChild(tooltipEl);
                            }

                            const tooltipModel = context.tooltip;
                            if (tooltipModel.opacity === 0) {
                                tooltipEl.style.opacity = 0;
                                return;
                            }

                            // Set Text
                            if (tooltipModel.body) {
                                const title = tooltipModel.title || [];
                                const body = tooltipModel.body.map(item => item.lines);
                                tooltipEl.innerHTML = `<table><thead><tr><th>${title[0] || 'Time'}</th></tr></thead><tbody><tr><td>${body[0]} Users</td></tr></tbody></table>`;
                            }

                            const position = context.chart.canvas.getBoundingClientRect();
                            tooltipEl.style.opacity = 1;
                            tooltipEl.style.left = position.left + window.pageXOffset + tooltipModel.caretX + 'px';
                            tooltipEl.style.top = position.top + window.pageYOffset + tooltipModel.caretY + 'px';
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: 'rgba(255, 255, 255, 0.5)' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: 'rgba(255, 255, 255, 0.5)' }
                    }
                }
            }
        });
    }

    // Initial card reveal for Tools/Support pages
    UI.revealCards();
});
// ...existing code...