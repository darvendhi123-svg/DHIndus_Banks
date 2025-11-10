// ===== APPLICATIONS MANAGER =====

class AppsManager {
    constructor() {
        this.apps = [];
        this.openApps = [];
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.appWindows = document.getElementById('app-windows');
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadApps();
        this.createAppWindows();
    }

    setupEventListeners() {
        // App card clicks
        document.querySelectorAll('.app-card').forEach(card => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const appName = card.getAttribute('data-app');
                if (appName) {
                    this.openApp(appName);
                }
            });
        });

        // Category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // Remove active class from all buttons
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                btn.classList.add('active');
                this.filterByCategory(btn.getAttribute('data-category'));
            });
        });

        // Search input
        const searchInput = document.getElementById('apps-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchApps(e.target.value);
            });
        }
    }

    loadApps() {
        // Get all app cards from the DOM
        const appCards = document.querySelectorAll('.app-card');
        this.apps = Array.from(appCards).map(card => ({
            name: card.getAttribute('data-app'),
            category: card.getAttribute('data-category'),
            element: card
        }));
    }

    filterByCategory(category) {
        this.currentCategory = category;
        
        // Update active category button
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-category') === category) {
                btn.classList.add('active');
            }
        });

        // Filter apps
        this.applyFilters();
    }

    searchApps(query) {
        this.searchQuery = query.toLowerCase();
        this.applyFilters();
    }

    applyFilters() {
        const appsGrid = document.getElementById('apps-grid');
        if (!appsGrid) return;

        this.apps.forEach(app => {
            const card = app.element;
            const matchesCategory = this.currentCategory === 'all' || 
                app.category.includes(this.currentCategory);
            const matchesSearch = !this.searchQuery || 
                app.name.toLowerCase().includes(this.searchQuery) ||
                card.querySelector('h3').textContent.toLowerCase().includes(this.searchQuery);

            if (matchesCategory && matchesSearch) {
                card.style.display = 'flex';
                card.style.animation = 'fadeIn 0.3s ease';
            } else {
                card.style.display = 'none';
            }
        });
    }

    openApp(appName) {
        // Check if app is already open
        if (this.isAppOpen(appName)) {
            this.focusApp(appName);
            return;
        }

        // Create app window
        const appWindow = this.createAppWindow(appName);
        if (appWindow) {
            this.openApps.push({
                name: appName,
                window: appWindow
            });
            this.appWindows.appendChild(appWindow);
            this.showNotification(`Opening ${appName}...`, 'info');
        }
    }

    isAppOpen(appName) {
        return this.openApps.some(app => app.name === appName);
    }

    focusApp(appName) {
        const app = this.openApps.find(app => app.name === appName);
        if (app && app.window) {
            app.window.style.zIndex = this.getHighestZIndex() + 1;
            app.window.classList.add('focused');
        }
    }

    getHighestZIndex() {
        let maxZ = 1000;
        this.openApps.forEach(app => {
            if (app.window) {
                const zIndex = parseInt(window.getComputedStyle(app.window).zIndex) || 1000;
                maxZ = Math.max(maxZ, zIndex);
            }
        });
        return maxZ;
    }

    createAppWindow(appName) {
        const window = document.createElement('div');
        window.className = 'app-window';
        window.dataset.appName = appName;
        window.style.zIndex = this.getHighestZIndex() + 1;

        const appInfo = this.getAppInfo(appName);
        
        window.innerHTML = `
            <div class="app-window-header">
                <div class="app-window-title">
                    <i class="${appInfo.icon}"></i>
                    <span>${appInfo.title}</span>
                </div>
                <div class="app-window-controls">
                    <button class="window-btn minimize" onclick="appsManager.minimizeApp('${appName}')">
                        <i class="fas fa-minus"></i>
                    </button>
                    <button class="window-btn maximize" onclick="appsManager.maximizeApp('${appName}')">
                        <i class="fas fa-square"></i>
                    </button>
                    <button class="window-btn close" onclick="appsManager.closeApp('${appName}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="app-window-content">
                ${appInfo.content}
            </div>
        `;

        // Make window draggable
        this.makeDraggable(window);

        return window;
    }

    getAppInfo(appName) {
        const appInfos = {
            'pay-bills': {
                title: 'Pay Bills',
                icon: 'fas fa-file-invoice-dollar',
                content: '<div class="bills-container"><h3>Pay Your Bills</h3><div class="bills-categories"><div class="bill-category"><i class="fas fa-bolt"></i><span>Electricity</span></div><div class="bill-category"><i class="fas fa-tint"></i><span>Water</span></div><div class="bill-category"><i class="fas fa-wifi"></i><span>Internet</span></div><div class="bill-category"><i class="fas fa-tv"></i><span>Cable TV</span></div><div class="bill-category"><i class="fas fa-gas-pump"></i><span>Gas</span></div><div class="bill-category"><i class="fas fa-phone"></i><span>Phone</span></div></div><div class="bill-form"><input type="text" placeholder="Enter biller name or customer ID" class="bill-input"><button class="bill-search-btn">Search</button></div><p class="bill-note">Select a category or search for your biller to pay your bills.</p></div>'
            },
            'credit-cards': {
                title: 'Credit Cards',
                icon: 'fas fa-credit-card',
                content: '<div class="cards-container"><h3>Your Credit Cards</h3><div class="card-list"><div class="card-item"><div class="card-icon"><i class="fas fa-credit-card"></i></div><div class="card-info"><h4>Premium Card</h4><p>****1234</p><p class="card-balance">Outstanding: ₹15,230.00</p></div><button class="card-action-btn">View Details</button></div><div class="card-item"><div class="card-icon"><i class="fas fa-credit-card"></i></div><div class="card-info"><h4>Gold Card</h4><p>****5678</p><p class="card-balance">Outstanding: ₹8,500.00</p></div><button class="card-action-btn">View Details</button></div></div><button class="card-pay-btn">Pay Credit Card Bill</button></div>'
            },
            'loans': {
                title: 'Loans',
                icon: 'fas fa-hand-holding-usd',
                content: '<div class="loans-container"><h3>Your Loans</h3><div class="loan-list"><div class="loan-item"><div class="loan-icon"><i class="fas fa-home"></i></div><div class="loan-info"><h4>Home Loan</h4><p>Loan Amount: ₹25,00,000.00</p><p>Outstanding: ₹18,50,000.00</p><p>EMI: ₹25,000/month</p></div><button class="loan-action-btn">View Details</button></div><div class="loan-item"><div class="loan-icon"><i class="fas fa-car"></i></div><div class="loan-info"><h4>Car Loan</h4><p>Loan Amount: ₹8,00,000.00</p><p>Outstanding: ₹6,50,000.00</p><p>EMI: ₹15,000/month</p></div><button class="loan-action-btn">View Details</button></div></div><button class="loan-apply-btn">Apply for New Loan</button></div>'
            },
            'investments': {
                title: 'Investments',
                icon: 'fas fa-chart-line',
                content: '<div class="investments-container"><h3>Your Investments</h3><div class="investment-summary"><div class="investment-item"><span>Total Investment</span><span>₹5,00,000.00</span></div><div class="investment-item"><span>Current Value</span><span>₹5,45,000.00</span></div><div class="investment-item"><span>Returns</span><span class="positive">+₹45,000.00 (+9%)</span></div></div><div class="investment-types"><div class="investment-type"><i class="fas fa-chart-bar"></i><span>Mutual Funds</span></div><div class="investment-type"><i class="fas fa-coins"></i><span>Fixed Deposits</span></div><div class="investment-type"><i class="fas fa-gem"></i><span>Gold</span></div></div><button class="invest-btn">Explore Investments</button></div>'
            },
            'insurance': {
                title: 'Insurance',
                icon: 'fas fa-shield-alt',
                content: '<div class="insurance-container"><h3>Your Insurance Policies</h3><div class="insurance-list"><div class="insurance-item"><div class="insurance-icon"><i class="fas fa-heart"></i></div><div class="insurance-info"><h4>Life Insurance</h4><p>Policy No: POL-123456</p><p>Premium: ₹12,000/year</p><p>Coverage: ₹50,00,000</p></div><button class="insurance-action-btn">View Policy</button></div><div class="insurance-item"><div class="insurance-icon"><i class="fas fa-user-md"></i></div><div class="insurance-info"><h4>Health Insurance</h4><p>Policy No: POL-789012</p><p>Premium: ₹8,000/year</p><p>Coverage: ₹5,00,000</p></div><button class="insurance-action-btn">View Policy</button></div></div><button class="insurance-buy-btn">Buy New Policy</button></div>'
            },
            'recharge': {
                title: 'Recharge',
                icon: 'fas fa-mobile-alt',
                content: '<div class="recharge-container"><h3>Mobile & DTH Recharge</h3><div class="recharge-tabs"><button class="recharge-tab active">Mobile</button><button class="recharge-tab">DTH</button></div><div class="recharge-form"><input type="tel" placeholder="Enter mobile number" class="recharge-input"><select class="recharge-operator"><option>Select Operator</option><option>Airtel</option><option>Jio</option><option>Vodafone</option><option>BSNL</option></select><select class="recharge-amount"><option>Select Amount</option><option>₹99</option><option>₹149</option><option>₹199</option><option>₹299</option><option>₹399</option><option>₹499</option></select><button class="recharge-btn">Recharge Now</button></div></div>'
            },
            'tax': {
                title: 'Tax Payment',
                icon: 'fas fa-receipt',
                content: '<div class="tax-container"><h3>Tax Payments</h3><div class="tax-types"><div class="tax-type"><i class="fas fa-file-invoice"></i><span>Income Tax</span></div><div class="tax-type"><i class="fas fa-receipt"></i><span>GST</span></div><div class="tax-type"><i class="fas fa-building"></i><span>Property Tax</span></div></div><div class="tax-form"><input type="text" placeholder="Enter Tax ID or PAN" class="tax-input"><button class="tax-search-btn">Search</button></div><p class="tax-note">Pay your taxes online securely. Select a tax type to proceed.</p></div>'
            },
            'checkbook': {
                title: 'Request Checkbook',
                icon: 'fas fa-book',
                content: '<div class="checkbook-container"><h3>Request New Checkbook</h3><div class="checkbook-form"><select class="checkbook-account"><option>Select Account</option><option>Savings Account (****1234)</option><option>Current Account (****5678)</option></select><input type="number" placeholder="Number of leaves (25/50/100)" class="checkbook-leaves" min="25" max="100" step="25"><input type="text" placeholder="Delivery Address" class="checkbook-address"><button class="checkbook-request-btn">Request Checkbook</button></div><p class="checkbook-note">Your checkbook will be delivered within 7-10 business days.</p></div>'
            }
        };

        return appInfos[appName] || {
            title: appName.charAt(0).toUpperCase() + appName.slice(1).replace(/-/g, ' '),
            icon: 'fas fa-window-maximize',
            content: `<div class="app-placeholder"><p>${appName.replace(/-/g, ' ')} service</p><p>Feature coming soon</p></div>`
        };
    }

    makeDraggable(window) {
        const header = window.querySelector('.app-window-header');
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;

        header.addEventListener('mousedown', (e) => {
            if (e.target.closest('.app-window-controls')) return;
            
            isDragging = true;
            initialX = e.clientX - window.offsetLeft;
            initialY = e.clientY - window.offsetTop;
            window.classList.add('dragging');
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
            
            window.style.left = currentX + 'px';
            window.style.top = currentY + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                window.classList.remove('dragging');
            }
        });
    }

    minimizeApp(appName) {
        const app = this.openApps.find(app => app.name === appName);
        if (app && app.window) {
            app.window.classList.add('minimized');
        }
    }

    maximizeApp(appName) {
        const app = this.openApps.find(app => app.name === appName);
        if (app && app.window) {
            app.window.classList.toggle('maximized');
        }
    }

    closeApp(appName) {
        const appIndex = this.openApps.findIndex(app => app.name === appName);
        if (appIndex !== -1) {
            const app = this.openApps[appIndex];
            if (app.window) {
                app.window.style.opacity = '0';
                app.window.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    if (app.window.parentNode) {
                        app.window.parentNode.removeChild(app.window);
                    }
                }, 300);
            }
            this.openApps.splice(appIndex, 1);
            this.showNotification(`${appName} closed`, 'info');
        }
    }

    createAppWindows() {
        if (!this.appWindows) {
            this.appWindows = document.createElement('div');
            this.appWindows.id = 'app-windows';
            this.appWindows.className = 'app-windows-container';
            document.body.appendChild(this.appWindows);
        }
    }

    // Calculator functionality
    calcInput(value) {
        const display = document.getElementById('calc-display');
        if (!display) return;

        if (value === 'C') {
            display.textContent = '0';
            this.calcValue = '';
        } else if (value === 'CE') {
            display.textContent = '0';
        } else if (value === '=') {
            try {
                const result = eval(this.calcValue || '0');
                display.textContent = result;
                this.calcValue = result.toString();
            } catch (e) {
                display.textContent = 'Error';
                this.calcValue = '';
            }
        } else {
            if (display.textContent === '0' && value !== '.') {
                display.textContent = value;
            } else {
                display.textContent += value;
            }
            this.calcValue = (this.calcValue || '') + value;
        }
    }

    showNotification(message, type = 'info') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        }
    }
}

// Initialize apps manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('apps-screen') || document.getElementById('app-windows')) {
        window.appsManager = new AppsManager();
    }
});
