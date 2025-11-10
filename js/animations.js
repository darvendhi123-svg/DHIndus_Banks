// ===== ANIMATIONS AND EFFECTS =====

class AnimationManager {
    constructor() {
        this.particles = [];
        this.animations = new Map();
        this.isAnimating = false;
        
        this.init();
    }

    init() {
        this.setupParticleSystems();
        this.setupScrollAnimations();
        this.setupHoverEffects();
        this.setupLoadingAnimations();
        this.setupTypingEffects();
    }

    setupParticleSystems() {
        // Create particle systems for different screens
        this.createParticleSystem('.particles', 20, 'floating');
        this.createParticleSystem('.floating-particles', 15, 'orbital');
        this.createParticleSystem('.chat-particles', 12, 'gentle');
        this.createParticleSystem('.apps-grid-overlay', 8, 'grid');
    }

    createParticleSystem(selector, count, type) {
        const container = document.querySelector(selector);
        if (!container) return;

        for (let i = 0; i < count; i++) {
            const particle = this.createParticle(type);
            container.appendChild(particle);
            this.particles.push(particle);
        }
    }

    createParticle(type) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Set random position
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        
        // Set animation based on type
        switch (type) {
            case 'floating':
                particle.style.animationDelay = `${Math.random() * 6}s`;
                particle.style.animationDuration = `${4 + Math.random() * 4}s`;
                break;
            case 'orbital':
                particle.style.animationDelay = `${Math.random() * 8}s`;
                particle.style.animationDuration = `${6 + Math.random() * 4}s`;
                particle.style.animationName = 'particleOrbit';
                break;
            case 'gentle':
                particle.style.animationDelay = `${Math.random() * 10}s`;
                particle.style.animationDuration = `${5 + Math.random() * 5}s`;
                particle.style.animationName = 'particleGentle';
                break;
            case 'grid':
                particle.style.animationDelay = `${Math.random() * 15}s`;
                particle.style.animationDuration = `${8 + Math.random() * 6}s`;
                particle.style.animationName = 'particleGrid';
                break;
        }

        return particle;
    }

    setupScrollAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe elements for scroll animations
        document.querySelectorAll('.widget, .app-card, .message').forEach(el => {
            observer.observe(el);
        });
    }

    setupHoverEffects() {
        // Add hover effects to interactive elements
        document.querySelectorAll('.btn, .card, .app-card, .nav-item').forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.addHoverEffect(e.target);
            });

            element.addEventListener('mouseleave', (e) => {
                this.removeHoverEffect(e.target);
            });
        });
    }

    addHoverEffect(element) {
        // Create ripple effect
        const ripple = document.createElement('div');
        ripple.className = 'ripple-effect';
        element.appendChild(ripple);

        // Position ripple
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (rect.width / 2 - size / 2) + 'px';
        ripple.style.top = (rect.height / 2 - size / 2) + 'px';

        // Animate ripple
        setTimeout(() => {
            ripple.style.transform = 'scale(2)';
            ripple.style.opacity = '0';
        }, 10);

        // Remove ripple after animation
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }

    removeHoverEffect(element) {
        const ripple = element.querySelector('.ripple-effect');
        if (ripple) {
            ripple.style.transform = 'scale(0)';
            ripple.style.opacity = '0';
        }
    }

    setupLoadingAnimations() {
        // Loading screen animations
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            this.animateLoadingScreen(loadingScreen);
        }

        // Progress bar animations
        document.querySelectorAll('.progress').forEach(progress => {
            this.animateProgressBar(progress);
        });
    }

    animateLoadingScreen(loadingScreen) {
        const logo = loadingScreen.querySelector('.logo-circle');
        const progress = loadingScreen.querySelector('.loading-progress');
        const text = loadingScreen.querySelector('.loading-text');

        if (logo) {
            logo.style.animation = 'logoRotate 3s linear infinite';
        }

        if (progress) {
            progress.style.animation = 'loadingFill 3s ease-in-out';
        }

        if (text) {
            text.style.animation = 'loadingTextPulse 2s ease-in-out infinite';
        }
    }

    animateProgressBar(progress) {
        const currentWidth = progress.style.width || '0%';
        const targetWidth = progress.getAttribute('data-width') || currentWidth;
        
        progress.style.width = '0%';
        
        setTimeout(() => {
            progress.style.transition = 'width 1s ease-out';
            progress.style.width = targetWidth;
        }, 500);
    }

    setupTypingEffects() {
        // Typewriter effect for text elements
        document.querySelectorAll('[data-typing]').forEach(element => {
            this.typewriterEffect(element, element.getAttribute('data-typing'));
        });
    }

    typewriterEffect(element, text) {
        element.textContent = '';
        let i = 0;
        
        const typeInterval = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(typeInterval);
            }
        }, 100);
    }

    // Advanced animation methods
    animateElement(element, animation, duration = 1000) {
        return new Promise((resolve) => {
            element.style.animation = `${animation} ${duration}ms ease-out`;
            
            setTimeout(() => {
                element.style.animation = '';
                resolve();
            }, duration);
        });
    }

    staggerAnimation(elements, animation, delay = 100) {
        elements.forEach((element, index) => {
            setTimeout(() => {
                this.animateElement(element, animation);
            }, index * delay);
        });
    }

    // Particle system methods
    addParticle(x, y, type = 'default') {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        
        document.body.appendChild(particle);
        
        // Animate particle
        this.animateParticle(particle, type);
        
        // Remove particle after animation
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, 2000);
    }

    animateParticle(particle, type) {
        const animations = {
            default: {
                transform: 'translateY(-100px) scale(0)',
                opacity: '0'
            },
            sparkle: {
                transform: 'translateY(-50px) rotate(360deg) scale(0)',
                opacity: '0'
            },
            explode: {
                transform: 'translateY(-30px) scale(2)',
                opacity: '0'
            }
        };

        const animation = animations[type] || animations.default;
        
        particle.style.transition = 'all 2s ease-out';
        particle.style.transform = animation.transform;
        particle.style.opacity = animation.opacity;
    }

    // Mouse trail effect
    setupMouseTrail() {
        let trail = [];
        const maxTrailLength = 10;

        document.addEventListener('mousemove', (e) => {
            trail.push({ x: e.clientX, y: e.clientY, timestamp: Date.now() });
            
            // Remove old trail points
            trail = trail.filter(point => Date.now() - point.timestamp < 1000);
            
            if (trail.length > maxTrailLength) {
                trail.shift();
            }

            // Create trail effect
            this.createMouseTrail(trail);
        });
    }

    createMouseTrail(trail) {
        // Remove existing trail elements
        document.querySelectorAll('.mouse-trail').forEach(el => el.remove());

        trail.forEach((point, index) => {
            const trailElement = document.createElement('div');
            trailElement.className = 'mouse-trail';
            trailElement.style.left = point.x + 'px';
            trailElement.style.top = point.y + 'px';
            trailElement.style.opacity = (index / trail.length).toString();
            trailElement.style.transform = `scale(${index / trail.length})`;
            
            document.body.appendChild(trailElement);

            // Remove trail element after animation
            setTimeout(() => {
                if (trailElement.parentNode) {
                    trailElement.parentNode.removeChild(trailElement);
                }
            }, 1000);
        });
    }

    // Parallax effect
    setupParallax() {
        window.addEventListener('scroll', throttle(() => {
            const scrolled = window.pageYOffset;
            const parallaxElements = document.querySelectorAll('[data-parallax]');
            
            parallaxElements.forEach(element => {
                const speed = element.getAttribute('data-parallax') || 0.5;
                const yPos = -(scrolled * speed);
                element.style.transform = `translateY(${yPos}px)`;
            });
        }, 16));
    }

    // Glitch effect
    addGlitchEffect(element, duration = 2000) {
        const originalText = element.textContent;
        const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        let glitchInterval = setInterval(() => {
            const randomChars = Array.from({ length: originalText.length }, () => 
                glitchChars[Math.floor(Math.random() * glitchChars.length)]
            ).join('');
            
            element.textContent = randomChars;
        }, 50);

        setTimeout(() => {
            clearInterval(glitchInterval);
            element.textContent = originalText;
        }, duration);
    }

    // Morphing effect
    morphElement(fromElement, toElement, duration = 1000) {
        const fromRect = fromElement.getBoundingClientRect();
        const toRect = toElement.getBoundingClientRect();
        
        const morphElement = fromElement.cloneNode(true);
        morphElement.style.position = 'fixed';
        morphElement.style.top = fromRect.top + 'px';
        morphElement.style.left = fromRect.left + 'px';
        morphElement.style.width = fromRect.width + 'px';
        morphElement.style.height = fromRect.height + 'px';
        morphElement.style.zIndex = '10000';
        morphElement.style.transition = `all ${duration}ms ease-in-out`;
        
        document.body.appendChild(morphElement);
        
        setTimeout(() => {
            morphElement.style.top = toRect.top + 'px';
            morphElement.style.left = toRect.left + 'px';
            morphElement.style.width = toRect.width + 'px';
            morphElement.style.height = toRect.height + 'px';
        }, 10);
        
        setTimeout(() => {
            document.body.removeChild(morphElement);
        }, duration);
    }

    // Performance optimization
    optimizeAnimations() {
        // Use requestAnimationFrame for smooth animations
        this.isAnimating = true;
        
        const animate = () => {
            if (this.isAnimating) {
                this.updateAnimations();
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    updateAnimations() {
        // Update ongoing animations
        this.animations.forEach((animation, element) => {
            if (animation.active) {
                animation.update();
            }
        });
    }

    stopAnimations() {
        this.isAnimating = false;
    }

    // Utility methods
    debounce(func, wait) {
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

    throttle(func, limit) {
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
}

// Initialize animation manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.animationManager = new AnimationManager();
    
    // Add CSS for additional animations
    const style = document.createElement('style');
    style.textContent = `
        .ripple-effect {
            position: absolute;
            border-radius: 50%;
            background: rgba(0, 212, 255, 0.3);
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        }
        
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
        
        .mouse-trail {
            position: fixed;
            width: 4px;
            height: 4px;
            background: var(--primary-color);
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
        }
        
        .animate-in {
            animation: fadeInUp 0.6s ease-out;
        }
        
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .particle {
            position: absolute;
            width: 4px;
            height: 4px;
            background: var(--primary-color);
            border-radius: 50%;
            pointer-events: none;
        }
        
        @keyframes particleOrbit {
            0%, 100% {
                transform: rotate(0deg) translateX(20px) rotate(0deg);
            }
            50% {
                transform: rotate(180deg) translateX(20px) rotate(-180deg);
            }
        }
        
        @keyframes particleGentle {
            0%, 100% {
                transform: translateY(0px) scale(1);
                opacity: 0.3;
            }
            50% {
                transform: translateY(-15px) scale(1.2);
                opacity: 0.8;
            }
        }
        
        @keyframes particleGrid {
            0% {
                transform: translate(0, 0);
            }
            100% {
                transform: translate(40px, 40px);
            }
        }
    `;
    document.head.appendChild(style);
}); 