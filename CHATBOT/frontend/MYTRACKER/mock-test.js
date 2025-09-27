// Mock Test - Competitive Exam Practice with Time Analysis
class MockTestTracker {
    constructor() {
        this.currentExam = null;
        this.currentQuestion = 0;
        this.questions = [];
        this.answers = [];
        this.timingData = [];
        this.testStartTime = null;
        this.questionStartTime = null;
        this.questionTimer = null;
        this.testTimer = null;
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

    // Select exam and start test
    selectExam(examType) {
        this.currentExam = examType;
        this.questions = this.getExamQuestions(examType);
        this.answers = new Array(this.questions.length).fill(null);
        this.timingData = new Array(this.questions.length).fill({
            timeSpent: 0,
            startTime: null,
            endTime: null,
            status: 'not_attempted'
        });
        
        this.currentQuestion = 0;
        this.testStartTime = Date.now();
        
        // Show test section
        document.getElementById('exam-selection').style.display = 'none';
        document.getElementById('mock-test').style.display = 'block';
        
        this.loadQuestion();
        this.startTestTimer();
        this.startQuestionTimer();
    }

    // Get exam questions based on type
    getExamQuestions(examType) {
        const questionSets = {
            upsc: [
                {
                    id: 1,
                    question: "Which of the following is not a fundamental right under the Indian Constitution?",
                    options: ["Right to Equality", "Right to Property", "Right to Freedom", "Right against Exploitation"],
                    correct: 1,
                    subject: "Polity",
                    difficulty: "Medium",
                    marks: 4
                },
                {
                    id: 2,
                    question: "The 'Doctrine of Lapse' was introduced by which Governor-General?",
                    options: ["Lord Dalhousie", "Lord Canning", "Lord Curzon", "Lord Mountbatten"],
                    correct: 0,
                    subject: "History",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 3,
                    question: "Which river is known as the 'Sorrow of Bengal'?",
                    options: ["Ganga", "Damodar", "Hooghly", "Brahmaputra"],
                    correct: 1,
                    subject: "Geography",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 4,
                    question: "The term 'Gross Domestic Product' (GDP) refers to:",
                    options: ["Total value of goods and services produced within a country", "Total value of goods and services produced by citizens", "Total value of goods and services consumed", "Total value of goods and services exported"],
                    correct: 0,
                    subject: "Economy",
                    difficulty: "Medium",
                    marks: 4
                },
                {
                    id: 5,
                    question: "Which article of the Indian Constitution deals with the Right to Education?",
                    options: ["Article 21A", "Article 19", "Article 15", "Article 16"],
                    correct: 0,
                    subject: "Polity",
                    difficulty: "Hard",
                    marks: 4
                }
            ],
            jee: [
                {
                    id: 1,
                    question: "What is the value of ∫₀^π sin(x) dx?",
                    options: ["0", "1", "2", "π"],
                    correct: 2,
                    subject: "Mathematics",
                    difficulty: "Medium",
                    marks: 4
                },
                {
                    id: 2,
                    question: "Which of the following is the correct IUPAC name for CH₃-CH₂-OH?",
                    options: ["Methanol", "Ethanol", "Propanol", "Butanol"],
                    correct: 1,
                    subject: "Chemistry",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 3,
                    question: "A particle moves with constant acceleration. If its velocity increases from 10 m/s to 20 m/s in 5 seconds, what is its acceleration?",
                    options: ["1 m/s²", "2 m/s²", "3 m/s²", "4 m/s²"],
                    correct: 1,
                    subject: "Physics",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 4,
                    question: "What is the hybridization of carbon in methane (CH₄)?",
                    options: ["sp", "sp²", "sp³", "sp³d"],
                    correct: 2,
                    subject: "Chemistry",
                    difficulty: "Medium",
                    marks: 4
                },
                {
                    id: 5,
                    question: "The de Broglie wavelength of an electron moving with velocity v is given by:",
                    options: ["h/mv", "mv/h", "h/mv²", "mv²/h"],
                    correct: 0,
                    subject: "Physics",
                    difficulty: "Hard",
                    marks: 4
                }
            ],
            gate: [
                {
                    id: 1,
                    question: "What is the time complexity of binary search?",
                    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
                    correct: 1,
                    subject: "Computer Science",
                    difficulty: "Easy",
                    marks: 1
                },
                {
                    id: 2,
                    question: "Which data structure follows LIFO principle?",
                    options: ["Queue", "Stack", "Array", "Linked List"],
                    correct: 1,
                    subject: "Computer Science",
                    difficulty: "Easy",
                    marks: 1
                },
                {
                    id: 3,
                    question: "What is the output of the following C code: printf(\"%d\", sizeof('a'));",
                    options: ["1", "2", "4", "8"],
                    correct: 2,
                    subject: "Programming",
                    difficulty: "Medium",
                    marks: 1
                },
                {
                    id: 4,
                    question: "Which sorting algorithm has the best average-case time complexity?",
                    options: ["Bubble Sort", "Selection Sort", "Quick Sort", "Insertion Sort"],
                    correct: 2,
                    subject: "Algorithms",
                    difficulty: "Medium",
                    marks: 1
                },
                {
                    id: 5,
                    question: "What is the maximum number of edges in a simple graph with n vertices?",
                    options: ["n-1", "n(n-1)/2", "n²", "2n"],
                    correct: 1,
                    subject: "Graph Theory",
                    difficulty: "Hard",
                    marks: 1
                }
            ],
            amcat: [
                {
                    id: 1,
                    question: "What is the output of: int x = 5; printf(\"%d\", x++);",
                    options: ["5", "6", "4", "Error"],
                    correct: 0,
                    subject: "Programming",
                    difficulty: "Easy",
                    marks: 1
                },
                {
                    id: 2,
                    question: "Which of the following is not a valid variable name in C?",
                    options: ["_var", "var1", "1var", "var_name"],
                    correct: 2,
                    subject: "Programming",
                    difficulty: "Easy",
                    marks: 1
                },
                {
                    id: 3,
                    question: "What does the 'break' statement do in a loop?",
                    options: ["Skip current iteration", "Exit the loop", "Continue to next iteration", "Restart the loop"],
                    correct: 1,
                    subject: "Programming",
                    difficulty: "Easy",
                    marks: 1
                },
                {
                    id: 4,
                    question: "Which operator is used for logical AND in C?",
                    options: ["&", "&&", "|", "||"],
                    correct: 1,
                    subject: "Programming",
                    difficulty: "Easy",
                    marks: 1
                },
                {
                    id: 5,
                    question: "What is the size of 'int' data type in C?",
                    options: ["1 byte", "2 bytes", "4 bytes", "Depends on system"],
                    correct: 3,
                    subject: "Programming",
                    difficulty: "Medium",
                    marks: 1
                }
            ],
            neet: [
                {
                    id: 1,
                    question: "Which of the following is the powerhouse of the cell?",
                    options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi Apparatus"],
                    correct: 1,
                    subject: "Biology",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 2,
                    question: "What is the chemical formula of glucose?",
                    options: ["C₆H₁₂O₆", "C₆H₁₀O₅", "C₅H₁₂O₆", "C₆H₁₄O₆"],
                    correct: 0,
                    subject: "Chemistry",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 3,
                    question: "Which blood group is known as the universal donor?",
                    options: ["A+", "B+", "AB+", "O-"],
                    correct: 3,
                    subject: "Biology",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 4,
                    question: "What is the SI unit of electric current?",
                    options: ["Volt", "Ampere", "Ohm", "Watt"],
                    correct: 1,
                    subject: "Physics",
                    difficulty: "Easy",
                    marks: 4
                },
                {
                    id: 5,
                    question: "Which part of the brain controls balance and coordination?",
                    options: ["Cerebrum", "Cerebellum", "Medulla", "Pons"],
                    correct: 1,
                    subject: "Biology",
                    difficulty: "Medium",
                    marks: 4
                }
            ]
        };

        return questionSets[examType] || [];
    }

    // Load current question
    loadQuestion() {
        const question = this.questions[this.currentQuestion];
        if (!question) return;

        // Update question display
        document.getElementById('question-text').textContent = question.question;
        document.getElementById('question-subject').textContent = question.subject;
        document.getElementById('question-subject').style.display = 'inline-block';
        document.getElementById('question-marks').textContent = `+${question.marks}, -${Math.floor(question.marks/4)}`;
        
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

    // Start test timer
    startTestTimer() {
        this.testTimer = setInterval(() => {
            const elapsed = Date.now() - this.testStartTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            
            const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            document.getElementById('timer').textContent = timeString;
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

    // Submit test
    submitTest() {
        // Check if minimum time has passed
        if (this.currentQuestionTime < this.minimumTime) {
            alert(`Please wait ${this.minimumTime - this.currentQuestionTime} more seconds before submitting.`);
            return;
        }
        
        this.stopQuestionTiming();
        this.clearQuestionTimer();
        this.clearTestTimer();
        
        this.showResults();
    }

    // Clear test timer
    clearTestTimer() {
        if (this.testTimer) {
            clearInterval(this.testTimer);
            this.testTimer = null;
        }
    }

    // Show results with timing analysis
    showResults() {
        const totalTime = Math.floor((Date.now() - this.testStartTime) / 1000);
        const score = this.calculateScore();
        const percentage = Math.round((score / this.questions.length) * 100);
        
        // Update basic results
        document.getElementById('exam-name').textContent = this.getExamName(this.currentExam);
        document.getElementById('score').textContent = `${score}/${this.questions.length}`;
        document.getElementById('percentage').textContent = `${percentage}%`;
        document.getElementById('time-taken').textContent = this.formatTime(totalTime);
        
        // Calculate timing analysis
        this.calculateTimingAnalysis();
        
        // Show results section
        document.getElementById('mock-test').style.display = 'none';
        document.getElementById('results').style.display = 'block';
    }

    // Calculate score
    calculateScore() {
        let score = 0;
        this.questions.forEach((question, index) => {
            if (this.answers[index] === question.correct) {
                score += question.marks;
            } else if (this.answers[index] !== null) {
                score -= Math.floor(question.marks / 4); // Negative marking
            }
        });
        return Math.max(0, score);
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

    // Get exam name
    getExamName(examType) {
        const names = {
            upsc: 'UPSC Civil Services Examination',
            jee: 'Joint Entrance Examination (JEE)',
            gate: 'Graduate Aptitude Test in Engineering (GATE)',
            amcat: 'Aspiring Minds Computer Adaptive Test (AMCAT)',
            neet: 'National Eligibility cum Entrance Test (NEET)'
        };
        return names[examType] || 'Mock Test';
    }

    // Retake test
    retakeTest() {
        this.selectExam(this.currentExam);
    }

    // Back to exams
    backToExams() {
        document.getElementById('results').style.display = 'none';
        document.getElementById('exam-selection').style.display = 'block';
        
        // Clear all timers
        this.clearQuestionTimer();
        this.clearTestTimer();
    }

    // Download report
    downloadReport() {
        const report = this.generateReport();
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mock-test-report-${this.currentExam}-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Generate detailed report
    generateReport() {
        const totalTime = Math.floor((Date.now() - this.testStartTime) / 1000);
        const score = this.calculateScore();
        const percentage = Math.round((score / this.questions.length) * 100);
        
        let report = `MOCK TEST REPORT\n`;
        report += `==================\n\n`;
        report += `Exam: ${this.getExamName(this.currentExam)}\n`;
        report += `Date: ${new Date().toLocaleDateString()}\n`;
        report += `Time: ${new Date().toLocaleTimeString()}\n\n`;
        report += `RESULTS SUMMARY\n`;
        report += `===============\n`;
        report += `Score: ${score}/${this.questions.length} (${percentage}%)\n`;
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
            report += `Time: ${this.formatTime(timing.timeSpent)} | Status: ${status} | Difficulty: ${question.difficulty} | Subject: ${question.subject}\n\n`;
        });
        
        return report;
    }
}

// Initialize mock test tracker when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.mockTestTracker = new MockTestTracker();
});

// Global functions for HTML onclick events
function selectExam(examType) {
    window.mockTestTracker.selectExam(examType);
}

function nextQuestion() {
    window.mockTestTracker.nextQuestion();
}

function previousQuestion() {
    window.mockTestTracker.previousQuestion();
}

function submitTest() {
    window.mockTestTracker.submitTest();
}

function retakeTest() {
    window.mockTestTracker.retakeTest();
}

function backToExams() {
    window.mockTestTracker.backToExams();
}

function downloadReport() {
    window.mockTestTracker.downloadReport();
}
