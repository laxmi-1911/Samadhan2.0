# Chatbot Backend API

A comprehensive AI-powered backend for Indian competitive exam chatbot with multiple AI providers and fallback systems.

## Features

- 🤖 **Multiple AI Providers**: OpenAI GPT, Anthropic Claude
- 🔄 **Automatic Fallbacks**: AI → Backend KB → Local KB
- 📚 **Rule-based Knowledge Base**: JEE, UPSC, GATE, AMCAT
- 🏥 **Health Monitoring**: Provider status checks
- 🎯 **Exam-specific Responses**: Tailored for Indian competitive exams

## Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Create `.env` file:
```bash
# At least one AI provider required
OPENAI_API_KEY=your_openai_key_here
ANTHROPIC_API_KEY=your_anthropic_key_here

# Optional: Custom OpenAI base URL
OPENAI_BASE_URL=https://api.openai.com/v1

# Server Configuration
PORT=3001
NODE_ENV=development
```

### 3. Start Server
```bash
npm start
```

## API Endpoints

### Health & Status
- `GET /health` - Basic server health
- `GET /api/ai/health` - AI providers status
- `GET /api/ai/models` - Available AI models

### Chat & QA
- `POST /api/chat` - AI-powered responses
- `POST /api/qa` - Rule-based knowledge base

### Example Usage

#### AI Chat Request
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "JEE physics syllabus"}],
    "exam": "JEE",
    "provider": "openai",
    "model": "gpt-3.5-turbo"
  }'
```

#### Rule-based QA Request
```bash
curl -X POST http://localhost:3001/api/qa \
  -H "Content-Type: application/json" \
  -d '{
    "exam": "JEE",
    "question": "physics syllabus"
  }'
```

## AI Providers

### OpenAI
- Models: gpt-3.5-turbo, gpt-4, gpt-4-turbo
- Configuration: `OPENAI_API_KEY`
- Base URL: `OPENAI_BASE_URL` (optional)

### Anthropic
- Models: claude-3-haiku, claude-3-sonnet, claude-3-opus
- Configuration: `ANTHROPIC_API_KEY`

## Response Format

```json
{
  "content": "Response text",
  "provider": "openai|anthropic|fallback",
  "success": true
}
```

## Fallback Chain

1. **AI Providers** (if configured and available)
2. **Backend Knowledge Base** (rule-based matching)
3. **Local Knowledge Base** (frontend fallback)

## Development

### Testing AI Providers
```bash
# Check AI health
curl http://localhost:3001/api/ai/health

# Test with specific provider
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}],"provider":"openai"}'
```

### Adding New AI Providers
1. Add provider to `ai-service.js`
2. Update `initializeProviders()` method
3. Add provider configuration in `.env`
4. Update health check logic

## Troubleshooting

### Common Issues
1. **No AI responses**: Check API keys in `.env`
2. **Provider errors**: Check `GET /api/ai/health`
3. **CORS issues**: Ensure frontend calls correct backend URL

### Debug Mode
Set `NODE_ENV=development` for detailed logging.

## Security Notes

- Never commit `.env` files
- Use environment variables in production
- Implement rate limiting for production use
- Validate and sanitize all inputs
