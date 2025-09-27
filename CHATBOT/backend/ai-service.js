import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import axios from 'axios';

// AI Service with multiple providers and fallbacks
export class AIService {
  constructor() {
    this.openai = null;
    this.anthropic = null;
    this.providers = [];
    
    this.initializeProviders();
  }
  
  initializeProviders() {
    // OpenAI Configuration
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
      });
      this.providers.push('openai');
    }
    
    // Anthropic Configuration
    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY
      });
      this.providers.push('anthropic');
    }
    
    console.log('AI Providers initialized:', this.providers);
  }
  
  async generateResponse(messages, options = {}) {
    const {
      model = 'auto',
      temperature = 0.2,
      maxTokens = 1000,
      provider = 'auto'
    } = options;
    
    // Try providers in order of preference
    const providersToTry = provider === 'auto' 
      ? this.providers 
      : [provider].filter(p => this.providers.includes(p));
    
    for (const providerName of providersToTry) {
      try {
        const response = await this.callProvider(providerName, messages, {
          model: model === 'auto' ? this.getDefaultModel(providerName) : model,
          temperature,
          maxTokens
        });
        
        if (response) {
          return {
            content: response,
            provider: providerName,
            success: true
          };
        }
      } catch (error) {
        console.warn(`${providerName} failed:`, error.message);
        continue;
      }
    }
    
    // Fallback to rule-based response
    return {
      content: this.getFallbackResponse(messages),
      provider: 'fallback',
      success: false
    };
  }
  
  async callProvider(provider, messages, options) {
    switch (provider) {
      case 'openai':
        return await this.callOpenAI(messages, options);
      case 'anthropic':
        return await this.callAnthropic(messages, options);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }
  
  async callOpenAI(messages, options) {
    if (!this.openai) throw new Error('OpenAI not configured');
    
    const response = await this.openai.chat.completions.create({
      model: options.model || 'gpt-3.5-turbo',
      messages: messages,
      temperature: options.temperature,
      max_tokens: options.maxTokens
    });
    
    return response.choices[0]?.message?.content || '';
  }
  
  async callAnthropic(messages, options) {
    if (!this.anthropic) throw new Error('Anthropic not configured');
    
    // Convert OpenAI format to Anthropic format
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');
    
    const response = await this.anthropic.messages.create({
      model: options.model || 'claude-3-haiku-20240307',
      max_tokens: options.maxTokens,
      system: systemMessage?.content || 'You are a helpful assistant for Indian competitive exams.',
      messages: userMessages.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }))
    });
    
    return response.content[0]?.text || '';
  }
  
  getDefaultModel(provider) {
    const models = {
      openai: 'gpt-3.5-turbo',
      anthropic: 'claude-3-haiku-20240307'
    };
    return models[provider] || 'gpt-3.5-turbo';
  }
  
  getFallbackResponse(messages) {
    const lastMessage = messages[messages.length - 1]?.content || '';
    const exam = this.extractExamFromMessage(lastMessage);
    
    return `I understand you're asking about "${lastMessage}" for ${exam}. Here's what I can help you with:

📚 **Syllabus**: Ask about specific subjects (Physics, Chemistry, Math for JEE; GS papers for UPSC)
📋 **Exam Pattern**: Question types, marking scheme, duration
📅 **Important Dates**: Registration, exam dates, results
📖 **Books & Resources**: Recommended study materials
🎯 **Preparation Strategy**: Study plans, time management
🏛️ **Colleges & Cutoffs**: Top institutes, admission criteria
💡 **Tips & Tricks**: Exam-specific advice

Try asking: "${exam} physics syllabus" or "${exam} preparation tips"`;
  }
  
  extractExamFromMessage(message) {
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('jee')) return 'JEE';
    if (lowerMessage.includes('upsc')) return 'UPSC';
    if (lowerMessage.includes('gate')) return 'GATE';
    if (lowerMessage.includes('amcat')) return 'AMCAT';
    return 'your selected exam';
  }
  
  // Health check for all providers
  async healthCheck() {
    const results = {};
    
    for (const provider of this.providers) {
      try {
        const testMessages = [
          { role: 'system', content: 'You are a helpful assistant.' },
          { role: 'user', content: 'Hello' }
        ];
        
        const response = await this.callProvider(provider, testMessages, {
          model: this.getDefaultModel(provider),
          temperature: 0.1,
          maxTokens: 10
        });
        
        results[provider] = {
          status: 'healthy',
          response: response ? 'OK' : 'No response'
        };
      } catch (error) {
        results[provider] = {
          status: 'unhealthy',
          error: error.message
        };
      }
    }
    
    return results;
  }
}

// Export singleton instance
export const aiService = new AIService();
