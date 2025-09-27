// Quiz Tracker - Time Analysis System
class QuizTracker {
    constructor() {
        this.currentQuiz = null;
        this.currentQuestion = 0;
        this.questions = [];
        this.answers = [];
        this.timingData = [];
        this.quizStartTime = null;
        this.questionStartTime = null;
        this.questionTimer = null;
        this.quizTimer = null;
        this.minimumTime = 30; // 30 seconds minimum per question
        this.currentQuestionTime = 0;
        this.isQuestionTimerActive = false;
        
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

    // Start quiz with timing analysis
    startQuiz(quizType) {
        this.currentQuiz = quizType;
        this.questions = this.getQuizQuestions(quizType);
        this.answers = new Array(this.questions.length).fill(null);
        this.timingData = new Array(this.questions.length).fill({
            timeSpent: 0,
            startTime: null,
            endTime: null,
            status: 'not_attempted'
        });
        
        this.currentQuestion = 0;
        this.quizStartTime = Date.now();
        
        // Show quiz section
        document.getElementById('quiz-selection').style.display = 'none';
        document.getElementById('quiz-section').style.display = 'block';
        
        this.loadQuestion();
        this.startQuizTimer();
        this.startQuestionTimer();
    }

    // Get quiz questions based on type
    getQuizQuestions(quizType) {
        const questionSets = {
            math: [
                {
                    id: 1,
                    question: "What is the derivative of x²?",
                    options: ["2x", "x", "2x²", "x²"],
                    correct: 0,
                    subject: "Calculus",
                    difficulty: "Easy"
                },
                {
                    id: 2,
                    question: "Solve: 2x + 5 = 13",
                    options: ["x = 4", "x = 3", "x = 5", "x = 6"],
                    correct: 0,
                    subject: "Algebra",
                    difficulty: "Easy"
                },
                {
                    id: 3,
                    question: "What is the area of a circle with radius 7?",
                    options: ["49π", "14π", "154π", "22π"],
                    correct: 0,
                    subject: "Geometry",
                    difficulty: "Medium"
                },
                {
                    id: 4,
                    question: "Find the limit: lim(x→0) sin(x)/x",
                    options: ["0", "1", "∞", "undefined"],
                    correct: 1,
                    subject: "Calculus",
                    difficulty: "Hard"
                },
                {
                    id: 5,
                    question: "What is the value of log₁₀(100)?",
                    options: ["1", "2", "10", "100"],
                    correct: 1,
                    subject: "Logarithms",
                    difficulty: "Easy"
                }
            ],
            science: [
                {
                    id: 1,
                    question: "What is the chemical symbol for Gold?",
                    options: ["Go", "Gd", "Au", "Ag"],
                    correct: 2,
                    subject: "Chemistry",
                    difficulty: "Easy"
                },
                {
                    id: 2,
                    question: "What is the speed of light in vacuum?",
                    options: ["3 × 10⁸ m/s", "3 × 10⁶ m/s", "3 × 10⁹ m/s", "3 × 10⁷ m/s"],
                    correct: 0,
                    subject: "Physics",
                    difficulty: "Easy"
                },
                {
                    id: 3,
                    question: "Which organelle is known as the powerhouse of the cell?",
                    options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi Apparatus"],
                    correct: 1,
                    subject: "Biology",
                    difficulty: "Easy"
                },
                {
                    id: 4,
                    question: "What is the pH of pure water?",
                    options: ["6", "7", "8", "14"],
                    correct: 1,
                    subject: "Chemistry",
                    difficulty: "Easy"
                },
                {
                    id: 5,
                    question: "Which gas makes up most of Earth's atmosphere?",
                    options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"],
                    correct: 2,
                    subject: "Chemistry",
                    difficulty: "Easy"
                }
            ],
            general: [
                {
                    id: 1,
                    question: "Who wrote 'Romeo and Juliet'?",
                    options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
                    correct: 1,
                    subject: "Literature",
                    difficulty: "Easy"
                },
                {
                    id: 2,
                    question: "What is the capital of Australia?",
                    options: ["Sydney", "Melbourne", "Canberra", "Perth"],
                    correct: 2,
                    subject: "Geography",
                    difficulty: "Medium"
                },
                {
                    id: 3,
                    question: "In which year did World War II end?",
                    options: ["1944", "1945", "1946", "1947"],
                    correct: 1,
                    subject: "History",
                    difficulty: "Easy"
                },
                {
                    id: 4,
                    question: "Which planet is known as the Red Planet?",
                    options: ["Venus", "Mars", "Jupiter", "Saturn"],
                    correct: 1,
                    subject: "Astronomy",
                    difficulty: "Easy"
                },
                {
                    id: 5,
                    question: "What is the largest ocean on Earth?",
                    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
                    correct: 3,
                    subject: "Geography",
                    difficulty: "Easy"
                }
            ]
        };

        return questionSets[quizType] || [];
    }

    // Load current question
    loadQuestion() {
        const question = this.questions[this.currentQuestion];
        if (!question) return;

        // Update question display
        document.getElementById('question-text').textContent = question.question;
        document.getElementById('question-subject').textContent = question.subject;
        document.getElementById('question-subject').style.display = 'inline-block';
        
        // Update progress
        document.getElementById('current-question').textContent = this.currentQuestion + 1;
        document.getElementById('total-questions').textContent = this.questions.length;
        
        // Update progress bar
        const progress = ((this.currentQuestion + 1) / this.questions.length) * 100;
        document.getElementById('progress-fill').style.width = progress + '%';
        
        // Load options
        this.loadOptions(question);
        
        // Update navigation buttons
        this.updateNavigationButtons();
        
        // Start timing for this question
        this.startQuestionTiming();
    }

    // Load question options
    loadOptions(question) {
        const container = document.getElementById('options-container');
        container.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.innerHTML = `
                <input type="radio" name="answer" value="${index}" id="option-${index}">
                <label for="option-${index}">${option}</label>
            `;
            
            // Add click event
            optionElement.addEventListener('click', () => {
                this.selectOption(index);
            });
            
            container.appendChild(optionElement);
        });
        
        // Check if already answered
        if (this.answers[this.currentQuestion] !== null) {
            const selectedOption = document.querySelector(`input[value="${this.answers[this.currentQuestion]}"]`);
            if (selectedOption) {
                selectedOption.checked = true;
                selectedOption.parentElement.classList.add('selected');
            }
        }
    }

    // Select an option
    selectOption(optionIndex) {
        // Remove previous selection
        document.querySelectorAll('.option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Add selection to clicked option
        const selectedOption = document.querySelector(`input[value="${optionIndex}"]`);
        if (selectedOption) {
            selectedOption.checked = true;
            selectedOption.parentElement.classList.add('selected');
        }
        
        // Store answer
        this.answers[this.currentQuestion] = optionIndex;
    }

    // Update navigation buttons
    updateNavigationButtons() {
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const submitBtn = document.getElementById('submit-btn');
        
        prevBtn.style.display = this.currentQuestion > 0 ? 'flex' : 'none';
        
        if (this.currentQuestion === this.questions.length - 1) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'flex';
        } else {
            nextBtn.style.display = 'flex';
            submitBtn.style.display = 'none';
        }
    }

    // Start quiz timer
    startQuizTimer() {
        this.quizTimer = setInterval(() => {
            const elapsed = Date.now() - this.quizStartTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            
            const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            document.getElementById('quiz-timer').textContent = timeString;
        }, 1000);
    }

    // Start question timer (30 second minimum)
    startQuestionTimer() {
        this.currentQuestionTime = 0;
        this.isQuestionTimerActive = true;
        
        this.questionTimer = setInterval(() => {
            this.currentQuestionTime++;
            const remaining = Math.max(0, this.minimumTime - this.currentQuestionTime);
            
            document.getElementById('question-timer').textContent = remaining;
            
            // Update timer status
            const statusElement = document.getElementById('timer-status');
            if (remaining > 0) {
                statusElement.textContent = `Minimum time required: ${remaining}s`;
                statusElement.style.color = '#ff6b6b';
            } else {
                statusElement.textContent = 'You can proceed to next question';
                statusElement.style.color = '#28a745';
            }
            
            // Update timer appearance
            const timerContainer = document.querySelector('.question-timer-container');
            if (remaining <= 5) {
                timerContainer.classList.add('danger');
            } else if (remaining <= 10) {
                timerContainer.classList.add('warning');
            } else {
                timerContainer.classList.remove('warning', 'danger');
            }
        }, 1000);
    }

    // Start timing for current question
    startQuestionTiming() {
        this.questionStartTime = Date.now();
        this.timingData[this.currentQuestion].startTime = this.questionStartTime;
    }

    // Stop timing for current question
    stopQuestionTiming() {
        if (this.questionStartTime) {
            const endTime = Date.now();
            const timeSpent = Math.floor((endTime - this.questionStartTime) / 1000);
            
            this.timingData[this.currentQuestion].endTime = endTime;
            this.timingData[this.currentQuestion].timeSpent = timeSpent;
            this.timingData[this.currentQuestion].status = this.answers[this.currentQuestion] !== null ? 'answered' : 'skipped';
        }
    }

    // Next question
    nextQuestion() {
        // Check if minimum time has passed
        if (this.currentQuestionTime < this.minimumTime) {
            alert(`Please wait ${this.minimumTime - this.currentQuestionTime} more seconds before proceeding.`);
            return;
        }
        
        this.stopQuestionTiming();
        this.clearQuestionTimer();
        
        if (this.currentQuestion < this.questions.length - 1) {
            this.currentQuestion++;
            this.loadQuestion();
            this.startQuestionTimer();
        }
    }

    // Previous question
    previousQuestion() {
        this.stopQuestionTiming();
        this.clearQuestionTimer();
        
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.loadQuestion();
            this.startQuestionTimer();
        }
    }

    // Clear question timer
    clearQuestionTimer() {
        if (this.questionTimer) {
            clearInterval(this.questionTimer);
            this.questionTimer = null;
        }
        this.isQuestionTimerActive = false;
    }

    // Submit quiz
    submitQuiz() {
        // Check if minimum time has passed
        if (this.currentQuestionTime < this.minimumTime) {
            alert(`Please wait ${this.minimumTime - this.currentQuestionTime} more seconds before submitting.`);
            return;
        }
        
        this.stopQuestionTiming();
        this.clearQuestionTimer();
        this.clearQuizTimer();
        
        this.showResults();
    }

    // Clear quiz timer
    clearQuizTimer() {
        if (this.quizTimer) {
            clearInterval(this.quizTimer);
            this.quizTimer = null;
        }
    }

    // Show results with timing analysis
    showResults() {
        const totalTime = Math.floor((Date.now() - this.quizStartTime) / 1000);
        const correctAnswers = this.calculateScore();
        const percentage = Math.round((correctAnswers / this.questions.length) * 100);
        
        // Update basic results
        document.getElementById('quiz-name').textContent = this.getQuizName(this.currentQuiz);
        document.getElementById('score').textContent = `${correctAnswers}/${this.questions.length}`;
        document.getElementById('percentage').textContent = `${percentage}%`;
        document.getElementById('total-time').textContent = this.formatTime(totalTime);
        
        // Calculate timing analysis
        this.calculateTimingAnalysis();
        
        // Show results section
        document.getElementById('quiz-section').style.display = 'none';
        document.getElementById('results').style.display = 'block';
    }

    // Calculate score
    calculateScore() {
        let correct = 0;
        this.questions.forEach((question, index) => {
            if (this.answers[index] === question.correct) {
                correct++;
            }
        });
        return correct;
    }

    // Calculate timing analysis
    calculateTimingAnalysis() {
        const times = this.timingData.map(data => data.timeSpent).filter(time => time > 0);
        
        if (times.length === 0) return;
        
        const avgTime = Math.round(times.reduce((sum, time) => sum + time, 0) / times.length);
        const fastestTime = Math.min(...times);
        const slowestTime = Math.max(...times);
        const under30s = times.filter(time => time < 30).length;
        const over2min = times.filter(time => time > 120).length;
        
        // Update analysis cards
        document.getElementById('avg-time').textContent = this.formatTime(avgTime);
        document.getElementById('fastest-time').textContent = this.formatTime(fastestTime);
        document.getElementById('slowest-time').textContent = this.formatTime(slowestTime);
        document.getElementById('under-30s').textContent = under30s;
        document.getElementById('over-2min').textContent = over2min;
        
        // Generate timing table
        this.generateTimingTable();
    }

    // Generate timing table
    generateTimingTable() {
        const tbody = document.getElementById('timing-table-body');
        tbody.innerHTML = '';
        
        this.questions.forEach((question, index) => {
            const timing = this.timingData[index];
            const isCorrect = this.answers[index] === question.correct;
            const status = this.answers[index] === null ? 'skipped' : (isCorrect ? 'correct' : 'incorrect');
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>Question ${index + 1}</td>
                <td>${this.formatTime(timing.timeSpent)}</td>
                <td class="status-${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</td>
                <td>${question.difficulty}</td>
            `;
            tbody.appendChild(row);
        });
    }

    // Format time in MM:SS format
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // Get quiz name
    getQuizName(quizType) {
        const names = {
            math: 'Mathematics Quiz',
            science: 'Science Quiz',
            general: 'General Knowledge Quiz'
        };
        return names[quizType] || 'Quiz';
    }

    // Retake quiz
    retakeQuiz() {
        this.startQuiz(this.currentQuiz);
    }

    // Back to quizzes
    backToQuizzes() {
        document.getElementById('results').style.display = 'none';
        document.getElementById('quiz-selection').style.display = 'block';
        
        // Clear all timers
        this.clearQuestionTimer();
        this.clearQuizTimer();
    }

    // Download report
    downloadReport() {
        const report = this.generateReport();
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `quiz-report-${this.currentQuiz}-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Generate detailed report
    generateReport() {
        const totalTime = Math.floor((Date.now() - this.quizStartTime) / 1000);
        const correctAnswers = this.calculateScore();
        const percentage = Math.round((correctAnswers / this.questions.length) * 100);
        
        let report = `QUIZ TRACKER REPORT\n`;
        report += `========================\n\n`;
        report += `Quiz: ${this.getQuizName(this.currentQuiz)}\n`;
        report += `Date: ${new Date().toLocaleDateString()}\n`;
        report += `Time: ${new Date().toLocaleTimeString()}\n\n`;
        report += `RESULTS SUMMARY\n`;
        report += `===============\n`;
        report += `Score: ${correctAnswers}/${this.questions.length} (${percentage}%)\n`;
        report += `Total Time: ${this.formatTime(totalTime)}\n\n`;
        
        const times = this.timingData.map(data => data.timeSpent).filter(time => time > 0);
        if (times.length > 0) {
            const avgTime = Math.round(times.reduce((sum, time) => sum + time, 0) / times.length);
            const fastestTime = Math.min(...times);
            const slowestTime = Math.max(...times);
            
            report += `TIMING ANALYSIS\n`;
            report += `===============\n`;
            report += `Average Time per Question: ${this.formatTime(avgTime)}\n`;
            report += `Fastest Question: ${this.formatTime(fastestTime)}\n`;
            report += `Slowest Question: ${this.formatTime(slowestTime)}\n\n`;
        }
        
        report += `QUESTION-WISE BREAKDOWN\n`;
        report += `======================\n`;
        this.questions.forEach((question, index) => {
            const timing = this.timingData[index];
            const isCorrect = this.answers[index] === question.correct;
            const status = this.answers[index] === null ? 'SKIPPED' : (isCorrect ? 'CORRECT' : 'INCORRECT');
            
            report += `Q${index + 1}: ${question.question}\n`;
            report += `Time: ${this.formatTime(timing.timeSpent)} | Status: ${status} | Difficulty: ${question.difficulty}\n\n`;
        });
        
        return report;
    }
}

// Initialize quiz tracker when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.quizTracker = new QuizTracker();
});

// Global functions for HTML onclick events
function startQuiz(quizType) {
    window.quizTracker.startQuiz(quizType);
}

function nextQuestion() {
    window.quizTracker.nextQuestion();
}

function previousQuestion() {
    window.quizTracker.previousQuestion();
}

function submitQuiz() {
    window.quizTracker.submitQuiz();
}

function retakeQuiz() {
    window.quizTracker.retakeQuiz();
}

function backToQuizzes() {
    window.quizTracker.backToQuizzes();
}

function downloadReport() {
    window.quizTracker.downloadReport();
}
