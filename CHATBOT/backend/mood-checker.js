// Mood Checker AI - User Experience Feedback System
class MoodCheckerAI {
    constructor() {
        this.currentMood = null;
        this.feedbackData = {
            mood: null,
            rating: 0,
            difficulty: null,
            timing: null,
            ui: null,
            detailedFeedback: '',
            suggestions: '',
            followup: null,
            timestamp: null
        };
        this.allFeedback = JSON.parse(localStorage.getItem('moodCheckerFeedback') || '[]');
        this.initializeEventListeners();
        this.initializeThemeToggle();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', this.toggleTheme.bind(this));
        }

        // Rating stars
        this.initializeRatingStars();

        // Form submission
        const feedbackForm = document.getElementById('feedbackForm');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', this.handleFormSubmit.bind(this));
        }
    }

    // Theme toggle functionality
    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const themeIcon = document.getElementById('themeIcon');
        const themeText = document.getElementById('themeText');
        
        if (document.body.classList.contains('dark-mode')) {
            themeIcon.className = 'fas fa-sun';
            themeText.textContent = 'Light Mode';
        } else {
            themeIcon.className = 'fas fa-moon';
            themeText.textContent = 'Dark Mode';
        }
    }

    // Initialize rating stars
    initializeRatingStars() {
        const stars = document.querySelectorAll('.stars i');
        const ratingText = document.getElementById('rating-text');
        
        stars.forEach((star, index) => {
            star.addEventListener('click', () => {
                this.setRating(index + 1);
            });
            
            star.addEventListener('mouseenter', () => {
                this.highlightStars(index + 1);
            });
        });

        document.getElementById('rating-stars').addEventListener('mouseleave', () => {
            this.highlightStars(this.feedbackData.rating);
        });
    }

    // Set rating
    setRating(rating) {
        this.feedbackData.rating = rating;
        this.highlightStars(rating);
        
        const ratingText = document.getElementById('rating-text');
        const texts = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
        ratingText.textContent = texts[rating] || 'Click to rate';
    }

    // Highlight stars
    highlightStars(rating) {
        const stars = document.querySelectorAll('.stars i');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.className = 'fas fa-star active';
            } else {
                star.className = 'far fa-star';
            }
        });
    }

    // Start feedback process
    startFeedback() {
        document.getElementById('welcome-section').style.display = 'none';
        document.getElementById('mood-selection').style.display = 'block';
    }

    // Select mood
    selectMood(mood) {
        this.currentMood = mood;
        this.feedbackData.mood = mood;
        
        // Remove previous selection
        document.querySelectorAll('.mood-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Add selection to clicked card
        document.querySelector(`[data-mood="${mood}"]`).classList.add('selected');
        
        // Move to detailed feedback after a short delay
        setTimeout(() => {
            this.showDetailedFeedback();
        }, 500);
    }

    // Show detailed feedback section
    showDetailedFeedback() {
        document.getElementById('mood-selection').style.display = 'none';
        document.getElementById('detailed-feedback').style.display = 'block';
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Go back to mood selection
    goBack() {
        document.getElementById('detailed-feedback').style.display = 'none';
        document.getElementById('mood-selection').style.display = 'block';
    }

    // Handle form submission
    handleFormSubmit(e) {
        e.preventDefault();
        
        // Collect form data
        const formData = new FormData(e.target);
        this.feedbackData.difficulty = formData.get('difficulty');
        this.feedbackData.timing = formData.get('timing');
        this.feedbackData.ui = formData.get('ui');
        this.feedbackData.detailedFeedback = formData.get('detailedFeedback');
        this.feedbackData.suggestions = formData.get('suggestions');
        this.feedbackData.followup = formData.get('followup');
        this.feedbackData.timestamp = new Date().toISOString();
        
        // Save feedback
        this.saveFeedback();
        
        // Show AI analysis
        this.showAIAnalysis();
    }

    // Save feedback to localStorage
    saveFeedback() {
        this.allFeedback.push({...this.feedbackData});
        localStorage.setItem('moodCheckerFeedback', JSON.stringify(this.allFeedback));
    }

    // Show AI analysis
    showAIAnalysis() {
        document.getElementById('detailed-feedback').style.display = 'none';
        document.getElementById('ai-analysis').style.display = 'block';
        
        // Generate AI analysis
        this.generateAIAnalysis();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Generate AI analysis
    generateAIAnalysis() {
        const analysisResults = document.getElementById('analysis-results');
        const recommendations = document.getElementById('recommendations');
        
        // Analyze mood and feedback
        const analysis = this.analyzeFeedback();
        
        // Display analysis
        analysisResults.innerHTML = `
            <h3>🤖 AI Analysis</h3>
            <p><strong>Mood Detected:</strong> ${this.getMoodDescription(this.feedbackData.mood)}</p>
            <p><strong>Overall Rating:</strong> ${this.feedbackData.rating}/5 stars</p>
            <p><strong>Key Insights:</strong> ${analysis.insights}</p>
            <p><strong>Sentiment Score:</strong> ${analysis.sentimentScore}/100</p>
        `;
        
        // Display recommendations
        recommendations.innerHTML = `
            <h3>💡 Personalized Recommendations</h3>
            <ul>
                ${analysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
        `;
    }

    // Analyze feedback using AI-like logic
    analyzeFeedback() {
        const mood = this.feedbackData.mood;
        const rating = this.feedbackData.rating;
        const difficulty = this.feedbackData.difficulty;
        const timing = this.feedbackData.timing;
        const ui = this.feedbackData.ui;
        const detailedFeedback = this.feedbackData.detailedFeedback.toLowerCase();
        
        let insights = [];
        let recommendations = [];
        let sentimentScore = 50;
        
        // Analyze mood
        if (mood === 'excellent' || mood === 'good') {
            sentimentScore += 30;
            insights.push("User had a positive experience with the platform");
        } else if (mood === 'frustrated' || mood === 'disappointed') {
            sentimentScore -= 30;
            insights.push("User experienced some challenges with the platform");
        }
        
        // Analyze rating
        if (rating >= 4) {
            sentimentScore += 20;
            insights.push("High satisfaction rating indicates good user experience");
        } else if (rating <= 2) {
            sentimentScore -= 20;
            insights.push("Low rating suggests areas for improvement");
        }
        
        // Analyze difficulty
        if (difficulty === 'too-easy') {
            insights.push("Quiz difficulty may be too low for user's level");
            recommendations.push("Consider adding more challenging questions");
        } else if (difficulty === 'too-hard') {
            insights.push("Quiz difficulty may be too high for user's level");
            recommendations.push("Consider adding easier questions or difficulty levels");
        }
        
        // Analyze timing system
        if (timing === 'helpful') {
            insights.push("Timing system is working well for this user");
            recommendations.push("Continue with current timing approach");
        } else if (timing === 'annoying') {
            insights.push("Timing system may be too restrictive");
            recommendations.push("Consider making timing more flexible");
        }
        
        // Analyze UI
        if (ui === 'excellent' || ui === 'good') {
            insights.push("User interface is well-received");
        } else if (ui === 'needs-improvement') {
            insights.push("User interface needs enhancement");
            recommendations.push("Focus on UI/UX improvements");
        }
        
        // Analyze text feedback
        if (detailedFeedback.includes('love') || detailedFeedback.includes('great') || detailedFeedback.includes('amazing')) {
            sentimentScore += 15;
            insights.push("Positive sentiment detected in detailed feedback");
        }
        
        if (detailedFeedback.includes('hate') || detailedFeedback.includes('terrible') || detailedFeedback.includes('awful')) {
            sentimentScore -= 15;
            insights.push("Negative sentiment detected in detailed feedback");
        }
        
        if (detailedFeedback.includes('slow') || detailedFeedback.includes('lag')) {
            recommendations.push("Investigate performance issues");
        }
        
        if (detailedFeedback.includes('confusing') || detailedFeedback.includes('unclear')) {
            recommendations.push("Improve user guidance and instructions");
        }
        
        // Generate general recommendations based on mood
        if (mood === 'excellent') {
            recommendations.push("Share this positive experience with other users");
            recommendations.push("Consider this user for beta testing new features");
        } else if (mood === 'frustrated' || mood === 'disappointed') {
            recommendations.push("Follow up with this user to address concerns");
            recommendations.push("Consider offering additional support or resources");
        }
        
        // Ensure sentiment score is within bounds
        sentimentScore = Math.max(0, Math.min(100, sentimentScore));
        
        return {
            insights: insights.join('. '),
            recommendations: recommendations.length > 0 ? recommendations : ['Continue monitoring user feedback for improvement opportunities'],
            sentimentScore: sentimentScore
        };
    }

    // Get mood description
    getMoodDescription(mood) {
        const descriptions = {
            'excellent': 'Very positive and satisfied',
            'good': 'Generally positive experience',
            'neutral': 'Neutral or mixed feelings',
            'frustrated': 'Somewhat frustrated or concerned',
            'disappointed': 'Disappointed or unsatisfied'
        };
        return descriptions[mood] || 'Unknown';
    }

    // View analytics dashboard
    viewDashboard() {
        document.getElementById('ai-analysis').style.display = 'none';
        document.getElementById('analytics-dashboard').style.display = 'block';
        
        this.loadAnalyticsDashboard();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Load analytics dashboard
    loadAnalyticsDashboard() {
        this.calculateAnalytics();
        this.displayRecentFeedback();
    }

    // Calculate analytics
    calculateAnalytics() {
        if (this.allFeedback.length === 0) {
            document.getElementById('overall-satisfaction').textContent = 'No data';
            document.getElementById('average-rating').textContent = 'No data';
            document.getElementById('timing-rating').textContent = 'No data';
            document.getElementById('ui-rating').textContent = 'No data';
            return;
        }
        
        // Calculate overall satisfaction
        const positiveMoods = this.allFeedback.filter(f => f.mood === 'excellent' || f.mood === 'good').length;
        const satisfaction = Math.round((positiveMoods / this.allFeedback.length) * 100);
        document.getElementById('overall-satisfaction').textContent = `${satisfaction}%`;
        
        // Calculate average rating
        const ratings = this.allFeedback.filter(f => f.rating > 0).map(f => f.rating);
        const avgRating = ratings.length > 0 ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1) : 'No data';
        document.getElementById('average-rating').textContent = avgRating;
        
        // Calculate timing system rating
        const timingRatings = this.allFeedback.filter(f => f.timing).map(f => f.timing);
        const timingStats = this.calculateCategoryStats(timingRatings);
        document.getElementById('timing-rating').textContent = timingStats;
        
        // Calculate UI rating
        const uiRatings = this.allFeedback.filter(f => f.ui).map(f => f.ui);
        const uiStats = this.calculateCategoryStats(uiRatings);
        document.getElementById('ui-rating').textContent = uiStats;
    }

    // Calculate category statistics
    calculateCategoryStats(ratings) {
        if (ratings.length === 0) return 'No data';
        
        const counts = {};
        ratings.forEach(rating => {
            counts[rating] = (counts[rating] || 0) + 1;
        });
        
        const total = ratings.length;
        const percentages = Object.entries(counts).map(([key, count]) => {
            const percentage = Math.round((count / total) * 100);
            return `${key}: ${percentage}%`;
        });
        
        return percentages.join(', ');
    }

    // Display recent feedback
    displayRecentFeedback() {
        const feedbackList = document.getElementById('feedback-list');
        const recentFeedback = this.allFeedback.slice(-5).reverse();
        
        if (recentFeedback.length === 0) {
            feedbackList.innerHTML = '<p>No feedback available yet.</p>';
            return;
        }
        
        feedbackList.innerHTML = recentFeedback.map(feedback => `
            <div class="feedback-item">
                <div class="feedback-meta">
                    <span class="feedback-mood">${this.getMoodEmoji(feedback.mood)}</span>
                    <span class="feedback-rating">${'★'.repeat(feedback.rating)}${'☆'.repeat(5 - feedback.rating)}</span>
                </div>
                <div class="feedback-text">
                    ${feedback.detailedFeedback || 'No detailed feedback provided'}
                </div>
            </div>
        `).join('');
    }

    // Get mood emoji
    getMoodEmoji(mood) {
        const emojis = {
            'excellent': '😍',
            'good': '😊',
            'neutral': '😐',
            'frustrated': '😤',
            'disappointed': '😞'
        };
        return emojis[mood] || '😐';
    }

    // Start new feedback
    startNewFeedback() {
        // Reset data
        this.currentMood = null;
        this.feedbackData = {
            mood: null,
            rating: 0,
            difficulty: null,
            timing: null,
            ui: null,
            detailedFeedback: '',
            suggestions: '',
            followup: null,
            timestamp: null
        };
        
        // Reset form
        document.getElementById('feedbackForm').reset();
        this.setRating(0);
        
        // Show welcome section
        document.getElementById('analytics-dashboard').style.display = 'none';
        document.getElementById('welcome-section').style.display = 'block';
    }

    // Back to mood checker
    backToMoodChecker() {
        document.getElementById('analytics-dashboard').style.display = 'none';
        document.getElementById('welcome-section').style.display = 'block';
    }

    // Export data
    exportData() {
        const data = {
            exportDate: new Date().toISOString(),
            totalFeedback: this.allFeedback.length,
            feedback: this.allFeedback
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mood-checker-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize mood checker when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.moodCheckerAI = new MoodCheckerAI();
});

// Global functions for HTML onclick events
function startFeedback() {
    window.moodCheckerAI.startFeedback();
}

function selectMood(mood) {
    window.moodCheckerAI.selectMood(mood);
}

function goBack() {
    window.moodCheckerAI.goBack();
}

function viewDashboard() {
    window.moodCheckerAI.viewDashboard();
}

function startNewFeedback() {
    window.moodCheckerAI.startNewFeedback();
}

function backToMoodChecker() {
    window.moodCheckerAI.backToMoodChecker();
}

function exportData() {
    window.moodCheckerAI.exportData();
}
