// Mock Test JavaScript functionality
let currentExam = '';
let currentQuestion = 0;
let questions = [];
let userAnswers = {};
let startTime = null;
let timerInterval = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    initializeAnimations();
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

// Initialize animations
function initializeAnimations() {
    const examButtons = document.querySelectorAll('.exam-btn');
    examButtons.forEach((btn, index) => {
        btn.style.opacity = '0';
        btn.style.transform = 'translateY(30px)';
        btn.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        
        setTimeout(() => {
            btn.style.opacity = '1';
            btn.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Select Exam Function
function selectExam(exam) {
    currentExam = exam;
    questions = getQuestionsForExam(exam);
    userAnswers = {};
    currentQuestion = 0;
    startTime = new Date();
    
    // Hide exam selection and show mock test
    document.getElementById('exam-selection').style.display = 'none';
    document.getElementById('mock-test').style.display = 'block';
    document.getElementById('results').style.display = 'none';
    
    // Update test info
    updateTestInfo();
    displayQuestion();
    startTimer();
}

// Get questions for specific exam
function getQuestionsForExam(exam) {
    const questionBanks = {
        upsc: getUPSCQuestions(),
        jee: getJEEQuestions(),
        gate: getGATEQuestions(),
        amcat: getAMCATQuestions(),
        neet: getNEETQuestions()
    };
    
    return questionBanks[exam] || [];
}

// Update test information
function updateTestInfo() {
    const examNames = {
        upsc: 'UPSC Civil Services',
        jee: 'JEE Main & Advanced',
        gate: 'GATE Engineering',
        amcat: 'AMCAT Aptitude',
        neet: 'NEET Medical'
    };
    
    document.getElementById('test-title').textContent = examNames[currentExam];
    document.getElementById('test-subtitle').textContent = 'Previous Year Questions';
    document.getElementById('total-questions').textContent = questions.length;
}

// Display current question
function displayQuestion() {
    if (currentQuestion >= questions.length) {
        showResults();
        return;
    }
    
    const question = questions[currentQuestion];
    
    // Update question text with proper formatting
    document.getElementById('question-text').innerHTML = `
        <strong>Question ${currentQuestion + 1}:</strong><br>
        ${question.question}
    `;
    document.getElementById('question-type').textContent = question.type;
    document.getElementById('question-marks').textContent = question.marks;
    
    // Display subject if available
    const subjectElement = document.getElementById('question-subject');
    if (subjectElement && question.subject) {
        subjectElement.textContent = question.subject;
        subjectElement.style.display = 'block';
    } else if (subjectElement) {
        subjectElement.style.display = 'none';
    }
    
    // Update progress
    document.getElementById('current-question').textContent = currentQuestion + 1;
    const progress = ((currentQuestion + 1) / questions.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    
    // Generate options with proper formatting
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        if (userAnswers[currentQuestion] === index) {
            optionElement.classList.add('selected');
        }
        
        optionElement.innerHTML = `
            <input type="radio" name="question-${currentQuestion}" value="${index}" id="option-${index}" 
                   ${userAnswers[currentQuestion] === index ? 'checked' : ''}>
            <label for="option-${index}">
                <span class="option-label">${String.fromCharCode(65 + index)}.</span>
                <span class="option-text">${option}</span>
            </label>
        `;
        
        optionElement.addEventListener('click', function() {
            selectOption(index);
        });
        
        optionsContainer.appendChild(optionElement);
    });
    
    // Update navigation buttons
    updateNavigationButtons();
    
    // Add smooth transition effect
    const questionContainer = document.querySelector('.question-container');
    questionContainer.style.opacity = '0';
    questionContainer.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        questionContainer.style.opacity = '1';
        questionContainer.style.transform = 'translateY(0)';
    }, 100);
}

// This function is now defined above in the updated code

// Update navigation buttons
function updateNavigationButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');
    
    prevBtn.style.display = currentQuestion > 0 ? 'flex' : 'none';
    
    if (currentQuestion === questions.length - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'flex';
    } else {
        nextBtn.style.display = 'flex';
        submitBtn.style.display = 'none';
    }
}

// Previous question
function previousQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        displayQuestion();
    }
}

// Next question
function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        displayQuestion();
    }
}

// Auto-save answer when option is selected
function selectOption(optionIndex) {
    userAnswers[currentQuestion] = optionIndex;
    
    // Update visual selection
    const options = document.querySelectorAll('.option');
    options.forEach((option, index) => {
        if (index === optionIndex) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
    
    // Update radio button
    const radioButton = document.getElementById(`option-${optionIndex}`);
    if (radioButton) {
        radioButton.checked = true;
    }
    
    // Auto-advance to next question after 2 seconds (optional)
    // setTimeout(() => {
    //     if (currentQuestion < questions.length - 1) {
    //         nextQuestion();
    //     }
    // }, 2000);
}

// Submit test
function submitTest() {
    stopTimer();
    showResults();
}

// Start timer
function startTimer() {
    startTime = new Date();
    timerInterval = setInterval(updateTimer, 1000);
}

// Update timer
function updateTimer() {
    if (!startTime) return;
    
    const now = new Date();
    const elapsed = now - startTime;
    
    const hours = Math.floor(elapsed / 3600000);
    const minutes = Math.floor((elapsed % 3600000) / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    
    const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('timer').textContent = timeString;
}

// Stop timer
function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// Show results
function showResults() {
    stopTimer();
    
    // Calculate score
    let correctAnswers = 0;
    questions.forEach((question, index) => {
        if (userAnswers[index] === question.correctAnswer) {
            correctAnswers++;
        }
    });
    
    const score = correctAnswers;
    const percentage = Math.round((score / questions.length) * 100);
    const timeTaken = document.getElementById('timer').textContent;
    
    // Update results
    document.getElementById('exam-name').textContent = document.getElementById('test-title').textContent;
    document.getElementById('score').textContent = `${score}/${questions.length}`;
    document.getElementById('percentage').textContent = `${percentage}%`;
    document.getElementById('time-taken').textContent = timeTaken;
    document.getElementById('rank').textContent = getRank(percentage);
    
    // Hide mock test and show results
    document.getElementById('mock-test').style.display = 'none';
    document.getElementById('results').style.display = 'block';
}

// Get rank based on percentage
function getRank(percentage) {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 80) return 'Very Good';
    if (percentage >= 70) return 'Good';
    if (percentage >= 60) return 'Average';
    return 'Needs Improvement';
}

// Retake test
function retakeTest() {
    selectExam(currentExam);
}

// Back to exams
function backToExams() {
    document.getElementById('exam-selection').style.display = 'block';
    document.getElementById('mock-test').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    stopTimer();
}

// UPSC Questions - Comprehensive set
function getUPSCQuestions() {
    return [
        // Polity Questions
        {
            question: "Which of the following is not a fundamental right under the Indian Constitution?",
            options: [
                "Right to Equality",
                "Right to Freedom",
                "Right to Property",
                "Right against Exploitation"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Polity"
        },
        {
            question: "The 'Doctrine of Basic Structure' was propounded by the Supreme Court in which case?",
            options: [
                "Kesavananda Bharati v. State of Kerala",
                "Golak Nath v. State of Punjab",
                "Minerva Mills v. Union of India",
                "S.R. Bommai v. Union of India"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Polity"
        },
        {
            question: "Which article of the Indian Constitution deals with the Right to Education?",
            options: [
                "Article 21A",
                "Article 19",
                "Article 32",
                "Article 14"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Polity"
        },
        // History Questions
        {
            question: "Who was the first woman Prime Minister of India?",
            options: [
                "Sonia Gandhi",
                "Indira Gandhi",
                "Pratibha Patil",
                "Sushma Swaraj"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "History"
        },
        {
            question: "The Quit India Movement was launched in which year?",
            options: [
                "1940",
                "1942",
                "1944",
                "1946"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "History"
        },
        {
            question: "Who was known as the 'Iron Man of India'?",
            options: [
                "Jawaharlal Nehru",
                "Sardar Vallabhbhai Patel",
                "Subhash Chandra Bose",
                "Mahatma Gandhi"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "History"
        },
        // Geography Questions
        {
            question: "Which of the following is the highest peak in India?",
            options: [
                "Mount Everest",
                "K2",
                "Kangchenjunga",
                "Nanda Devi"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Geography"
        },
        {
            question: "The 'Green Revolution' in India was primarily associated with which crop?",
            options: [
                "Rice",
                "Wheat",
                "Sugarcane",
                "Cotton"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Geography"
        },
        {
            question: "Which river is known as the 'Sorrow of Bengal'?",
            options: [
                "Ganga",
                "Yamuna",
                "Damodar",
                "Hooghly"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Geography"
        },
        // Economy Questions
        {
            question: "What is the full form of GDP?",
            options: [
                "Gross Domestic Product",
                "Gross Development Product",
                "General Domestic Product",
                "General Development Product"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Economy"
        },
        {
            question: "Which of the following is not a direct tax?",
            options: [
                "Income Tax",
                "Corporate Tax",
                "GST",
                "Wealth Tax"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Economy"
        },
        {
            question: "The Reserve Bank of India was established in which year?",
            options: [
                "1934",
                "1935",
                "1947",
                "1950"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Economy"
        },
        // Science & Technology Questions
        {
            question: "Which of the following is not a renewable source of energy?",
            options: [
                "Solar Energy",
                "Wind Energy",
                "Coal",
                "Hydroelectric Energy"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Science & Technology"
        },
        {
            question: "What is the chemical formula of water?",
            options: [
                "H2O",
                "H2O2",
                "CO2",
                "O2"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Science & Technology"
        },
        {
            question: "Which of the following is a greenhouse gas?",
            options: [
                "Oxygen",
                "Nitrogen",
                "Carbon Dioxide",
                "Hydrogen"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Science & Technology"
        },
        // Current Affairs Questions
        {
            question: "Which country hosted the G20 Summit in 2023?",
            options: [
                "India",
                "China",
                "USA",
                "Germany"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Current Affairs"
        },
        {
            question: "What is the theme of the 2023 Republic Day parade?",
            options: [
                "Viksit Bharat",
                "Azadi Ka Amrit Mahotsav",
                "Ek Bharat Shreshtha Bharat",
                "Digital India"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Current Affairs"
        }
    ];
}

// JEE Questions - Comprehensive set
function getJEEQuestions() {
    return [
        // Physics Questions
        {
            question: "A particle moves in a straight line with velocity v = 3t² - 2t + 1. What is the acceleration at t = 2s?",
            options: [
                "10 m/s²",
                "11 m/s²",
                "12 m/s²",
                "13 m/s²"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        {
            question: "What is the value of sin(90°)?",
            options: [
                "0",
                "1",
                "-1",
                "∞"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        {
            question: "Which of the following is a vector quantity?",
            options: [
                "Speed",
                "Distance",
                "Velocity",
                "Time"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        {
            question: "What is the speed of light in vacuum?",
            options: [
                "3 × 10⁸ m/s",
                "3 × 10⁶ m/s",
                "3 × 10¹⁰ m/s",
                "3 × 10⁹ m/s"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        {
            question: "Which law states that energy cannot be created or destroyed?",
            options: [
                "Newton's First Law",
                "Law of Conservation of Energy",
                "Ohm's Law",
                "Boyle's Law"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        // Chemistry Questions
        {
            question: "What is the IUPAC name of CH₃-CH₂-CH₂-OH?",
            options: [
                "Ethanol",
                "Propanol",
                "Butanol",
                "Methanol"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "Which of the following is not a noble gas?",
            options: [
                "Helium",
                "Neon",
                "Argon",
                "Chlorine"
            ],
            correctAnswer: 3,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "The oxidation state of Cr in K₂Cr₂O₇ is:",
            options: [
                "+3",
                "+6",
                "+4",
                "+5"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "What is the molecular formula of benzene?",
            options: [
                "C6H6",
                "C6H12",
                "C6H5OH",
                "C6H5COOH"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "Which of the following is an example of a covalent bond?",
            options: [
                "NaCl",
                "H2O",
                "CaCl2",
                "MgO"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        // Mathematics Questions
        {
            question: "If f(x) = x³ - 3x + 1, then f'(x) = ?",
            options: [
                "3x² - 3",
                "3x² + 3",
                "x² - 3",
                "3x² - 1"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Mathematics"
        },
        {
            question: "What is the derivative of x²?",
            options: [
                "x",
                "2x",
                "x²",
                "2x²"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Mathematics"
        },
        {
            question: "What is the value of ∫(2x + 3)dx?",
            options: [
                "x² + 3x + C",
                "2x² + 3x + C",
                "x² + 3",
                "2x + 3"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Mathematics"
        },
        {
            question: "What is the value of log₁₀(100)?",
            options: [
                "1",
                "2",
                "10",
                "100"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Mathematics"
        },
        {
            question: "What is the value of sin²θ + cos²θ?",
            options: [
                "0",
                "1",
                "sin(2θ)",
                "cos(2θ)"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Mathematics"
        }
    ];
}

// GATE Questions - Comprehensive set
function getGATEQuestions() {
    return [
        // Computer Science Questions
        {
            question: "What is the time complexity of binary search?",
            options: [
                "O(n)",
                "O(log n)",
                "O(n log n)",
                "O(n²)"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Computer Science"
        },
        {
            question: "Which data structure follows LIFO principle?",
            options: [
                "Queue",
                "Stack",
                "Array",
                "Linked List"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Computer Science"
        },
        {
            question: "What is the output of the following C code: printf(\"%d\", sizeof(int));",
            options: [
                "2",
                "4",
                "8",
                "Depends on compiler"
            ],
            correctAnswer: 3,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Computer Science"
        },
        {
            question: "Which sorting algorithm has the best average-case time complexity?",
            options: [
                "Bubble Sort",
                "Selection Sort",
                "Quick Sort",
                "Insertion Sort"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Computer Science"
        },
        {
            question: "What is the maximum number of edges in a graph with n vertices?",
            options: [
                "n(n-1)/2",
                "n(n+1)/2",
                "n²",
                "2n"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Computer Science"
        },
        // Mathematics Questions
        {
            question: "What is the value of ∫₀¹ x² dx?",
            options: [
                "1/2",
                "1/3",
                "1/4",
                "1/6"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Mathematics"
        },
        {
            question: "What is the determinant of a 2×2 matrix [[a,b],[c,d]]?",
            options: [
                "ad + bc",
                "ad - bc",
                "ac - bd",
                "ab - cd"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Mathematics"
        },
        {
            question: "What is the limit of (1 + 1/n)^n as n approaches infinity?",
            options: [
                "1",
                "e",
                "π",
                "∞"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Mathematics"
        },
        // Engineering Questions
        {
            question: "What is the unit of electrical resistance?",
            options: [
                "Volt",
                "Ampere",
                "Ohm",
                "Watt"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Engineering"
        },
        {
            question: "Which of the following is not a programming paradigm?",
            options: [
                "Object-Oriented",
                "Functional",
                "Procedural",
                "Algorithmic"
            ],
            correctAnswer: 3,
            type: "MCQ",
            marks: "+2, -0.67",
            subject: "Engineering"
        }
    ];
}

// AMCAT Questions - Comprehensive set
function getAMCATQuestions() {
    return [
        // Quantitative Ability Questions
        {
            question: "If 2x + 3y = 12 and 3x + 2y = 13, then x + y = ?",
            options: [
                "5",
                "6",
                "7",
                "8"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Quantitative Ability"
        },
        {
            question: "Complete the series: 2, 6, 12, 20, 30, ?",
            options: [
                "40",
                "42",
                "44",
                "46"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Quantitative Ability"
        },
        {
            question: "If A is 20% more than B, then B is what percent less than A?",
            options: [
                "16.67%",
                "20%",
                "25%",
                "33.33%"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Quantitative Ability"
        },
        {
            question: "What is 25% of 200?",
            options: [
                "40",
                "50",
                "60",
                "80"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Quantitative Ability"
        },
        {
            question: "If a train travels 120 km in 2 hours, what is its speed?",
            options: [
                "60 km/h",
                "40 km/h",
                "80 km/h",
                "100 km/h"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Quantitative Ability"
        },
        // Logical Reasoning Questions
        {
            question: "What comes next in the pattern: A, C, E, G, ?",
            options: [
                "H",
                "I",
                "J",
                "K"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Logical Reasoning"
        },
        {
            question: "If all cats are animals and some animals are pets, then:",
            options: [
                "All cats are pets",
                "Some cats are pets",
                "No cats are pets",
                "Cannot be determined"
            ],
            correctAnswer: 3,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Logical Reasoning"
        },
        {
            question: "If Monday is the 1st, what day is the 15th?",
            options: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Logical Reasoning"
        },
        // English Questions
        {
            question: "What is the synonym of 'Ubiquitous'?",
            options: [
                "Rare",
                "Common",
                "Everywhere",
                "Nowhere"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "English"
        },
        {
            question: "What is the antonym of 'Benevolent'?",
            options: [
                "Kind",
                "Generous",
                "Malevolent",
                "Charitable"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "English"
        },
        {
            question: "Which sentence is grammatically correct?",
            options: [
                "He don't like coffee",
                "He doesn't like coffee",
                "He didn't likes coffee",
                "He doesn't likes coffee"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "English"
        },
        // Computer Programming Questions
        {
            question: "Which of the following is not a programming language?",
            options: [
                "Python",
                "Java",
                "HTML",
                "C++"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Computer Programming"
        },
        {
            question: "What is the output of: print(2 + 3 * 4)?",
            options: [
                "20",
                "14",
                "24",
                "12"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Computer Programming"
        },
        {
            question: "Which data type is used to store whole numbers?",
            options: [
                "String",
                "Float",
                "Integer",
                "Boolean"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+1, -0.25",
            subject: "Computer Programming"
        }
    ];
}

// NEET Questions - Comprehensive set
function getNEETQuestions() {
    return [
        // Biology Questions
        {
            question: "Which of the following is the powerhouse of the cell?",
            options: [
                "Nucleus",
                "Mitochondria",
                "Ribosome",
                "Endoplasmic Reticulum"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Biology"
        },
        {
            question: "What is the chemical formula of glucose?",
            options: [
                "C₆H₁₂O₆",
                "C₆H₁₀O₅",
                "C₁₂H₂₂O₁₁",
                "C₆H₆O₆"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Biology"
        },
        {
            question: "Which blood group is known as the universal donor?",
            options: [
                "A",
                "B",
                "AB",
                "O"
            ],
            correctAnswer: 3,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Biology"
        },
        {
            question: "What is the normal pH of human blood?",
            options: [
                "6.8",
                "7.0",
                "7.4",
                "8.0"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Biology"
        },
        {
            question: "Which hormone is produced by the pancreas?",
            options: [
                "Insulin",
                "Adrenaline",
                "Thyroxine",
                "Growth hormone"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Biology"
        },
        {
            question: "What is the process by which plants make their own food?",
            options: [
                "Respiration",
                "Photosynthesis",
                "Digestion",
                "Transpiration"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Biology"
        },
        {
            question: "What is the largest organ in the human body?",
            options: [
                "Liver",
                "Brain",
                "Skin",
                "Lungs"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Biology"
        },
        // Chemistry Questions
        {
            question: "What is the chemical formula of water?",
            options: [
                "H2O",
                "H2O2",
                "CO2",
                "O2"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "Which of the following is not a metal?",
            options: [
                "Iron",
                "Copper",
                "Carbon",
                "Aluminum"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "What is the pH of a neutral solution?",
            options: [
                "6",
                "7",
                "8",
                "14"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "Which of the following is a greenhouse gas?",
            options: [
                "Oxygen",
                "Nitrogen",
                "Carbon Dioxide",
                "Hydrogen"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        {
            question: "What is the atomic number of carbon?",
            options: [
                "6",
                "12",
                "14",
                "16"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Chemistry"
        },
        // Physics Questions
        {
            question: "What is the SI unit of force?",
            options: [
                "Joule",
                "Newton",
                "Watt",
                "Pascal"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        {
            question: "What is the speed of light in vacuum?",
            options: [
                "3 × 10⁸ m/s",
                "3 × 10⁶ m/s",
                "3 × 10¹⁰ m/s",
                "3 × 10⁹ m/s"
            ],
            correctAnswer: 0,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        {
            question: "Which of the following is a vector quantity?",
            options: [
                "Speed",
                "Distance",
                "Velocity",
                "Temperature"
            ],
            correctAnswer: 2,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        },
        {
            question: "What is the unit of electric current?",
            options: [
                "Volt",
                "Ampere",
                "Ohm",
                "Watt"
            ],
            correctAnswer: 1,
            type: "MCQ",
            marks: "+4, -1",
            subject: "Physics"
        }
    ];
}
