import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import { aiService } from './ai-service.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
  
app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

// AI Health Check
app.get('/api/ai/health', async (_req, res) => {
  try {
    const healthStatus = await aiService.healthCheck();
    res.json({ 
      ok: true, 
      providers: healthStatus,
      available: Object.keys(healthStatus).length > 0
    });
  } catch (error) {
    res.status(500).json({ 
      ok: false, 
      error: error.message,
      available: false
    });
  }
});

// Simple rule-based knowledge base (mirrors frontend but can be extended)
function createKnowledgeBase() {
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
    }
  ];

  const JEE = [
    { keywords: ['syllabus', 'jee', 'physics'], answer: 'JEE Physics: Kinematics, Laws of Motion, Work & Energy, Rotation, Gravitation, Thermodynamics, Waves, Electrostatics, Current Electricity, Magnetism, EM Induction, AC, Optics, Modern Physics.' },
    { keywords: ['jee', 'pattern'], answer: 'JEE Main: PCM, 90 questions, 300 marks. Advanced: two papers, multiple question types, partial marking.' },
  ];

  const UPSC = [
    { keywords: ['upsc', 'prelims', 'pattern'], answer: 'UPSC Prelims: GS Paper I (200) + CSAT (200, qualifying). Negative marking.' },
    { keywords: ['upsc', 'mains', 'syllabus'], answer: 'UPSC Mains: 9 papers (Essay, GS I–IV, 2 Optional, 2 Language—qualifying).' }
  ];

  const GATE = [
    { keywords: ['gate', 'pattern'], answer: 'GATE: 65 questions, 100 marks, 3 hours. Sections: GA, Engg Maths, Core. MCQ/MSQ/NAT.' }
  ];

  const AMCAT = [
    { keywords: ['amcat', 'pattern'], answer: 'AMCAT: English, Quant, Logical + domain modules. Adaptive test ~90–120 minutes.' }
  ];

  return { JEE: [...JEE, ...COMMON], UPSC: [...UPSC, ...COMMON], GATE: [...GATE, ...COMMON], AMCAT: [...AMCAT, ...COMMON] };
}

const kb = createKnowledgeBase();

function normalize(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function scoreMatch(q, keywords) {
  let hits = 0;
  let totalWeight = 0;
  for (const k of keywords) {
    const weight = k.length > 3 ? 2 : 1;
    totalWeight += weight;
    if (q.includes(k)) hits += weight;
  }
  return totalWeight ? hits / totalWeight : 0;
}

function retrieve(domain, q) {
  let best = null;
  let bestScore = 0;
  for (const item of domain) {
    const score = scoreMatch(q, item.keywords);
    if (score > bestScore) { best = item; bestScore = score; }
  }
  return bestScore >= 0.5 ? best : null;
}

app.post('/api/qa', (req, res) => {
  try {
    const { exam = 'JEE', question = '' } = req.body || {};
    const q = normalize(question);
    const domain = kb[exam] || [];
    const best = retrieve(domain, q);
    if (best) return res.json({ content: best.answer, source: 'kb', exam });
    // try cross
    let crossBest = null; let score = 0;
    for (const key of Object.keys(kb)) {
      const found = retrieve(kb[key], q);
      if (found) { crossBest = found; score = 1; break; }
    }
    if (crossBest) return res.json({ content: crossBest.answer, source: 'kb-cross', exam });
    return res.json({ content: `No exact match found for ${exam}. Ask about syllabus, pattern, eligibility, dates, books, strategies.`, source: 'fallback', exam });
  } catch (e) {
    console.error('KB endpoint error', e);
    res.status(500).json({ error: 'qa_failed' });
  }
});

// Enhanced AI Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { 
      messages, 
      temperature = 0.2, 
      model = 'auto',
      provider = 'auto',
      exam = 'JEE'
    } = req.body || {};
    
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array required' });
    }

    // Add exam-specific system prompt
    const systemPrompt = `You are an expert assistant for Indian competitive exams (JEE, UPSC, GATE, AMCAT). 
    Be accurate, concise, and include disclaimers to verify latest dates on official sites.
    Focus on ${exam} exam preparation, syllabus, patterns, strategies, and resources.`;
    
    const enhancedMessages = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    const result = await aiService.generateResponse(enhancedMessages, {
      model,
      temperature,
      provider,
      maxTokens: 1000
    });

    res.json({ 
      content: result.content,
      provider: result.provider,
      success: result.success
    });
  } catch (err) {
    console.error('AI chat error', err);
    res.status(500).json({ error: 'AI request failed', details: err.message });
  }
});

// AI Models List
app.get('/api/ai/models', (_req, res) => {
  res.json({
    openai: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'],
    anthropic: ['claude-3-haiku-20240307', 'claude-3-sonnet-20240229', 'claude-3-opus-20240229'],
    available: aiService.providers
  });
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});


