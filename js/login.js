// ===== LOGIN SCREEN FUNCTIONALITY =====

class LoginManager {
    constructor() {
        this.form = document.getElementById('login-form');
        this.usernameInput = document.getElementById('username');
        this.passwordInput = document.getElementById('password');
        this.phoneInput = document.getElementById('phone');
        this.emailInput = document.getElementById('email');
        this.rememberCheckbox = document.getElementById('remember');
        this.loginBtn = document.querySelector('.login-btn');
        this.forgotPasswordLink = document.querySelector('.forgot-password');
        this.currentPhase = 1;
        this.phase1 = document.getElementById('login-phase-1');
        this.phase2 = document.getElementById('login-phase-2');
        this.nextPhaseBtn = document.getElementById('next-phase-btn');
        this.backPhaseBtn = document.getElementById('back-phase-btn');
        this.phaseSteps = document.querySelectorAll('.phase-step');
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSavedCredentials();
        this.createParticleEffects();
        this.updateSecurityStatus();
    }

    updateSecurityStatus() {
        const forgotPasswordLink = document.querySelector('.forgot-password');
        if (forgotPasswordLink) {
            const hasSecurityCode = Storage.get('securityCode');
            if (hasSecurityCode) {
                forgotPasswordLink.innerHTML = '<i class="fas fa-shield-alt"></i> Forgot Password? (Secured)';
                forgotPasswordLink.style.color = '#10b981';
            } else {
                forgotPasswordLink.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Forgot Password? (Setup Required)';
                forgotPasswordLink.style.color = '#f59e0b';
            }
        }
    }

    setupEventListeners() {
        // Form submission
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Phase navigation buttons
        if (this.nextPhaseBtn) {
            this.nextPhaseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.goToPhase2();
            });
        }

        if (this.backPhaseBtn) {
            this.backPhaseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.goToPhase1();
            });
        }

        // Input focus effects
        if (this.usernameInput) {
            this.usernameInput.addEventListener('focus', () => this.handleInputFocus(this.usernameInput));
            this.usernameInput.addEventListener('blur', () => this.handleInputBlur(this.usernameInput));
            this.usernameInput.addEventListener('input', () => this.handleInputChange(this.usernameInput));
        }

        if (this.passwordInput) {
            this.passwordInput.addEventListener('focus', () => this.handleInputFocus(this.passwordInput));
            this.passwordInput.addEventListener('blur', () => this.handleInputBlur(this.passwordInput));
            this.passwordInput.addEventListener('input', () => this.handleInputChange(this.passwordInput));
        }

        if (this.phoneInput) {
            this.phoneInput.addEventListener('focus', () => this.handleInputFocus(this.phoneInput));
            this.phoneInput.addEventListener('blur', () => this.handleInputBlur(this.phoneInput));
            this.phoneInput.addEventListener('input', () => this.handleInputChange(this.phoneInput));
        }

        if (this.emailInput) {
            this.emailInput.addEventListener('focus', () => this.handleInputFocus(this.emailInput));
            this.emailInput.addEventListener('blur', () => this.handleInputBlur(this.emailInput));
            this.emailInput.addEventListener('input', () => this.handleInputChange(this.emailInput));
        }

        // Remember me checkbox
        if (this.rememberCheckbox) {
            this.rememberCheckbox.addEventListener('change', () => this.handleRememberChange());
        }

        // Forgot password
        if (this.forgotPasswordLink) {
            this.forgotPasswordLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleForgotPassword();
            });
        }

        // Enter key navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                if (this.currentPhase === 1 && document.activeElement === this.phoneInput) {
                    e.preventDefault();
                    this.goToPhase2();
                } else if (this.currentPhase === 2 && document.activeElement === this.passwordInput) {
                    // Form will submit naturally
                }
            }
        });
    }

    handleInputFocus(input) {
        const container = input.closest('.input-container');
        if (container) {
            container.classList.add('focused');
            this.animateInputLine(container, true);
        }
    }

    handleInputBlur(input) {
        const container = input.closest('.input-container');
        if (container) {
            container.classList.remove('focused');
            if (!input.value) {
                this.animateInputLine(container, false);
            }
        }
    }

    handleInputChange(input) {
        const container = input.closest('.input-container');
        if (container) {
            if (input.value) {
                container.classList.add('has-value');
            } else {
                container.classList.remove('has-value');
            }
        }
    }

    animateInputLine(container, expand) {
        const line = container.querySelector('.input-line');
        if (line) {
            if (expand) {
                line.style.width = '100%';
            } else {
                line.style.width = '0%';
            }
        }
    }

    handleRememberChange() {
        if (this.rememberCheckbox.checked) {
            this.showNotification('Credentials will be saved securely', 'info');
        }
    }

    handleForgotPassword() {
        // Check if security code is set up
        const savedSecurityCode = Storage.get('securityCode');
        
        if (!savedSecurityCode) {
            // First time setup - create security code
            this.setupSecurityCode();
            return;
        }
        
        // Ask for security code
        const securityCode = prompt('🔐 Security Verification Required\n\nPlease enter your security code:\n\n💡 Need help? Enter "help" for assistance');
        
        if (!securityCode) {
            this.showNotification('Security verification cancelled', 'warning');
            return;
        }
        
        if (securityCode.toLowerCase() === 'help') {
            this.showSecurityCodeHelp();
            return;
        }
        
        // Verify security code
        if (!this.verifySecurityCode(securityCode, savedSecurityCode)) {
            this.showNotification('Invalid security code. Access denied.', 'error');
            return;
        }
        
        // Show options for password recovery
        this.showPasswordRecoveryOptions();
    }

    setupSecurityCode() {
        const setupChoice = confirm('🔐 Security Code Setup\n\nYou need to set up a security code for password recovery.\n\nThis code will be required when accessing password recovery options.\n\nWould you like to set up a security code now?');
        
        if (!setupChoice) {
            this.showNotification('Security code setup cancelled', 'info');
            return;
        }
        
        // Generate a suggested security code
        const suggestedCode = this.generateSecurityCode();
        
        const securityCode = prompt(`🔐 Create Security Code\n\nSuggested code: ${suggestedCode}\n\nOr enter your own security code:\n\nRequirements:\n• Minimum 4 characters\n• Must contain at least one letter\n• Must contain at least one number`);
        
        if (!securityCode) {
            this.showNotification('Security code setup cancelled', 'warning');
            return;
        }
        
        if (!this.verifySecurityCode(securityCode)) {
            this.showNotification('Invalid security code format. Please try again.', 'error');
            return;
        }
        
        // Save the security code
        try {
            Storage.set('securityCode', this.encryptData(securityCode));
            this.showNotification('Security code saved successfully!', 'success');
            this.updateSecurityStatus(); // Update the visual indicator
            
            // Now show password recovery options
            this.showPasswordRecoveryOptions();
        } catch (error) {
            console.error('Error saving security code:', error);
            this.showNotification('Failed to save security code', 'error');
        }
    }

    showPasswordRecoveryOptions() {
        const options = [
            'Clear saved credentials',
            'Reset password (coming soon)',
            'Contact support (coming soon)',
            'Change security code'
        ];
        
        const option = prompt('✅ Security Verified!\n\nPassword Recovery Options:\n\n' + 
            options.map((opt, index) => `${index + 1}. ${opt}`).join('\n') + 
            '\n\nEnter option number (1-4):');
        
        if (option === '1') {
            this.clearSavedCredentials();
            this.usernameInput.value = '';
            this.passwordInput.value = '';
            this.rememberCheckbox.checked = false;
            this.handleInputChange(this.usernameInput);
            this.handleInputChange(this.passwordInput);
            
            // Remove auto-login button if it exists
            const autoLoginBtn = document.getElementById('auto-login-btn');
            if (autoLoginBtn) {
                autoLoginBtn.remove();
            }
            
            this.showNotification('Saved credentials cleared successfully', 'success');
            this.updateSecurityStatus(); // Update the visual indicator
        } else if (option === '2' || option === '3') {
            this.showNotification('This feature is coming soon!', 'info');
        } else if (option === '4') {
            this.changeSecurityCode();
        }
    }

    changeSecurityCode() {
        const currentCode = prompt('🔐 Change Security Code\n\nPlease enter your current security code:');
        
        if (!currentCode) {
            this.showNotification('Security code change cancelled', 'warning');
            return;
        }
        
        const savedSecurityCode = Storage.get('securityCode');
        if (!this.verifySecurityCode(currentCode, savedSecurityCode)) {
            this.showNotification('Invalid current security code', 'error');
            return;
        }
        
        const newCode = prompt('🔐 New Security Code\n\nPlease enter your new security code:\n\nRequirements:\n• Minimum 4 characters\n• Must contain at least one letter\n• Must contain at least one number');
        
        if (!newCode) {
            this.showNotification('Security code change cancelled', 'warning');
            return;
        }
        
        if (!this.verifySecurityCode(newCode)) {
            this.showNotification('Invalid new security code format', 'error');
            return;
        }
        
        try {
            Storage.set('securityCode', this.encryptData(newCode));
            this.showNotification('Security code changed successfully!', 'success');
            this.updateSecurityStatus(); // Update the visual indicator
        } catch (error) {
            console.error('Error changing security code:', error);
            this.showNotification('Failed to change security code', 'error');
        }
    }

    showSecurityCodeHelp() {
        const helpOptions = [
            'Show security code requirements',
            'Generate a new security code',
            'Reset security code (requires re-setup)',
            'Back to password recovery'
        ];
        
        const helpChoice = prompt('🔐 Security Code Help\n\n' + 
            helpOptions.map((opt, index) => `${index + 1}. ${opt}`).join('\n') + 
            '\n\nEnter option number (1-4):');
        
        if (helpChoice === '1') {
            this.showSecurityCodeHint();
        } else if (helpChoice === '2') {
            const newCode = this.generateSecurityCode();
            alert(`🔐 Generated Security Code\n\nYour new security code: ${newCode}\n\nPlease remember this code for future use!`);
        } else if (helpChoice === '3') {
            const resetChoice = confirm('⚠️ Reset Security Code\n\nThis will remove your current security code and require you to set up a new one.\n\nAre you sure you want to reset?');
            if (resetChoice) {
                Storage.remove('securityCode');
                this.showNotification('Security code reset. You will need to set up a new one.', 'info');
                this.updateSecurityStatus(); // Update the visual indicator
            }
        } else if (helpChoice === '4') {
            this.handleForgotPassword();
        }
    }

    verifySecurityCode(code, savedCode = null) {
        // Basic format validation
        if (!code || code.length < 4) {
            return false;
        }
        
        const hasNumber = /\d/.test(code);
        const hasLetter = /[a-zA-Z]/.test(code);
        
        if (!hasNumber || !hasLetter) {
            return false;
        }
        
        // If savedCode is provided, verify against it
        if (savedCode) {
            try {
                const decryptedSavedCode = this.decryptData(savedCode);
                return code === decryptedSavedCode;
            } catch (error) {
                console.error('Error decrypting saved security code:', error);
                return false;
            }
        }
        
        return true; // Format is valid
    }

    generateSecurityCode() {
        // Generate a random security code for demo purposes
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        let code = '';
        
        // Add 2 random letters
        for (let i = 0; i < 2; i++) {
            code += letters.charAt(Math.floor(Math.random() * letters.length));
        }
        
        // Add 2 random numbers
        for (let i = 0; i < 2; i++) {
            code += numbers.charAt(Math.floor(Math.random() * numbers.length));
        }
        
        // Shuffle the code
        return code.split('').sort(() => Math.random() - 0.5).join('');
    }

    showSecurityCodeHint() {
        // Show a hint about the security code format
        const hint = `
🔐 Security Code Requirements:
• Minimum 4 characters
• Must contain at least one letter
• Must contain at least one number

💡 Demo Code Examples: A1B2, 123A, X9Y8
        `;
        
        alert(hint);
    }

    goToPhase2() {
        const username = this.usernameInput.value.trim();
        const phone = this.phoneInput.value;

        // Validate phase 1 inputs
        if (!username) {
            this.showInputError(this.usernameInput, 'Username is required');
            return;
        } else if (username.length < 3) {
            this.showInputError(this.usernameInput, 'Username must be at least 3 characters');
            return;
        } else {
            this.clearInputError(this.usernameInput);
        }

        if (!phone) {
            this.showInputError(this.phoneInput, 'Phone No. is required');
            return;
        } else if (phone.length < 10 || phone.length > 12) {
            this.showInputError(this.phoneInput, 'Phone No. must be between 10 and 12 characters');
            return;
        } else {
            this.clearInputError(this.phoneInput);
        }

        // Transition to phase 2
        this.currentPhase = 2;
        if (this.phase1) this.phase1.classList.remove('active');
        if (this.phase2) this.phase2.classList.add('active');
        
        // Update phase indicator
        this.updatePhaseIndicator(2);
        
        // Focus on email input
        setTimeout(() => {
            if (this.emailInput) this.emailInput.focus();
        }, 300);
    }

    goToPhase1() {
        // Transition back to phase 1
        this.currentPhase = 1;
        if (this.phase2) this.phase2.classList.remove('active');
        if (this.phase1) this.phase1.classList.add('active');
        
        // Update phase indicator
        this.updatePhaseIndicator(1);
        
        // Focus on phone input
        setTimeout(() => {
            if (this.phoneInput) this.phoneInput.focus();
        }, 300);
    }

    updatePhaseIndicator(phase) {
        if (!this.phaseSteps || this.phaseSteps.length === 0) return;
        
        const phaseLine = document.querySelector('.phase-line');
        
        this.phaseSteps.forEach((step, index) => {
            if (index + 1 <= phase) {
                step.classList.add('active');
                if (index + 1 < phase) {
                    step.classList.add('completed');
                } else {
                    step.classList.remove('completed');
                }
            } else {
                step.classList.remove('active');
                step.classList.remove('completed');
            }
        });
        
        // Update phase line
        if (phaseLine) {
            if (phase >= 2) {
                phaseLine.classList.add('active');
            } else {
                phaseLine.classList.remove('active');
            }
        }
    }

    async handleLogin() {
        const username = this.usernameInput.value.trim();
        const password = this.passwordInput.value;
        const remember = this.rememberCheckbox.checked;
        const email = this.emailInput.value.trim();
        const phone = this.phoneInput.value;

        // Validate inputs
        if (!this.validateInputs(username, password, email, phone)) {
            return;
        }
 
        // Show loading state
        this.setLoginLoading(true);

        try {
            // Simulate login process
            await this.performLogin(username, password, email, phone, remember);
        } catch (error) {
            this.handleLoginError(error);
        } finally {
            this.setLoginLoading(false);
        }
    }

    validateInputs(username, password, email, phone) {
        let isValid = true;

        // Username validation
        if (!username) {
            this.showInputError(this.usernameInput, 'Username is required');
            isValid = false;
        } else if (username.length < 3) {
            this.showInputError(this.usernameInput, 'Username must be at least 3 characters');
            isValid = false;
        } else {
            this.clearInputError(this.usernameInput);
        }

        // Password validation
        if (!password) {
            this.showInputError(this.passwordInput, 'Password is required');
            isValid = false;
        } else if (password.length < 6) {
            this.showInputError(this.passwordInput, 'Password must be at least 6 characters');
            isValid = false;
        } else {
            this.clearInputError(this.passwordInput);
        }


        // phoneno validation
        if (!phone) {
            this.showInputError(this.phoneInput, 'Phone No. is required');
            isValid = false;
        } else if (phone.length < 10 || phone.length > 12) {
            this.showInputError(this.phoneInput, 'Phone No. must be between 10 and 12 characters');
            isValid = false;
        } else {
            this.clearInputError(this.phoneInput);
        }

        // email validation
        if (!email) {
            this.showInputError(this.emailInput, 'Email is required');
            isValid = false;
        } else {
            // Basic email format validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                this.showInputError(this.emailInput, 'Please enter a valid email address');
                isValid = false;
            } else {
                // Optional: Check for specific allowed domains
                const allowedDomains = ['@gmail.com', '@yahoo.com', '@outlook.com', '@hotmail.com'];
                const hasValidDomain = allowedDomains.some(domain => email.toLowerCase().endsWith(domain));
                
                if (!hasValidDomain) {
                    this.showInputError(this.emailInput, 'Email must end with @gmail.com, @yahoo.com, @outlook.com, or @hotmail.com');
                    isValid = false;
                } else {
                    this.clearInputError(this.emailInput);
                }
            }
        }

        return isValid;
    }

    showInputError(input, message) {
        const container = input.closest('.input-container');
        if (container) {
            container.classList.add('error');
            
            // Remove existing error message
            const existingError = container.querySelector('.error-message');
            if (existingError) {
                existingError.remove();
            }

            // Add new error message
            const errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            errorElement.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${message}`;
            container.appendChild(errorElement);

            // Shake animation
            container.classList.add('input-shake');
            setTimeout(() => {
                container.classList.remove('input-shake');
            }, 500);
        }
    }

    clearInputError(input) {
        const container = input.closest('.input-container');
        if (container) {
            container.classList.remove('error');
            const errorElement = container.querySelector('.error-message');
            if (errorElement) {
                errorElement.remove();
            }
        }
    }

    async performLogin(username, password, email, phone, remember) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Demo login - accept any valid credentials
        if (username && password && email && phone) {
            // Save credentials if remember is checked
            if (remember) {
                this.saveCredentials(username, password, email, phone);
            }

            // Store username for greeting
            localStorage.setItem('currentUsername', username);
            
            // Initialize banking data
            this.initializeBankingData(username);

            // Show success animation
            this.showLoginSuccess();

            // Navigate to dashboard after delay
            setTimeout(() => {
                if (window.app) {
                    window.app.navigateToScreen('dashboard');
                }
            }, 1500);
        } else {
            throw new Error('Invalid credentials');
        }
    }

    handleLoginError(error) {
        console.error('Login error:', error);
        this.showNotification('Login failed. Please check your credentials.', 'error');
        
        // Shake the form
        const loginCard = document.querySelector('.login-card');
        if (loginCard) {
            loginCard.classList.add('input-shake');
            setTimeout(() => {
                loginCard.classList.remove('input-shake');
            }, 500);
        }
    }

    setLoginLoading(loading) {
        if (this.loginBtn) {
            if (loading) {
                this.loginBtn.classList.add('loading');
                this.loginBtn.disabled = true;
                this.loginBtn.querySelector('.btn-text').textContent = 'Logging in...';
            } else {
                this.loginBtn.classList.remove('loading');
                this.loginBtn.disabled = false;
                this.loginBtn.querySelector('.btn-text').textContent = 'Login';
            }
        }
    }

    showLoginSuccess() {
        // Success animation
        const loginCard = document.querySelector('.login-card');
        if (loginCard) {
            loginCard.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(0, 212, 255, 0.1) 100%)';
            loginCard.style.borderColor = '#10b981';
        }

        this.showNotification('Login successful! Welcome back.', 'success');
    }

    saveCredentials(username, password, email, phone) {
        try {
            // Basic encryption for demo purposes (in production, use proper encryption)
            const credentials = {
                username: this.encryptData(username),
                password: this.encryptData(password),
                email: this.encryptData(email),
                phone: this.encryptData(phone),
                timestamp: new Date().toISOString(),
                remember: true
            };
            Storage.set('savedCredentials', credentials);
            this.showNotification('Credentials saved securely', 'success');
        } catch (error) {
            console.error('Error saving credentials:', error);
            this.showNotification('Failed to save credentials', 'error');
        }
    }

    loadSavedCredentials() {
        try {
            const saved = Storage.get('savedCredentials');
            if (saved && saved.username && saved.password && saved.remember && saved.email && saved.phone) {
                // Check if credentials are not too old (30 days)
                const savedDate = new Date(saved.timestamp);
                const currentDate = new Date();
                const daysDiff = (currentDate - savedDate) / (1000 * 60 * 60 * 24);
                
                if (daysDiff <= 30) {
                    this.usernameInput.value = this.decryptData(saved.username);
                    this.passwordInput.value = this.decryptData(saved.password);
                    this.emailInput.value = this.decryptData(saved.email);
                    this.phoneInput.value = this.decryptData(saved.phone);
                    this.rememberCheckbox.checked = true;
                    this.handleInputChange(this.usernameInput);
                    this.handleInputChange(this.passwordInput);
                    this.handleInputChange(this.emailInput);
                    this.handleInputChange(this.phoneInput);
                    
                    // Show auto-login option
                    this.showAutoLoginOption();
                } else {
                    // Clear expired credentials
                    this.clearSavedCredentials();
                }
            }
        } catch (error) {
            console.error('Error loading saved credentials:', error);
        }
    }

    showAutoLoginOption() {
        // Create auto-login button if it doesn't exist
        if (!document.getElementById('auto-login-btn')) {
            const autoLoginBtn = document.createElement('button');
            autoLoginBtn.id = 'auto-login-btn';
            autoLoginBtn.className = 'auto-login-btn';
            autoLoginBtn.innerHTML = `
                <i class="fas fa-magic"></i>
                <span>Auto Login</span>
            `;
            
            // Add styles for auto-login button
            if (!document.getElementById('auto-login-styles')) {
                const style = document.createElement('style');
                style.id = 'auto-login-styles';
                style.textContent = `
                    .auto-login-btn {
                        background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
                        border: none;
                        border-radius: var(--radius-md);
                        color: white;
                        padding: var(--spacing-sm) var(--spacing-md);
                        font-size: 0.9rem;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: var(--spacing-sm);
                        margin-top: var(--spacing-sm);
                        transition: all 0.3s ease;
                        box-shadow: 0 4px 15px rgba(0, 212, 255, 0.3);
                    }
                    .auto-login-btn:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 6px 20px rgba(0, 212, 255, 0.4);
                    }
                    .auto-login-btn:active {
                        transform: translateY(0);
                    }
                `;
                document.head.appendChild(style);
            }
            
            // Insert after the login button
            const loginBtn = document.querySelector('.login-btn');
            if (loginBtn && loginBtn.parentNode) {
                loginBtn.parentNode.insertBefore(autoLoginBtn, loginBtn.nextSibling);
            }
            
            // Add click event
            autoLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleAutoLogin();
            });
        }
    }

    handleAutoLogin() {
        const autoLoginBtn = document.getElementById('auto-login-btn');
        if (autoLoginBtn) {
            autoLoginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Logging in...</span>';
            autoLoginBtn.disabled = true;
        }
        
        // Simulate auto-login
        setTimeout(() => {
            this.showLoginSuccess();
            setTimeout(() => {
                if (window.app) {
                    window.app.navigateToScreen('dashboard');
                }
            }, 1500);
        }, 1000);
    }

    clearSavedCredentials() {
        try {
            Storage.remove('savedCredentials');
            this.showNotification('Saved credentials cleared', 'info');
        } catch (error) {
            console.error('Error clearing saved credentials:', error);
        }
    }

    // Basic encryption/decryption for demo purposes
    encryptData(data) {
        // Simple base64 encoding for demo (use proper encryption in production)
        return btoa(encodeURIComponent(data));
    }

    decryptData(encryptedData) {
        try {
            return decodeURIComponent(atob(encryptedData));
        } catch (error) {
            console.error('Error decrypting data:', error);
            return '';
        }
    }

    createParticleEffects() {
        const particlesContainer = document.querySelector('.particles');
        if (!particlesContainer) return;

        // Create floating particles
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.animationDelay = `${Math.random() * 6}s`;
            particle.style.animationDuration = `${4 + Math.random() * 4}s`;
            particlesContainer.appendChild(particle);
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;
        
        // Add styles if not already present
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--bg-card);
                    border: 1px solid var(--border-primary);
                    border-radius: var(--radius-lg);
                    padding: var(--spacing-md) var(--spacing-lg);
                    color: var(--text-primary);
                    z-index: 10000;
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    backdrop-filter: blur(20px);
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
                    transform: translateX(100%);
                    transition: transform 0.3s ease;
                }
                .notification.success { border-color: var(--success-color); }
                .notification.error { border-color: var(--error-color); }
                .notification.warning { border-color: var(--warning-color); }
                .notification.info { border-color: var(--primary-color); }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        switch (type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-triangle';
            case 'warning': return 'exclamation-circle';
            case 'info': return 'info-circle';
            default: return 'info-circle';
        }
    }

    initializeBankingData(username) {
        // Initialize sample banking data if not exists
        if (!Storage.get('bankingData')) {
            const bankingData = {
                accountBalance: 125450.00,
                accountNumber: '****1234',
                transactions: [
                    {
                        id: 1,
                        type: 'income',
                        title: 'Salary Credit',
                        amount: 45000.00,
                        date: new Date(),
                        description: 'Monthly salary credit'
                    },
                    {
                        id: 2,
                        type: 'expense',
                        title: 'Electricity Bill',
                        amount: -2500.00,
                        date: new Date(Date.now() - 86400000),
                        description: 'Monthly electricity bill payment'
                    },
                    {
                        id: 3,
                        type: 'expense',
                        title: 'Online Purchase',
                        amount: -1250.00,
                        date: new Date(Date.now() - 172800000),
                        description: 'Online shopping'
                    },
                    {
                        id: 4,
                        type: 'income',
                        title: 'Refund Received',
                        amount: 850.00,
                        date: new Date(Date.now() - 259200000),
                        description: 'Product refund'
                    }
                ],
                accounts: [
                    {
                        type: 'savings',
                        number: '****1234',
                        balance: 125450.00,
                        name: 'Savings Account'
                    },
                    {
                        type: 'current',
                        number: '****5678',
                        balance: 45000.00,
                        name: 'Current Account'
                    }
                ]
            };
            Storage.set('bankingData', bankingData);
        }
    }
}

// Initialize login manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('login-screen')) {
        window.loginManager = new LoginManager();
    }
}); 