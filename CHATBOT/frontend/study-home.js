// Study Home JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initializeTheme();
    initializeNavigation();
    initializeMoodChecker();
    initializeAnimations();
    initializeProgressBars();
});

// Theme Toggle Functionality
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');
    const body = document.body;
    
    // Check for saved theme preference or default to light mode
    const currentTheme = localStorage.getItem('theme') || 'light';
    body.setAttribute('data-theme', currentTheme);
    updateThemeUI(currentTheme);
    
    themeToggle.addEventListener('click', function() {
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeUI(newTheme);
        
        // Add smooth transition effect
        body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            body.style.transition = '';
        }, 300);
    });
    
    function updateThemeUI(theme) {
        if (theme === 'dark') {
            themeIcon.className = 'fas fa-sun';
            themeText.textContent = 'Light Mode';
        } else {
            themeIcon.className = 'fas fa-moon';
            themeText.textContent = 'Dark Mode';
        }
    }
}

// Navigation Functionality
function initializeNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetPage = this.getAttribute('data-page');
            
            // Remove active class from all buttons and sections
            navButtons.forEach(btn => btn.classList.remove('active'));
            contentSections.forEach(section => section.classList.remove('active'));
            
            // Add active class to clicked button and corresponding section
            this.classList.add('active');
            const targetSection = document.getElementById(targetPage);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            
            // Smooth scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Trigger animations for the new section
            setTimeout(() => {
                animateSectionElements(targetSection);
            }, 100);
        });
    });
}

// Mood Checker Functionality
function initializeMoodChecker() {
    const moodButtons = document.querySelectorAll('.mood-btn');
    
    moodButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove selected class from all buttons
            moodButtons.forEach(btn => btn.classList.remove('selected'));
            
            // Add selected class to clicked button
            this.classList.add('selected');
            
            // Store mood in localStorage
            const mood = this.getAttribute('data-mood');
            localStorage.setItem('currentMood', mood);
            
            // Show mood-specific tips
            showMoodTips(mood);
            
            // Add animation effect
            this.style.transform = 'scale(1.05)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        });
    });
    
    // Load saved mood on page load
    const savedMood = localStorage.getItem('currentMood');
    if (savedMood) {
        const savedButton = document.querySelector(`[data-mood="${savedMood}"]`);
        if (savedButton) {
            savedButton.classList.add('selected');
        }
    }
}

function showMoodTips(mood) {
    const tipCards = document.querySelectorAll('.mood-tips .tip-card');
    
    // Hide all tips first
    tipCards.forEach(card => card.style.display = 'none');
    
    // Show tips based on mood with animation
    setTimeout(() => {
        switch(mood) {
            case 'excellent':
                tipCards[0].style.display = 'flex';
                animateElement(tipCards[0]);
                break;
            case 'good':
                tipCards[0].style.display = 'flex';
                tipCards[1].style.display = 'flex';
                animateElement(tipCards[0]);
                animateElement(tipCards[1]);
                break;
            case 'okay':
                tipCards[1].style.display = 'flex';
                tipCards[2].style.display = 'flex';
                animateElement(tipCards[1]);
                animateElement(tipCards[2]);
                break;
            case 'stressed':
            case 'overwhelmed':
                tipCards.forEach((card, index) => {
                    card.style.display = 'flex';
                    setTimeout(() => animateElement(card), index * 100);
                });
                break;
        }
    }, 300);
}

// Animation Functions
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.feature-card, .quiz-card, .mock-card, .tracker-card, .tip-card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

function animateElement(element) {
    element.style.opacity = '0';
    element.style.transform = 'translateX(20px)';
    element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    
    setTimeout(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateX(0)';
    }, 100);
}

function animateSectionElements(section) {
    const elements = section.querySelectorAll('.feature-card, .quiz-card, .mock-card, .tracker-card, .tip-card');
    elements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Progress Bar Animation
function initializeProgressBars() {
    const progressBars = document.querySelectorAll('.progress-fill');
    const progressCircles = document.querySelectorAll('.progress-ring-circle');
    
    // Animate progress bars when they come into view
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressFill = entry.target;
                const width = progressFill.style.width;
                progressFill.style.width = '0%';
                setTimeout(() => {
                    progressFill.style.width = width;
                }, 500);
            }
        });
    });
    
    progressBars.forEach(bar => observer.observe(bar));
    
    // Animate progress circles
    progressCircles.forEach(circle => {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const circumference = 2 * Math.PI * 52; // radius = 52
                    const offset = circumference - (0.75 * circumference);
                    circle.style.strokeDashoffset = offset;
                }
            }
        });
        observer.observe(circle);
    });
}

// Utility Functions
function openChatbot() {
    // Add loading animation
    const chatButton = document.querySelector('.chat-button');
    const originalContent = chatButton.innerHTML;
    
    chatButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Opening Chat...';
    chatButton.style.pointerEvents = 'none';
    
    setTimeout(() => {
        // Open chatbot in new window or redirect
        window.open('chat.html', '_blank');
        
        // Restore button
        chatButton.innerHTML = originalContent;
        chatButton.style.pointerEvents = 'auto';
    }, 1000);
}

function scrollToFeatures() {
    const featuresSection = document.querySelector('.features-section');
    if (featuresSection) {
        featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Floating cards animation
function animateFloatingCards() {
    const cards = document.querySelectorAll('.study-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.5}s`;
    });
}

// Initialize floating cards animation
document.addEventListener('DOMContentLoaded', animateFloatingCards);

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading animation
function showLoadingAnimation() {
    const body = document.body;
    body.style.opacity = '0';
    body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        body.style.opacity = '1';
    }, 100);
}

// Initialize loading animation
document.addEventListener('DOMContentLoaded', showLoadingAnimation);

// Add hover effects to study cards
document.addEventListener('DOMContentLoaded', function() {
    const studyCards = document.querySelectorAll('.study-card');
    
    studyCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1) rotate(5deg)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    });
});

// Add click effects to buttons
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn-quiz, .btn-mock, .mood-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
});

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        // Close any open modals or reset states
        const moodButtons = document.querySelectorAll('.mood-btn');
        moodButtons.forEach(btn => btn.classList.remove('selected'));
    }
});

// Add smooth transitions for theme changes
function addThemeTransitions() {
    const style = document.createElement('style');
    style.textContent = `
        * {
            transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
        }
    `;
    document.head.appendChild(style);
}

// Initialize theme transitions
document.addEventListener('DOMContentLoaded', addThemeTransitions);
