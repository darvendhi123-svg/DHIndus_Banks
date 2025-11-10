// ===== MAIN APPLICATION LOGIC =====

class DarvenApp {
    constructor() {
        this.currentScreen = 'login';
        this.screens = ['login', 'dashboard', 'chat', 'apps', 'transactions', 'transfer', 'accounts'];
        this.isLoading = true;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startLoadingSequence();
        this.updateSystemTime();
        setInterval(() => this.updateSystemTime(), 1000);
    }

    setupEventListeners() {
        // Global event listeners
        document.addEventListener('DOMContentLoaded', () => {
            this.hideLoadingScreen();
        });

        // Navigation event listeners
        document.querySelectorAll('[data-screen]').forEach(element => {
            element.addEventListener('click', (e) => {
                e.preventDefault();
                const targetScreen = element.getAttribute('data-screen');
                this.navigateToScreen(targetScreen);
            });
        });

        // Menu toggle
        const menuToggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('sidebar');
        
        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                menuToggle.classList.toggle('active');
                sidebar.classList.toggle('active');
            });
        }

        // Quick action buttons
        document.querySelectorAll('[data-action]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const action = button.getAttribute('data-action');
                this.handleQuickAction(action);
            });
        });
    }

    startLoadingSequence() {
        const loadingProgress = document.querySelector('.loading-progress');
        const loadingText = document.querySelector('.loading-text');
            const loadingSteps = [
            'Initializing secure banking...',
            'Loading account modules...',
            'Establishing secure connection...',
            'Preparing banking interface...',
            'Banking platform ready!'
        ];

        let currentStep = 0;
        const progressInterval = setInterval(() => {
            if (currentStep < loadingSteps.length) {
                if (loadingText) {
                    loadingText.textContent = loadingSteps[currentStep];
                }
                if (loadingProgress) {
                    loadingProgress.style.width = `${((currentStep + 1) / loadingSteps.length) * 100}%`;
                }
                currentStep++;
            } else {
                clearInterval(progressInterval);
                setTimeout(() => {
                    this.hideLoadingScreen();
                }, 500);
            }
        }, 600);
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                this.isLoading = false;
                this.showScreen('login');
            }, 500);
        }
    }

    navigateToScreen(screenName) {
        if (this.screens.includes(screenName)) {
            this.hideCurrentScreen();
            setTimeout(() => {
                this.showScreen(screenName);
                this.currentScreen = screenName;
                this.updateNavigation();
            }, 300);
        }
    }

    hideCurrentScreen() {
        const currentScreenElement = document.getElementById(`${this.currentScreen}-screen`);
        if (currentScreenElement) {
            currentScreenElement.classList.add('screen-transition-out');
            setTimeout(() => {
                currentScreenElement.classList.add('hidden');
                currentScreenElement.classList.remove('screen-transition-out');
            }, 300);
        }
    }

    showScreen(screenName) {
        const screenElement = document.getElementById(`${screenName}-screen`);
        if (screenElement) {
            screenElement.classList.remove('hidden');
            screenElement.classList.add('screen-transition');
            setTimeout(() => {
                screenElement.classList.remove('screen-transition');
            }, 500);
        }
    }

    updateNavigation() {
        // Update sidebar navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-screen') === this.currentScreen) {
                item.classList.add('active');
            }
        });
    }

    updateSystemTime() {
        const timeElement = document.getElementById('system-time');
        if (timeElement) {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            timeElement.textContent = timeString;
        }
    }

    handleQuickAction(action) {
        switch (action) {
            case 'transfer':
                this.navigateToScreen('transfer');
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
                this.navigateToScreen('chat');
                break;
            default:
                console.log(`Action ${action} not implemented`);
        }
    }

    openApp(appName) {
        // This will be handled by the apps.js file
        if (window.appsManager) {
            window.appsManager.openApp(appName);
        }
    }

    // Utility methods
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('fade-in');
        }, 100);
        
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    updateSystemStatus() {
        // Simulate real-time system status updates
        const statusItems = document.querySelectorAll('.status-item');
        statusItems.forEach(item => {
            const progressBar = item.querySelector('.progress');
            const valueElement = item.querySelector('.status-value');
            
            if (progressBar && valueElement) {
                const currentValue = parseInt(progressBar.style.width) || 0;
                const newValue = Math.max(0, Math.min(100, currentValue + (Math.random() - 0.5) * 10));
                
                progressBar.style.width = `${newValue}%`;
                valueElement.textContent = `${Math.round(newValue)}%`;
            }
        });
    }
}

// ===== GLOBAL UTILITIES =====

// Debounce function for performance optimization
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Smooth scroll utility
function smoothScrollTo(element, duration = 500) {
    const targetPosition = element.offsetTop;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = ease(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
    }

    function ease(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
}

// Local storage utilities
const Storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    },
    
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    },
    
    remove: (key) => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing from localStorage:', error);
        }
    }
};

// Theme management
class ThemeManager {
    constructor() {
        this.currentTheme = Storage.get('theme', 'dark');
        this.applyTheme();
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        Storage.set('theme', this.currentTheme);
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
    }

    setTheme(theme) {
        this.currentTheme = theme;
        this.applyTheme();
    }
}

// Initialize the application
let app;
let themeManager;

document.addEventListener('DOMContentLoaded', () => {
    app = new DarvenApp();
    window.app = app;
    themeManager = new ThemeManager();
    
    // Start system status updates
    setInterval(() => {
        if (app.currentScreen === 'dashboard') {
            app.updateSystemStatus();
        }
    }, 5000);
});

// Export for use in other modules
window.DarvenApp = DarvenApp;
window.Storage = Storage;
window.ThemeManager = ThemeManager; 