// ===== CHAT FUNCTIONALITY =====

class ChatManager {
    constructor() {
        this.messages = [];
        this.isTyping = false;
        this.chatInput = document.getElementById('chat-input');
        this.sendButton = document.getElementById('send-message');
        this.chatMessages = document.getElementById('chat-messages');
        this.voiceButton = document.getElementById('voice-input');
        this.attachButton = document.getElementById('attach-file');
        this.clearButton = document.getElementById('clear-chat');
        this.exportButton = document.getElementById('export-chat');
        this.settingsButton = document.getElementById('settings-chat');
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadChatHistory();
        this.createChatParticles();
        this.autoResizeInput();
        this.updateInitialGreeting();
    }

    updateInitialGreeting() {
        // Update the initial AI greeting to use the username
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;
        const firstMessage = chatMessages.querySelector('.ai-message .message-text');
        if (!firstMessage) return;
        const username = localStorage.getItem('currentUsername');
        if (username) {
            firstMessage.textContent = `Hello, ${username}! I'm your Banking Assistant. I can help you with account inquiries, transfers, bill payments, and more. How can I assist you today?`;
        }
    }

    setupEventListeners() {
        // Send message
        if (this.sendButton) {
            this.sendButton.addEventListener('click', () => this.sendMessage());
        }

        // Enter key to send
        if (this.chatInput) {
            this.chatInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });

            // Auto-resize textarea
            this.chatInput.addEventListener('input', () => {
                this.autoResizeInput();
            });
        }

        // Voice input
        if (this.voiceButton) {
            this.voiceButton.addEventListener('click', () => this.handleVoiceInput());
        }

        // File attachment
        if (this.attachButton) {
            this.attachButton.addEventListener('click', () => this.handleFileAttachment());
        }

        // Clear chat
        if (this.clearButton) {
            this.clearButton.addEventListener('click', () => this.clearChat());
        }

        // Export chat
        if (this.exportButton) {
            this.exportButton.addEventListener('click', () => this.exportChat());
        }

        // Settings
        if (this.settingsButton) {
            this.settingsButton.addEventListener('click', () => this.openChatSettings());
        }

        // Back button
        const backButton = document.querySelector('.back-btn[data-screen="dashboard"]');
        if (backButton) {
            backButton.addEventListener('click', () => {
                this.saveChatHistory();
            });
        }
    }

    async sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message || this.isTyping) return;

        // Add user message
        this.addMessage(message, 'user');
        this.chatInput.value = '';
        this.autoResizeInput();

        // Show typing indicator
        this.showTypingIndicator();

        // Simulate AI response
        setTimeout(() => {
            this.hideTypingIndicator();
            this.generateAIResponse(message);
        }, 1500 + Math.random() * 2000);
    }

    addMessage(content, sender, timestamp = new Date()) {
        const message = {
            id: Date.now(),
            content,
            sender,
            timestamp
        };

        this.messages.push(message);
        this.renderMessage(message);
        this.scrollToBottom();
    }

    renderMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.sender}-message`;
        messageElement.dataset.messageId = message.id;

        const timeString = this.formatTime(message.timestamp);
        const avatarIcon = message.sender === 'user' ? 'fas fa-user' : 'fas fa-brain';

        messageElement.innerHTML = `
            <div class="message-avatar">
                <i class="${avatarIcon}"></i>
            </div>
            <div class="message-content">
                <div class="message-text">${this.formatMessageContent(message.content)}</div>
                <div class="message-time">${timeString}</div>
                <div class="message-actions">
                    <button class="message-action" onclick="chatManager.copyMessage(${message.id})">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="message-action" onclick="chatManager.deleteMessage(${message.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;

        // Add animation
        messageElement.style.opacity = '0';
        messageElement.style.transform = 'translateY(20px)';
        
        this.chatMessages.appendChild(messageElement);

        // Animate in
        setTimeout(() => {
            messageElement.style.transition = 'all 0.3s ease';
            messageElement.style.opacity = '1';
            messageElement.style.transform = 'translateY(0)';
        }, 10);
    }

    formatMessageContent(content) {
        // Handle code blocks
        if (content.includes('```')) {
            return this.formatCodeBlocks(content);
        }
        
        // Handle links
        content = content.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>');
        
        // Handle line breaks
        content = content.replace(/\n/g, '<br>');
        
        return content;
    }

    formatCodeBlocks(content) {
        const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
        return content.replace(codeBlockRegex, (match, language, code) => {
            const lang = language || 'text';
            return `
                <div class="message-code">
                    <div class="code-header">
                        <span class="code-language">${lang}</span>
                        <button class="copy-code" onclick="chatManager.copyCode(this)">Copy</button>
                    </div>
                    <pre><code>${this.escapeHtml(code.trim())}</code></pre>
                </div>
            `;
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatTime(timestamp) {
        const now = new Date();
        const messageTime = new Date(timestamp);
        const diffInMinutes = Math.floor((now - messageTime) / (1000 * 60));

        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
        return messageTime.toLocaleDateString();
    }

    showTypingIndicator() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        const typingElement = document.createElement('div');
        typingElement.className = 'message ai-message typing-indicator';
        typingElement.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-brain"></i>
            </div>
            <div class="message-content">
                <div class="message-text">
                    <div class="typing-dots">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;

        this.chatMessages.appendChild(typingElement);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        const typingIndicator = this.chatMessages.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    generateAIResponse(userMessage) {
        const message = userMessage.toLowerCase();
        let response = '';

        // Banking-specific responses
        if (message.includes('balance') || message.includes('account balance')) {
            const bankingData = Storage.get('bankingData');
            if (bankingData) {
                response = `Your current account balance is ₹${bankingData.accountBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;
            } else {
                response = 'I couldn\'t retrieve your account balance. Please try again later.';
            }
        } else if (message.includes('transfer') || message.includes('send money')) {
            response = 'You can transfer money by clicking on the "Transfer Money" option in the navigation menu or using the quick action button on the dashboard.';
        } else if (message.includes('transaction') || message.includes('history')) {
            response = 'You can view your transaction history by clicking on "Transactions" in the navigation menu. You can filter transactions by type or date.';
        } else if (message.includes('bill') || message.includes('payment')) {
            response = 'You can pay bills by going to Services > Pay Bills. You can pay utility bills, mobile recharges, and more.';
        } else if (message.includes('card') || message.includes('credit card')) {
            response = 'You can manage your credit cards by going to Services > Credit Cards. You can view your card details, statements, and make payments.';
        } else if (message.includes('loan')) {
            response = 'You can apply for loans or manage existing loans by going to Services > Loans. We offer personal loans, home loans, and more.';
        } else if (message.includes('help') || message.includes('what can you do')) {
            response = 'I can help you with:\n• Check account balance\n• Transfer money\n• View transactions\n• Pay bills\n• Manage cards\n• Loan information\n• And much more!\n\nJust ask me anything about your banking needs.';
        } else if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            response = 'Hello! How can I help you with your banking today?';
        } else {
            // Default banking assistant responses
            const responses = [
                `I understand you're asking about "${userMessage}". As your banking assistant, I can help you with account inquiries, transfers, bill payments, and more. Could you be more specific about what you need?`,
                `That's a great question! For banking-related queries, I can help you check your balance, transfer money, view transactions, pay bills, and manage your accounts. What would you like to know?`,
                `I'm here to help with your banking needs. You can ask me about your account balance, transactions, transfers, bill payments, cards, or loans. How can I assist you?`
            ];
            response = responses[Math.floor(Math.random() * responses.length)];
        }

        this.addMessage(response, 'ai');
    }

    handleVoiceInput() {
        this.showNotification('Voice input feature coming soon!', 'info');
    }

    handleFileAttachment() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,.pdf,.doc,.docx,.txt';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.attachFile(file);
            }
        };
        input.click();
    }

    attachFile(file) {
        const fileSize = (file.size / 1024 / 1024).toFixed(2);
        const message = `📎 Attached: ${file.name} (${fileSize} MB)`;
        this.addMessage(message, 'user');
    }

    clearChat() {
        if (confirm('Are you sure you want to clear the chat history?')) {
            this.messages = [];
            this.chatMessages.innerHTML = '';
            this.saveChatHistory();
            this.showNotification('Chat history cleared', 'success');
        }
    }

    exportChat() {
        const chatData = {
            messages: this.messages,
            exportDate: new Date().toISOString(),
            totalMessages: this.messages.length
        };

        const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Chat exported successfully', 'success');
    }

    openChatSettings() {
        this.showNotification('Chat settings coming soon!', 'info');
    }

    copyMessage(messageId) {
        const message = this.messages.find(m => m.id === messageId);
        if (message) {
            navigator.clipboard.writeText(message.content).then(() => {
                this.showNotification('Message copied to clipboard', 'success');
            });
        }
    }

    copyCode(button) {
        const codeBlock = button.closest('.message-code');
        const code = codeBlock.querySelector('code').textContent;
        
        navigator.clipboard.writeText(code).then(() => {
            button.textContent = 'Copied!';
            setTimeout(() => {
                button.textContent = 'Copy';
            }, 2000);
        });
    }

    deleteMessage(messageId) {
        const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
        if (messageElement) {
            messageElement.style.opacity = '0';
            messageElement.style.transform = 'translateX(-100%)';
            setTimeout(() => {
                messageElement.remove();
                this.messages = this.messages.filter(m => m.id !== messageId);
                this.saveChatHistory();
            }, 300);
        }
    }

    autoResizeInput() {
        if (this.chatInput) {
            this.chatInput.style.height = 'auto';
            this.chatInput.style.height = Math.min(this.chatInput.scrollHeight, 120) + 'px';
        }
    }

    scrollToBottom() {
        if (this.chatMessages) {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }
    }

    loadChatHistory() {
        try {
            const saved = Storage.get('chatHistory', []);
            if (saved.length > 0) {
                this.messages = saved;
                this.messages.forEach(message => {
                    this.renderMessage(message);
                });
            }
        } catch (error) {
            console.error('Error loading chat history:', error);
        }
    }

    saveChatHistory() {
        try {
            Storage.set('chatHistory', this.messages);
        } catch (error) {
            console.error('Error saving chat history:', error);
        }
    }

    createChatParticles() {
        const particlesContainer = document.querySelector('.chat-particles');
        if (!particlesContainer) return;

        // Create floating particles
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.animationDelay = `${Math.random() * 10}s`;
            particle.style.animationDuration = `${5 + Math.random() * 5}s`;
            particlesContainer.appendChild(particle);
        }
    }

    showNotification(message, type = 'info') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        }
    }
}

// Initialize chat manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('chat-screen')) {
        window.chatManager = new ChatManager();
    }
}); 