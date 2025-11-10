// ===== BANKING FUNCTIONALITY =====

class BankingManager {
    constructor() {
        this.bankingData = Storage.get('bankingData');
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTransactions();
        this.updateAccountBalance();
    }

    setupEventListeners() {
        // Transfer form
        const transferForm = document.getElementById('transfer-form');
        if (transferForm) {
            transferForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleTransfer();
            });
        }

        // Quick transfer buttons
        document.querySelectorAll('.quick-transfer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const account = btn.getAttribute('data-account');
                const name = btn.getAttribute('data-name');
                this.fillQuickTransfer(account, name);
            });
        });

        // Transaction filter
        const transactionFilter = document.getElementById('transaction-filter');
        if (transactionFilter) {
            transactionFilter.addEventListener('change', (e) => {
                this.filterTransactions(e.target.value);
            });
        }

        // Date filter
        const dateFilter = document.getElementById('transaction-date-filter');
        if (dateFilter) {
            dateFilter.addEventListener('change', (e) => {
                this.filterByDate(e.target.value);
            });
        }

        // View all transactions button
        document.querySelectorAll('.view-all-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const screen = btn.getAttribute('data-screen');
                if (window.app) {
                    window.app.navigateToScreen(screen);
                }
            });
        });

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }

        // Update username display
        this.updateUsernameDisplay();
    }

    updateUsernameDisplay() {
        const username = localStorage.getItem('currentUsername');
        const displayElement = document.getElementById('display-username');
        if (displayElement && username) {
            displayElement.textContent = username;
        }
    }

    updateAccountBalance() {
        if (!this.bankingData) return;
        
        const balanceElement = document.getElementById('account-balance');
        if (balanceElement) {
            balanceElement.textContent = `₹${this.bankingData.accountBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
    }

    loadTransactions() {
        if (!this.bankingData || !this.bankingData.transactions) return;

        // Load recent transactions on dashboard
        const recentTransactions = document.getElementById('recent-transactions');
        if (recentTransactions && recentTransactions.children.length === 0) {
            const recent = this.bankingData.transactions.slice(0, 4);
            recent.forEach(transaction => {
                this.addTransactionToDashboard(transaction, recentTransactions);
            });
        }

        // Load all transactions on transactions screen
        const transactionsList = document.getElementById('transactions-list');
        if (transactionsList) {
            this.renderAllTransactions(transactionsList);
        }
    }

    addTransactionToDashboard(transaction, container) {
        const transactionItem = document.createElement('div');
        transactionItem.className = 'transaction-item';
        
        const isIncome = transaction.type === 'income';
        const iconClass = isIncome ? 'income' : 'expense';
        const icon = isIncome ? 'fa-arrow-down' : (transaction.type === 'transfer' ? 'fa-exchange-alt' : 'fa-arrow-up');
        const amountClass = isIncome ? 'income' : 'expense';
        const amountSign = isIncome ? '+' : '';
        
        transactionItem.innerHTML = `
            <div class="transaction-icon ${iconClass}">
                <i class="fas ${icon}"></i>
            </div>
            <div class="transaction-details">
                <span class="transaction-title">${transaction.title}</span>
                <span class="transaction-date">${this.formatTransactionDate(transaction.date)}</span>
            </div>
            <div class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(transaction.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        `;
        
        container.appendChild(transactionItem);
    }

    renderAllTransactions(container) {
        container.innerHTML = '';
        
        if (!this.bankingData || !this.bankingData.transactions) {
            container.innerHTML = '<div class="no-transactions">No transactions found</div>';
            return;
        }

        const transactions = [...this.bankingData.transactions].reverse(); // Show newest first
        
        transactions.forEach(transaction => {
            const transactionItem = document.createElement('div');
            transactionItem.className = 'transaction-item';
            
            const isIncome = transaction.type === 'income';
            const iconClass = isIncome ? 'income' : 'expense';
            const icon = isIncome ? 'fa-arrow-down' : (transaction.type === 'transfer' ? 'fa-exchange-alt' : 'fa-arrow-up');
            const amountClass = isIncome ? 'income' : 'expense';
            const amountSign = isIncome ? '+' : '';
            
            transactionItem.innerHTML = `
                <div class="transaction-icon ${iconClass}">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="transaction-details">
                    <span class="transaction-title">${transaction.title}</span>
                    <span class="transaction-description">${transaction.description || ''}</span>
                    <span class="transaction-date">${this.formatTransactionDate(transaction.date)}</span>
                </div>
                <div class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(transaction.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            `;
            
            container.appendChild(transactionItem);
        });
    }

    formatTransactionDate(date) {
        const transactionDate = new Date(date);
        const now = new Date();
        const diffTime = Math.abs(now - transactionDate);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return `Today, ${transactionDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
        } else if (diffDays === 1) {
            return `Yesterday, ${transactionDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return transactionDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        }
    }

    filterTransactions(type) {
        const transactionsList = document.getElementById('transactions-list');
        if (!transactionsList || !this.bankingData) return;

        let transactions = this.bankingData.transactions;
        
        if (type !== 'all') {
            transactions = transactions.filter(t => t.type === type);
        }

        const container = document.createElement('div');
        transactions.reverse().forEach(transaction => {
            const transactionItem = document.createElement('div');
            transactionItem.className = 'transaction-item';
            
            const isIncome = transaction.type === 'income';
            const iconClass = isIncome ? 'income' : 'expense';
            const icon = isIncome ? 'fa-arrow-down' : (transaction.type === 'transfer' ? 'fa-exchange-alt' : 'fa-arrow-up');
            const amountClass = isIncome ? 'income' : 'expense';
            const amountSign = isIncome ? '+' : '';
            
            transactionItem.innerHTML = `
                <div class="transaction-icon ${iconClass}">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="transaction-details">
                    <span class="transaction-title">${transaction.title}</span>
                    <span class="transaction-description">${transaction.description || ''}</span>
                    <span class="transaction-date">${this.formatTransactionDate(transaction.date)}</span>
                </div>
                <div class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(transaction.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            `;
            
            container.appendChild(transactionItem);
        });

        transactionsList.innerHTML = '';
        transactionsList.appendChild(container);
    }

    filterByDate(date) {
        if (!date) return;
        
        const transactionsList = document.getElementById('transactions-list');
        if (!transactionsList || !this.bankingData) return;

        const filterDate = new Date(date);
        const transactions = this.bankingData.transactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate.toDateString() === filterDate.toDateString();
        });

        const container = document.createElement('div');
        if (transactions.length === 0) {
            container.innerHTML = '<div class="no-transactions">No transactions found for this date</div>';
        } else {
            transactions.reverse().forEach(transaction => {
                const transactionItem = document.createElement('div');
                transactionItem.className = 'transaction-item';
                
                const isIncome = transaction.type === 'income';
                const iconClass = isIncome ? 'income' : 'expense';
                const icon = isIncome ? 'fa-arrow-down' : (transaction.type === 'transfer' ? 'fa-exchange-alt' : 'fa-arrow-up');
                const amountClass = isIncome ? 'income' : 'expense';
                const amountSign = isIncome ? '+' : '';
                
                transactionItem.innerHTML = `
                    <div class="transaction-icon ${iconClass}">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div class="transaction-details">
                        <span class="transaction-title">${transaction.title}</span>
                        <span class="transaction-description">${transaction.description || ''}</span>
                        <span class="transaction-date">${this.formatTransactionDate(transaction.date)}</span>
                    </div>
                    <div class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(transaction.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                `;
                
                container.appendChild(transactionItem);
            });
        }

        transactionsList.innerHTML = '';
        transactionsList.appendChild(container);
    }

    fillQuickTransfer(account, name) {
        const toAccountInput = document.getElementById('to-account');
        const beneficiaryInput = document.getElementById('beneficiary-name');
        
        if (toAccountInput) {
            toAccountInput.value = account;
        }
        if (beneficiaryInput) {
            beneficiaryInput.value = name;
        }
    }

    async handleTransfer() {
        const fromAccount = document.getElementById('from-account').value;
        const toAccount = document.getElementById('to-account').value;
        const beneficiaryName = document.getElementById('beneficiary-name').value;
        const amount = parseFloat(document.getElementById('transfer-amount').value);
        const remarks = document.getElementById('transfer-remarks').value;

        // Validation
        if (!toAccount || !beneficiaryName || !amount || amount <= 0) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        if (!this.bankingData) {
            this.showNotification('Banking data not initialized', 'error');
            return;
        }

        if (amount > this.bankingData.accountBalance) {
            this.showNotification('Insufficient balance', 'error');
            return;
        }

        // Confirm transfer
        const confirmTransfer = confirm(`Transfer ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} to ${beneficiaryName} (${toAccount})?`);
        if (!confirmTransfer) {
            return;
        }

        // Simulate transfer processing
        this.showNotification('Processing transfer...', 'info');

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Update balance
        this.bankingData.accountBalance -= amount;

        // Add transaction
        const transaction = {
            id: Date.now(),
            type: 'transfer',
            title: `Transfer to ${beneficiaryName}`,
            amount: -amount,
            date: new Date(),
            description: remarks || `Transfer to ${toAccount}`
        };

        if (!this.bankingData.transactions) {
            this.bankingData.transactions = [];
        }
        this.bankingData.transactions.push(transaction);

        // Save to storage
        Storage.set('bankingData', this.bankingData);

        // Update UI
        this.updateAccountBalance();
        this.loadTransactions();

        // Reset form
        document.getElementById('transfer-form').reset();

        // Show success
        this.showNotification('Transfer successful!', 'success');

        // Navigate to transactions
        setTimeout(() => {
            if (window.app) {
                window.app.navigateToScreen('transactions');
            }
        }, 1500);
    }

    handleLogout() {
        if (confirm('Are you sure you want to logout?')) {
            // Clear session data
            localStorage.removeItem('currentUsername');
            
            // Navigate to login
            if (window.app) {
                window.app.navigateToScreen('login');
            }
            
            this.showNotification('Logged out successfully', 'success');
        }
    }

    showNotification(message, type = 'info') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        }
    }
}

// Initialize banking manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('dashboard-screen') || document.getElementById('transfer-screen')) {
        window.bankingManager = new BankingManager();
    }
});

