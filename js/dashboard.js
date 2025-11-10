// ===== DASHBOARD FUNCTIONALITY =====

class DashboardManager {
    constructor() {
        this.widgets = {};
        this.isSidebarOpen = false;
        this.systemStats = {
            cpu: 45,
            memory: 67,
            network: 23
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeWidgets();
        this.startRealTimeUpdates();
        this.createFloatingParticles();
    }

    setupEventListeners() {
        // Menu toggle
        const menuToggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('sidebar');
        
        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        // Navigation items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleNavigation(item);
            });
        });

        // Quick action buttons
        document.querySelectorAll('.action-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleQuickAction(button);
            });
        });

        // Widget interactions
        this.setupWidgetInteractions();

        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isSidebarOpen && !e.target.closest('.sidebar') && !e.target.closest('#menu-toggle')) {
                this.closeSidebar();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    toggleSidebar() {
        const menuToggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('sidebar');
        
        if (this.isSidebarOpen) {
            this.closeSidebar();
        } else {
            this.openSidebar();
        }
    }

    openSidebar() {
        const menuToggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('sidebar');
        
        if (menuToggle && sidebar) {
            menuToggle.classList.add('active');
            sidebar.classList.add('active');
            this.isSidebarOpen = true;
        }
    }

    closeSidebar() {
        const menuToggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('sidebar');
        
        if (menuToggle && sidebar) {
            menuToggle.classList.remove('active');
            sidebar.classList.remove('active');
            this.isSidebarOpen = false;
        }
    }

    handleNavigation(item) {
        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(navItem => {
            navItem.classList.remove('active');
        });

        // Add active class to clicked item
        item.classList.add('active');

        // Handle navigation
        const screen = item.getAttribute('data-screen');
        if (screen && window.app) {
            window.app.navigateToScreen(screen);
        }
    }

    handleQuickAction(button) {
        const action = button.getAttribute('data-action');
        
        // Add click animation
        button.classList.add('btn-pulse');
        setTimeout(() => {
            button.classList.remove('btn-pulse');
        }, 200);

        switch (action) {
            case 'transfer':
                this.openTransfer();
                break;
            case 'deposit':
                this.showNotification('Deposit feature coming soon', 'info');
                break;
            case 'pay-bills':
                if (window.appsManager) {
                    window.appsManager.openApp('pay-bills');
                }
                break;
            case 'cards':
                if (window.appsManager) {
                    window.appsManager.openApp('credit-cards');
                }
                break;
            case 'loans':
                if (window.appsManager) {
                    window.appsManager.openApp('loans');
                }
                break;
            case 'chat':
                this.openChat();
                break;
            default:
                console.log(`Action ${action} not implemented`);
        }
    }

    openTransfer() {
        if (window.app) {
            window.app.navigateToScreen('transfer');
        }
    }

    openChat() {
        if (window.app) {
            window.app.navigateToScreen('chat');
        }
    }

    setupWidgetInteractions() {
        // System status widget
        const systemStatusWidget = document.querySelector('.system-status');
        if (systemStatusWidget) {
            systemStatusWidget.addEventListener('click', () => {
                this.showDetailedSystemInfo();
            });
        }

        // Recent activity widget
        const activityItems = document.querySelectorAll('.activity-item');
        activityItems.forEach(item => {
            item.addEventListener('click', () => {
                this.handleActivityClick(item);
            });
        });

        // Quick actions widget
        const actionButtons = document.querySelectorAll('.action-btn');
        actionButtons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                this.animateActionButton(button, true);
            });
            
            button.addEventListener('mouseleave', () => {
                this.animateActionButton(button, false);
            });
        });
    }

    animateActionButton(button, isHovering) {
        const icon = button.querySelector('i');
        const text = button.querySelector('span');
        
        if (isHovering) {
            icon.style.transform = 'scale(1.2)';
            text.style.transform = 'translateY(-2px)';
        } else {
            icon.style.transform = 'scale(1)';
            text.style.transform = 'translateY(0)';
        }
    }

    showDetailedSystemInfo() {
        // Create modal with detailed system information
        const modal = document.createElement('div');
        modal.className = 'system-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>System Information</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="system-details">
                        <div class="detail-item">
                            <span class="detail-label">CPU Usage</span>
                            <span class="detail-value">${this.systemStats.cpu}%</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Memory Usage</span>
                            <span class="detail-value">${this.systemStats.memory}%</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Network Activity</span>
                            <span class="detail-value">${this.systemStats.network}%</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Disk Usage</span>
                            <span class="detail-value">78%</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add modal styles
        if (!document.getElementById('modal-styles')) {
            const style = document.createElement('style');
            style.id = 'modal-styles';
            style.textContent = `
                .system-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    background: rgba(0, 0, 0, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                    backdrop-filter: blur(10px);
                }
                .modal-content {
                    background: var(--bg-card);
                    border: 1px solid var(--border-primary);
                    border-radius: var(--radius-xl);
                    min-width: 400px;
                    max-width: 600px;
                    backdrop-filter: blur(20px);
                }
                .modal-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: var(--spacing-lg);
                    border-bottom: 1px solid var(--border-primary);
                }
                .modal-close {
                    background: none;
                    border: none;
                    color: var(--text-secondary);
                    font-size: 1.5rem;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: var(--radius-sm);
                    transition: var(--transition-fast);
                }
                .modal-close:hover {
                    background: var(--bg-secondary);
                    color: var(--text-primary);
                }
                .modal-body {
                    padding: var(--spacing-lg);
                }
                .system-details {
                    display: grid;
                    gap: var(--spacing-md);
                }
                .detail-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: var(--spacing-md);
                    background: var(--bg-secondary);
                    border-radius: var(--radius-lg);
                }
                .detail-label {
                    color: var(--text-secondary);
                }
                .detail-value {
                    font-weight: 600;
                    color: var(--text-primary);
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(modal);

        // Close modal functionality
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });

        // Animate modal in
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
    }

    handleActivityClick(item) {
        const title = item.querySelector('.activity-title').textContent;
        this.showNotification(`Opening: ${title}`, 'info');
    }

    initializeWidgets() {
        // Initialize system status widget
        this.initializeSystemStatus();
        
        // Initialize recent activity widget
        this.initializeRecentActivity();
        
        // Initialize quick actions widget
        this.initializeQuickActions();
        
        // Initialize system info widget
        this.initializeSystemInfo();
    }

    initializeSystemStatus() {
        const progressBars = document.querySelectorAll('.progress');
        progressBars.forEach(bar => {
            const value = parseInt(bar.style.width) || 0;
            bar.style.width = '0%';
            
            setTimeout(() => {
                bar.style.width = `${value}%`;
            }, 500);
        });
    }

    initializeRecentActivity() {
        const activityItems = document.querySelectorAll('.activity-item');
        activityItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                item.style.transition = 'all 0.3s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 100);
        });
    }

    initializeQuickActions() {
        const actionButtons = document.querySelectorAll('.action-btn');
        actionButtons.forEach((button, index) => {
            button.style.opacity = '0';
            button.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                button.style.transition = 'all 0.3s ease';
                button.style.opacity = '1';
                button.style.transform = 'scale(1)';
            }, index * 100);
        });
    }

    initializeSystemInfo() {
        const infoItems = document.querySelectorAll('.info-item');
        infoItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(10px)';
            
            setTimeout(() => {
                item.style.transition = 'all 0.3s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }

    startRealTimeUpdates() {
        // Update system stats every 5 seconds
        setInterval(() => {
            this.updateSystemStats();
        }, 5000);

        // Update activity times every minute
        setInterval(() => {
            this.updateActivityTimes();
        }, 60000);
    }

    updateSystemStats() {
        // Update account balance if banking manager is available
        if (window.bankingManager) {
            window.bankingManager.updateAccountBalance();
        }
    }

    updateActivityTimes() {
        const timeElements = document.querySelectorAll('.activity-time');
        timeElements.forEach(element => {
            const currentText = element.textContent;
            if (currentText.includes('minutes ago')) {
                const minutes = parseInt(currentText) || 0;
                if (minutes < 60) {
                    element.textContent = `${minutes + 1} minutes ago`;
                } else {
                    element.textContent = '1 hour ago';
                }
            }
        });
    }

    createFloatingParticles() {
        const particlesContainer = document.querySelector('.floating-particles');
        if (!particlesContainer) return;

        // Create floating particles
        for (let i = 0; i < 15; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.animationDelay = `${Math.random() * 8}s`;
            particle.style.animationDuration = `${6 + Math.random() * 4}s`;
            particlesContainer.appendChild(particle);
        }
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + K: Open search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.openSearch();
        }
        
        // Ctrl/Cmd + M: Toggle sidebar
        if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
            e.preventDefault();
            this.toggleSidebar();
        }
        
        // Escape: Close sidebar
        if (e.key === 'Escape' && this.isSidebarOpen) {
            this.closeSidebar();
        }
    }

    openSearch() {
        this.showNotification('Search feature coming soon', 'info');
    }

    showNotification(message, type = 'info') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        }
    }
}

// Initialize dashboard manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('dashboard-screen')) {
        window.dashboardManager = new DashboardManager();
    }
}); 