// Simple client-side chatbot focused on Indian competitive exams
// JEE, UPSC, GATE, AMCAT: syllabus, pattern, dates (static placeholders), tips, resources

(function () {
  const chatContainer = document.getElementById('chat-container');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('user-input');
  const examSelect = document.getElementById('exam');
  const sendBtn = document.getElementById('send-btn');
  const aiToggle = document.getElementById('ai-toggle');

  // Lightweight knowledge base
  const kb = createKnowledgeBase();

  // Greet on load
  addBot(
    'Namaste! I am your exam prep assistant. Select an exam and ask about syllabus, exam pattern, important dates, cutoffs, books, or study strategies.'
  );
  addTip(
    'Examples: "JEE syllabus physics", "UPSC prelims pattern", "GATE cutoff CSE", "AMCAT sections"'
  );
  
  // Debug: Check if knowledge base is loaded
  console.log('Knowledge base loaded:', Object.keys(kb));
  
  // Check AI status on load
  checkAIStatus();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = (input.value || '').trim();
    if (!text) return;
    addUser(text);
    input.value = '';
    disable(true);
    try {
      const exam = examSelect.value;
      let reply;
      
      // Check if AI toggle exists and is checked
      if (aiToggle && aiToggle.checked) {
        try {
          reply = await getAiReply(text, exam);
        } catch (aiError) {
          console.warn('AI failed, using backend KB:', aiError);
          reply = await getBackendKbReply(text, exam);
          if (!reply) reply = await getReply(text, exam);
        }
      } else {
        // Prefer backend KB if available, then local KB
        reply = await getBackendKbReply(text, exam);
        if (!reply) reply = await getReply(text, exam);
      }
      
      addBot(reply);
    } catch (err) {
      addBot('Sorry, something went wrong. Please try again.');
      console.error(err);
    } finally {
      disable(false);
    }
  });

  function disable(flag) {
    input.disabled = flag;
    sendBtn.disabled = flag;
  }

  function addUser(text) {
    appendMessage({ who: 'user', text });
  }

  async function getAiReply(query, exam) {
    try {
      const body = {
        messages: [
          { role: 'user', content: query }
        ],
        exam: exam,
        temperature: 0.2,
        model: 'auto',
        provider: 'auto'
      };
      
      const res = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(`AI API error: ${errorData.error || res.statusText}`);
      }
      
      const data = await res.json();
      const text = data.content || '';
      const provider = data.provider || 'unknown';
      
      if (text) {
        console.log(`AI response from ${provider}:`, text.substring(0, 100) + '...');
        return text;
      }
      
      throw new Error('Empty AI response');
    } catch (e) {
      console.warn('AI failed, using fallback:', e.message);
      const fallbackText = await getBackendKbReply(query, exam);
      if (!fallbackText) {
        return await getReply(query, exam);
      }
      return fallbackText;
    }
  }

  async function getBackendKbReply(query, exam) {
    try {
      const res = await fetch('http://localhost:3001/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam, question: query })
      });
      if (!res.ok) return '';
      const data = await res.json();
      return data && data.content ? data.content : '';
    } catch (e) {
      console.warn('Backend KB not reachable');
      return '';
    }
  }
  
  async function checkAIStatus() {
    try {
      const res = await fetch('http://localhost:3001/api/ai/health');
      if (!res.ok) throw new Error('AI health check failed');
      
      const data = await res.json();
      const statusEl = document.getElementById('ai-status');
      
      if (data.available && data.providers) {
        const providers = Object.keys(data.providers).filter(p => 
          data.providers[p].status === 'healthy'
        );
        
        if (providers.length > 0) {
          statusEl.textContent = `✓ ${providers.join(', ')}`;
          statusEl.style.color = '#22c55e';
        } else {
          statusEl.textContent = '⚠ No AI providers';
          statusEl.style.color = '#f59e0b';
        }
      } else {
        statusEl.textContent = '⚠ AI unavailable';
        statusEl.style.color = '#ef4444';
      }
    } catch (e) {
      const statusEl = document.getElementById('ai-status');
      statusEl.textContent = '⚠ Backend offline';
      statusEl.style.color = '#ef4444';
      console.warn('AI status check failed:', e);
    }
  }

  function addBot(text) {
    appendMessage({ who: 'bot', text });
  }

  function addTip(text) {
    appendMessage({ who: 'bot', text: text, isTip: true });
  }

  function appendMessage(opts) {
    const { who, text, isTip } = opts;
    const row = document.createElement('div');
    row.className = 'message';

    const avatar = document.createElement('div');
    avatar.className = 'avatar ' + (who === 'bot' ? 'bot' : 'user');
    avatar.textContent = who === 'bot' ? 'AI' : 'You';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    const p = document.createElement('p');
    p.textContent = text;
    bubble.appendChild(p);
    if (isTip) {
      const tip = document.createElement('div');
      tip.className = 'tip';
      tip.textContent = 'Tip';
      bubble.appendChild(tip);
    }

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatContainer.appendChild(row);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  async function getReply(query, exam) {
    console.log('Getting reply for:', query, 'exam:', exam);
    const normalized = normalize(query);
    const domain = kb[exam];
    console.log('Domain exists:', !!domain, 'Domain length:', domain?.length);
    
    const best = retrieve(domain, normalized);
    console.log('Best match found:', !!best);
    if (best) return best.answer;

    // cross-exam fallback
    const cross = retrieveAcross(kb, normalized);
    console.log('Cross-exam match found:', !!cross);
    if (cross) return cross.answer;

    console.log('Using fallback for:', query);
    return fallback(exam, query);
  }

  function normalize(text) {
    return text.toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function retrieve(domain, q) {
    let best = null;
    let bestScore = 0;
    for (const item of domain) {
      const score = scoreMatch(q, item.keywords);
      if (score > bestScore) {
        best = item;
        bestScore = score;
      }
    }
    return bestScore >= 0.5 ? best : null;
  }

  function retrieveAcross(all, q) {
    let best = null;
    let bestScore = 0;
    for (const exam of Object.keys(all)) {
      for (const item of all[exam]) {
        const score = scoreMatch(q, item.keywords);
        if (score > bestScore) {
          best = item;
          bestScore = score;
        }
      }
    }
    return bestScore >= 0.65 ? best : null;
  }

  function scoreMatch(q, keywords) {
    let hits = 0;
    let totalWeight = 0;
    
    for (const k of keywords) {
      const weight = k.length > 3 ? 2 : 1; // Longer keywords get more weight
      totalWeight += weight;
      
      if (q.includes(k)) {
        hits += weight;
      } else {
        // Check for partial matches and synonyms
        const partialMatch = checkPartialMatch(q, k);
        if (partialMatch) {
          hits += weight * 0.5; // Partial match gets half weight
        }
      }
    }
    
    return totalWeight ? hits / totalWeight : 0;
  }
  
  function checkPartialMatch(query, keyword) {
    // Check for common variations and synonyms
    const variations = {
      'jee': ['joint entrance', 'iit', 'engineering'],
      'upsc': ['civil services', 'ias', 'government'],
      'gate': ['graduate aptitude', 'mtech', 'engineering'],
      'amcat': ['aptitude', 'placement', 'job'],
      'syllabus': ['curriculum', 'topics', 'subjects'],
      'pattern': ['format', 'structure', 'type'],
      'books': ['study material', 'resources', 'textbooks'],
      'preparation': ['study', 'coaching', 'strategy'],
      'cutoff': ['marks', 'score', 'rank'],
      'dates': ['schedule', 'calendar', 'timeline'],
      'eligibility': ['qualification', 'criteria', 'requirement']
    };
    
    if (variations[keyword]) {
      for (const variation of variations[keyword]) {
        if (query.includes(variation)) return true;
      }
    }
    
    // Check for partial word matches
    if (keyword.length > 4) {
      const partial = keyword.substring(0, 4);
      return query.includes(partial);
    }
    
    return false;
  }

  function fallback(exam, q) {
    return `I understand you're asking about "${q}" for ${exam}. Here's what I can help you with:

📚 **Syllabus**: Ask about specific subjects (Physics, Chemistry, Math for JEE; GS papers for UPSC)
📋 **Exam Pattern**: Question types, marking scheme, duration
📅 **Important Dates**: Registration, exam dates, results
📖 **Books & Resources**: Recommended study materials
🎯 **Preparation Strategy**: Study plans, time management
🏛️ **Colleges & Cutoffs**: Top institutes, admission criteria
💡 **Tips & Tricks**: Exam-specific advice

Try asking: "${exam} physics syllabus" or "${exam} preparation tips"`;
  }

  function createKnowledgeBase() {
    const JEE = [
      {
        keywords: ['syllabus', 'jee', 'physics'],
        answer:
          'JEE Physics (Mains/Advanced) core: Kinematics, Laws of Motion, Work & Energy, Rotation, Gravitation, Thermodynamics, Kinetic Theory, Waves, Electrostatics, Current Electricity, Magnetism, EM Induction, AC, Optics, Modern Physics. Focus on NCERT, HC Verma, and PYQs.'
      },
      {
        keywords: ['jee', 'chemistry', 'syllabus'],
        answer:
          'JEE Chemistry: Physical (Mole Concept, Thermodynamics, Equilibrium, Electrochem, Kinetics), Inorganic (Periodic Table, Bonding, s-p-d-block, Coordination), Organic (GOC, Hydrocarbons, Halides, Alcohols, Carbonyls, Amines). NCERT is vital.'
      },
      {
        keywords: ['jee', 'math', 'syllabus'],
        answer:
          'JEE Math: Sets, Functions, Complex No., Matrices, Determinants, Sequences, Limits, Continuity, Differentiation, Applications of Derivatives, Integration, Differential Eq., Vectors, 3D, Probability, Statistics, Binomial.'
      },
      {
        keywords: ['jee', 'pattern', 'exam', 'mains'],
        answer:
          'JEE Main pattern: 3 sections (PCM), 90 questions (MCQ+Integer), 300 marks, negative marking. Advanced: two papers, multiple question types, partial marking. Verify latest brochure for exact details.'
      },
      {
        keywords: ['jee', 'books', 'recommend'],
        answer:
          'Books: Physics—HC Verma, DC Pandey; Chemistry—NCERT, OP Tandon (Physical), JD Lee (Inorganic), MS Chouhan (Organic); Math—RD Sharma (Objective), Cengage series. Practice PYQs.'
      },
      {
        keywords: ['jee', 'strategy', 'time', 'management'],
        answer:
          'Strategy: Master NCERT + PYQs first. Make formula sheets, attempt timed mock tests weekly, analyze mistakes, maintain revision cycles (1-7-21 rule). Balance accuracy with speed.'
      },
      {
        keywords: ['jee', 'eligibility', 'age', 'qualification'],
        answer:
          'JEE Eligibility: Class 12 passed/appearing, age limit 25 years (30 for SC/ST), max 3 attempts. For Advanced: Top 2.5 lakh in JEE Main. Check latest NTA notification for exact criteria.'
      },
      {
        keywords: ['jee', 'dates', 'schedule', 'calendar'],
        answer:
          'JEE Main: Usually January & April sessions. JEE Advanced: After Main results. Check NTA website (jeemain.nta.nic.in) for exact dates. Registration typically starts 6 months before exam.'
      },
      {
        keywords: ['jee', 'cutoff', 'marks', 'rank'],
        answer:
          'JEE Main cutoff varies by category: General ~90-100, OBC ~80-90, SC/ST ~50-60. JEE Advanced cutoff ~180-200 for top IITs. Cutoffs depend on difficulty and number of candidates.'
      },
      {
        keywords: ['jee', 'colleges', 'iit', 'nit'],
        answer:
          'Top colleges: IITs (23), NITs (31), IIITs, GFTIs. IITs through JEE Advanced, NITs through JEE Main. Consider branch, location, placement records, faculty quality while choosing.'
      },
      {
        keywords: ['jee', 'preparation', 'coaching', 'online'],
        answer:
          'Preparation: Self-study with NCERT + standard books, or coaching (Allen, Aakash, Resonance). Online: Unacademy, Vedantu, BYJU\'S. Focus on concept clarity, regular practice, mock tests.'
      },
      {
        keywords: ['jee', 'advanced', 'pattern', 'difference'],
        answer:
          'JEE Advanced: 2 papers, 3 hours each. Paper 1: Physics, Chemistry, Math. Paper 2: Physics, Chemistry, Math. Questions: MCQ, MSQ, Integer type, Paragraph type. Partial marking for MSQ. Higher difficulty than Main.'
      },
      {
        keywords: ['jee', 'main', 'advanced', 'difference'],
        answer:
          'JEE Main: Qualifying exam for NITs/IIITs. JEE Advanced: For IITs, only top 2.5 lakh from Main can appear. Advanced has higher difficulty, different question types, and separate ranking.'
      },
      {
        keywords: ['jee', 'registration', 'fee', 'form'],
        answer:
          'JEE Registration: Online at jeemain.nta.nic.in. Fee: General Male ~₹1000, Female/SC/ST ~₹500. Documents: Class 10/12 certificates, photo, signature. Multiple sessions available.'
      },
      {
        keywords: ['jee', 'result', 'score', 'percentile'],
        answer:
          'JEE Result: NTA score (normalized), percentile, All India Rank. Percentile = (100 × No. of candidates with score ≤ your score) / Total candidates. Higher percentile = better rank.'
      },
      {
        keywords: ['jee', 'counselling', 'josaa', 'seat'],
        answer:
          'JEE Counselling: JOSAA for IITs/NITs/IIITs, CSAB for remaining seats. Process: Registration, choice filling, seat allocation, reporting. Multiple rounds based on rank and preferences.'
      },
      {
        keywords: ['jee', 'branches', 'engineering', 'courses'],
        answer:
          'Popular JEE Branches: Computer Science, Electronics, Mechanical, Civil, Chemical, Aerospace, Biotechnology. Choose based on interest, career prospects, and college reputation.'
      },
      {
        keywords: ['jee', 'mock', 'test', 'practice'],
        answer:
          'JEE Mock Tests: Take weekly full-length tests, analyze performance, identify weak areas. Sources: NTA official, coaching institutes, online platforms. Time management is crucial.'
      },
      {
        keywords: ['jee', 'formula', 'sheet', 'revision'],
        answer:
          'JEE Formula Sheets: Create subject-wise sheets, revise daily, focus on derivations. Physics: Mechanics, Thermodynamics, Optics. Chemistry: Organic reactions, Inorganic facts. Math: Calculus, Algebra.'
      },
      {
        keywords: ['jee', 'difficulty', 'level', 'tough'],
        answer:
          'JEE Difficulty: Main is moderate, Advanced is very tough. Physics: Conceptual + numerical. Chemistry: Factual + application. Math: Problem-solving + speed. Practice PYQs for difficulty assessment.'
      }
    ];

    const UPSC = [
      {
        keywords: ['upsc', 'prelims', 'pattern'],
        answer:
          'UPSC Prelims: GS Paper I (200 marks) + CSAT (200 marks, qualifying). Negative marking. Subjects: History, Polity, Economy, Geography, Environment, Science, Current Affairs.'
      },
      {
        keywords: ['upsc', 'mains', 'syllabus'],
        answer:
          'UPSC Mains: 9 papers (Essay, GS I–IV, 2 Optional, 2 Language—qualifying). GS covers Heritage, Governance, Economy, Security, Ethics, etc. Choose an optional with interest and material availability.'
      },
      {
        keywords: ['upsc', 'books', 'standard'],
        answer:
          'Standard books: Laxmikanth (Polity), Spectrum (Modern History), GC Leong (Geography), Shankar IAS (Environment), Economic Survey + Budget, NCERTs (6–12). Follow one newspaper consistently.'
      },
      {
        keywords: ['upsc', 'strategy', 'current', 'affairs'],
        answer:
          'Strategy: Daily newspaper notes, monthly CA compilations, revise NCERTs + standard books, weekly prelims MCQs + mains answer writing. Analyze previous year papers for trend awareness.'
      },
      {
        keywords: ['upsc', 'eligibility', 'age', 'qualification'],
        answer:
          'UPSC Eligibility: Bachelor\'s degree, age 21-32 (35 for OBC, 37 for SC/ST), Indian citizen. General: 6 attempts, OBC: 9, SC/ST: unlimited. Check latest notification for exact criteria.'
      },
      {
        keywords: ['upsc', 'dates', 'schedule', 'calendar'],
        answer:
          'UPSC CSE: Prelims (May/June), Mains (Sept/Oct), Interview (Feb/Mar). Notification in Feb. Check upsc.gov.in for exact dates. Registration starts with notification.'
      },
      {
        keywords: ['upsc', 'optional', 'subject', 'choice'],
        answer:
          'Popular optionals: History, Geography, Public Administration, Sociology, Political Science, Literature. Choose based on interest, background, material availability, and scoring potential.'
      },
      {
        keywords: ['upsc', 'interview', 'personality', 'test'],
        answer:
          'UPSC Interview: 275 marks, tests personality, communication, current affairs knowledge, optional subject. Be honest, confident, well-read. Practice mock interviews, stay updated with current events.'
      },
      {
        keywords: ['upsc', 'preparation', 'coaching', 'online'],
        answer:
          'Preparation: Self-study with standard books + newspapers, or coaching (Vajiram, Vision, Drishti). Online: Unacademy, BYJU\'S, Testbook. Focus on answer writing practice and current affairs.'
      },
      {
        keywords: ['upsc', 'services', 'career', 'posting'],
        answer:
          'UPSC Services: IAS, IPS, IFS, IRS, etc. Based on rank and preference. IAS: District administration, policy making. IPS: Law enforcement. IFS: Diplomacy. Consider lifestyle, interests, family preferences.'
      },
      {
        keywords: ['upsc', 'gs', 'general', 'studies'],
        answer:
          'UPSC GS Papers: GS-I (History, Geography), GS-II (Polity, Governance), GS-III (Economy, Environment, Security), GS-IV (Ethics). Each 250 marks, 3 hours. Focus on interlinking topics.'
      },
      {
        keywords: ['upsc', 'essay', 'paper', 'writing'],
        answer:
          'UPSC Essay: 2 essays, 1000-1200 words each, 250 marks. Topics: Philosophy, Social issues, Governance, Technology. Practice structure, examples, balanced arguments, good handwriting.'
      },
      {
        keywords: ['upsc', 'newspaper', 'current', 'affairs'],
        answer:
          'UPSC Current Affairs: The Hindu/Indian Express daily, monthly compilations (Vision, Insights), government reports, PIB releases. Focus on national/international issues, government schemes.'
      },
      {
        keywords: ['upsc', 'answer', 'writing', 'practice'],
        answer:
          'UPSC Answer Writing: Structure (Introduction, Body, Conclusion), examples, diagrams, time management. Practice daily, join test series, get feedback. Quality over quantity.'
      },
      {
        keywords: ['upsc', 'test', 'series', 'mock'],
        answer:
          'UPSC Test Series: Join reputed institutes (Vision, Insights, Vajiram). Take weekly tests, analyze performance, improve weak areas. Simulate exam conditions.'
      },
      {
        keywords: ['upsc', 'cutoff', 'marks', 'rank'],
        answer:
          'UPSC Cutoff: Prelims ~100-110 (varies yearly), Mains ~750-800, Final ~950-1000. Depends on difficulty, number of candidates. Focus on consistent performance across all papers.'
      },
      {
        keywords: ['upsc', 'coaching', 'institute', 'delhi'],
        answer:
          'Top UPSC Coaching: Delhi (Vajiram, Vision, Drishti, ALS), Online (Unacademy, BYJU\'S, Testbook). Choose based on faculty, material, test series, location preference.'
      },
      {
        keywords: ['upsc', 'preparation', 'time', 'duration'],
        answer:
          'UPSC Preparation: 1-2 years for serious candidates. Daily 8-10 hours study. Focus on NCERTs first, then standard books, current affairs, answer writing practice.'
      },
      {
        keywords: ['upsc', 'syllabus', 'detailed', 'complete'],
        answer:
          'UPSC Detailed Syllabus: Available on upsc.gov.in. Prelims: 7 subjects. Mains: 9 papers including optional. Study syllabus thoroughly, make notes, revise regularly.'
      },
      {
        keywords: ['upsc', 'prelims', 'strategy', 'tips'],
        answer:
          'UPSC Prelims Strategy: Focus on facts, current affairs, basic concepts. Practice MCQs daily, revise NCERTs, take mock tests. Time management crucial (2 minutes per question).'
      }
    ];

    const GATE = [
      {
        keywords: ['gate', 'pattern', 'exam'],
        answer:
          'GATE: 65 questions, 100 marks, 3 hours. Sections: General Aptitude (15), Engineering Mathematics (varies), Core subject. MCQ, MSQ, NAT types. Negative marking for MCQ only.'
      },
      {
        keywords: ['gate', 'cse', 'syllabus'],
        answer:
          'GATE CSE syllabus: Discrete Math, DS & Algorithms, Theory of Computation, Compiler, Operating Systems, Computer Networks, DBMS, Digital Logic, Computer Organization, Probability. Practice with previous year questions.'
      },
      {
        keywords: ['gate', 'cutoff'],
        answer:
          'GATE cutoff varies yearly by branch and category. For CSE, qualifying cutoff historically ~25–30 marks (GEN). Target higher for top IITs/NITs/PSUs. Check latest official notification.'
      },
      {
        keywords: ['gate', 'books', 'resources'],
        answer:
          'Resources: Standard textbooks per subject (e.g., Galvin OS, Tanenbaum Networks, Ullman DBMS), Made Easy/ACE materials, PYQs (10–15 years), topic-wise tests, full-length mocks.'
      },
      {
        keywords: ['gate', 'branches', 'subjects', 'papers'],
        answer:
          'GATE Branches: CSE, ECE, EE, ME, CE, CH, BT, PH, MA, CY, GG, XE, XH. Each has specific syllabus. Choose based on your engineering background and interest.'
      },
      {
        keywords: ['gate', 'eligibility', 'qualification'],
        answer:
          'GATE Eligibility: Bachelor\'s degree in Engineering/Technology or Master\'s in Science. No age limit. Appearing students in final year can also apply.'
      },
      {
        keywords: ['gate', 'dates', 'schedule', 'registration'],
        answer:
          'GATE: Registration usually Aug-Sep, Exam Feb, Results Mar. Check gate.iit.ac.in for exact dates. Online registration and application process.'
      },
      {
        keywords: ['gate', 'preparation', 'strategy', 'tips'],
        answer:
          'GATE Preparation: 6-12 months study, daily 4-6 hours. Focus on fundamentals, practice PYQs, take mock tests, revise weak topics. Time management crucial.'
      },
      {
        keywords: ['gate', 'coaching', 'online', 'institute'],
        answer:
          'GATE Coaching: Made Easy, ACE, Unacademy, BYJU\'S, Testbook. Choose based on faculty, material quality, test series, location preference.'
      },
      {
        keywords: ['gate', 'score', 'percentile', 'rank'],
        answer:
          'GATE Score: Normalized score out of 1000, valid for 3 years. Percentile shows your rank among all candidates. Higher score = better opportunities.'
      },
      {
        keywords: ['gate', 'admission', 'iit', 'nit', 'psu'],
        answer:
          'GATE Admission: IITs/NITs for MTech, PSUs for jobs, PhD programs. Cutoffs vary by institute and branch. Check individual institute websites.'
      },
      {
        keywords: ['gate', 'syllabus', 'detailed', 'complete'],
        answer:
          'GATE Syllabus: Available on gate.iit.ac.in. Subject-wise detailed syllabus for each branch. Study thoroughly, make notes, practice topic-wise questions.'
      }
    ];

    const AMCAT = [
      {
        keywords: ['amcat', 'sections', 'pattern'],
        answer:
          'AMCAT pattern: English, Quantitative Ability, Logical Reasoning, plus domain-specific modules (e.g., Computer Science). Adaptive test, ~90–120 minutes total. Focus on accuracy and time management.'
      },
      {
        keywords: ['amcat', 'syllabus', 'cs'],
        answer:
          'AMCAT CS: Programming basics, OOP, Data Structures, DBMS, OS, Networking basics. Practice coding fundamentals and common MCQ concepts.'
      },
      {
        keywords: ['amcat', 'tips', 'resume', 'interview'],
        answer:
          'Tips: Strengthen quant + reasoning, practice reading comprehension, revise CS fundamentals. Keep resume concise; prepare for HR and simple technical interviews based on your projects.'
      },
      {
        keywords: ['amcat', 'english', 'verbal', 'communication'],
        answer:
          'AMCAT English: Grammar, Vocabulary, Reading Comprehension, Sentence Correction. Practice daily, read newspapers, improve vocabulary, focus on speed and accuracy.'
      },
      {
        keywords: ['amcat', 'quantitative', 'math', 'aptitude'],
        answer:
          'AMCAT Quantitative: Arithmetic, Algebra, Geometry, Trigonometry, Statistics, Probability. Practice basic concepts, shortcuts, time management. Focus on accuracy over speed.'
      },
      {
        keywords: ['amcat', 'logical', 'reasoning', 'analytical'],
        answer:
          'AMCAT Logical Reasoning: Puzzles, Series, Coding-Decoding, Blood Relations, Direction Sense, Seating Arrangement. Practice daily, improve analytical thinking.'
      },
      {
        keywords: ['amcat', 'preparation', 'strategy', 'study'],
        answer:
          'AMCAT Preparation: 2-3 months study, daily 2-3 hours. Focus on weak areas, practice mock tests, improve speed and accuracy. Revise basic concepts thoroughly.'
      },
      {
        keywords: ['amcat', 'score', 'percentile', 'result'],
        answer:
          'AMCAT Score: Out of 100, valid for 1 year. Percentile shows your rank. Higher score = better job opportunities. Companies have different cutoff requirements.'
      },
      {
        keywords: ['amcat', 'companies', 'jobs', 'placement'],
        answer:
          'AMCAT Companies: TCS, Infosys, Wipro, Cognizant, Accenture, Capgemini, etc. Different companies have different score requirements. Check company-specific cutoffs.'
      },
      {
        keywords: ['amcat', 'registration', 'fee', 'dates'],
        answer:
          'AMCAT Registration: Online at myamcat.com. Fee varies by location. Multiple test centers available. Check website for exact dates and registration process.'
      },
      {
        keywords: ['amcat', 'mock', 'test', 'practice'],
        answer:
          'AMCAT Mock Tests: Take regular practice tests, analyze performance, improve weak areas. Focus on time management and accuracy. Use official AMCAT practice material.'
      },
      {
        keywords: ['amcat', 'interview', 'hr', 'technical'],
        answer:
          'AMCAT Interview: HR questions (tell me about yourself, strengths, weaknesses), Technical questions based on your domain, Group Discussion. Be confident, honest, well-prepared.'
      }
    ];

    // General intents applicable to all
    const COMMON = [
      {
        keywords: ['important dates', 'exam dates', 'notification', 'calendar'],
        answer:
          'Important dates change every year. Please check the latest official notification and exam calendar on the respective official websites (NTA JEE, UPSC, IIT GATE, AMCAT) for accurate dates.'
      },
      {
        keywords: ['eligibility', 'age limit', 'qualification'],
        answer:
          'Eligibility varies by exam and category. Refer to the latest official brochure for age limits, educational requirements, attempt limits, and reservation rules.'
      },
      {
        keywords: ['mock test', 'pyq', 'previous year'],
        answer:
          'Practice using previous year question papers and timed mock tests. Analyze mistakes after each test and revise weak areas systematically.'
      }
    ];

    return {
      JEE: [...JEE, ...COMMON],
      UPSC: [...UPSC, ...COMMON],
      GATE: [...GATE, ...COMMON],
      AMCAT: [...AMCAT, ...COMMON]
    };
  }
})();


