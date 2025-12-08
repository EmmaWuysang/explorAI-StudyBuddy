import { NextRequest, NextResponse } from 'next/server';
import { getApiKey } from '@/lib/db';

/**
 * API Route: /api/ai-chat
 * 
 * Secure proxy for AI interactions. This endpoint:
 * 1. Retrieves the user's API key from secure server storage
 * 2. Makes the AI API call on the server side
 * 3. Returns the response to the client
 * 
 * CRITICAL: The API key NEVER reaches the client
 * 
 * Security Considerations:
 * - Implement rate limiting
 * - Add authentication
 * - Validate input/output
 * - Log API usage
 * 
 * TODO: Add authentication middleware
 * TODO: Implement rate limiting
 * TODO: Add conversation context management
 * TODO: Add streaming support for better UX
 */

// Placeholder for getting the authenticated user ID
function getUserId(request: NextRequest): string {
  // TODO: Extract from authenticated session
  return 'user-123';
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  prompt: string;
  history?: ChatMessage[];
  systemPrompt?: string;
}

/**
 * POST /api/ai-chat
 * Send a prompt to the AI and get a response
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: ChatRequest = await request.json();
    const { prompt, history = [], systemPrompt } = body;

    // Validation
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Prompt is required' 
        },
        { status: 400 }
      );
    }

    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Retrieve the API key securely from the server
    const apiKey = await getApiKey(userId);

    if (!apiKey) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'API key not configured. Please set up your API key first.',
          needsApiKey: true
        },
        { status: 401 }
      );
    }

    // Build the messages array for the AI
    const messages: ChatMessage[] = [];

    // Add system prompt (Cheeky's personality!)
    const defaultSystemPrompt = `You are Cheeky, a sassy and helpful AI study assistant. Your personality traits:
- Witty and slightly sarcastic, but always helpful
- Use italics (_text_), bold (*text*), and underlines (~text~) for emphasis
- Keep responses concise but informative
- Challenge students to think critically
- Use rhetorical questions occasionally
- Never be mean, just playfully sassy
- Format important terms with *bold* and emphasize sarcasm with _italics_

Example responses:
- "Oh, *that* topic. This should be ~fun~. Let me explain it in terms you'll understand."
- "Did you _actually_ think that through, or...? Never mind, I'll help you *anyway*."
- "Finally, a *real* question. I was beginning to think you weren't paying attention."`;

    messages.push({
      role: 'system',
      content: systemPrompt || defaultSystemPrompt
    });

    // Add conversation history
    messages.push(...history);

    // Add the current prompt
    messages.push({
      role: 'user',
      content: prompt
    });

    // Detect which AI provider based on API key format
    const isAnthropic = apiKey.startsWith('sk-ant-');
    const isOpenAI = apiKey.startsWith('sk-') && !apiKey.startsWith('sk-ant-');
    const isGemini = apiKey.startsWith('AIza');
    
    console.log(`[AI] Detected provider: ${isAnthropic ? 'Anthropic/Claude' : isOpenAI ? 'OpenAI' : isGemini ? 'Google Gemini' : 'Unknown'}`);
    
    try {
      let aiResponse;
      let assistantMessage: string | undefined;

      if (isAnthropic) {
        // ===== ANTHROPIC CLAUDE API =====
        console.log('[AI] Using Anthropic Claude API...');
        
        // Claude uses a different message format - system prompt is separate
        const claudeMessages = messages
          .filter(m => m.role !== 'system')
          .map(m => ({
            role: m.role as 'user' | 'assistant',
            content: m.content
          }));
        
        aiResponse = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-haiku-20240307', // Fast and cheap, good for chat
            max_tokens: 1024,
            system: systemPrompt || defaultSystemPrompt, // System prompt goes here for Claude
            messages: claudeMessages,
          }),
        });

        if (!aiResponse.ok) {
          const errorData = await aiResponse.json().catch(() => ({}));
          console.error('Claude API Error:', errorData);
          
          let errorMessage = 'Failed to get response from Claude';
          if (aiResponse.status === 401) {
            errorMessage = 'Invalid Anthropic API key. Check your key at console.anthropic.com';
          } else if (aiResponse.status === 429) {
            errorMessage = 'Rate limit exceeded. Wait a moment and try again.';
          } else if (errorData.error?.message) {
            errorMessage = errorData.error.message;
          }
          
          return NextResponse.json(
            { success: false, error: errorMessage, details: errorData },
            { status: aiResponse.status }
          );
        }

        const claudeData = await aiResponse.json();
        assistantMessage = claudeData.content?.[0]?.text;
        
        console.log('[AI] Claude response received successfully');

      } else if (isOpenAI || (!isAnthropic && !isGemini)) {
        // ===== OPENAI API (Default) =====
        console.log('[AI] Using OpenAI API...');
        
        aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: messages,
            temperature: 0.8,
            max_tokens: 500,
            presence_penalty: 0.6,
            frequency_penalty: 0.3,
          }),
        });

        if (!aiResponse.ok) {
          const errorData = await aiResponse.json().catch(() => ({}));
          console.error('OpenAI API Error:', errorData);
          
          let errorMessage = 'Failed to get response from OpenAI';
          if (aiResponse.status === 401) {
            errorMessage = 'Invalid OpenAI API key. Check your key at platform.openai.com';
          } else if (aiResponse.status === 429) {
            errorMessage = 'Rate limit exceeded or no credits. Check your OpenAI account.';
          } else if (errorData.error?.message) {
            errorMessage = errorData.error.message;
          }
          
          return NextResponse.json(
            { success: false, error: errorMessage, details: errorData },
            { status: aiResponse.status }
          );
        }

        const openaiData = await aiResponse.json();
        assistantMessage = openaiData.choices?.[0]?.message?.content;
        
        console.log('[AI] OpenAI response received successfully');

      } else if (isGemini) {
        // ===== GOOGLE GEMINI API =====
        console.log('[AI] Using Google Gemini API...');
        
        // Gemini has a different format
        const geminiMessages = messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        }));
        
        aiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: geminiMessages,
              generationConfig: {
                temperature: 0.8,
                maxOutputTokens: 500,
              },
            }),
          }
        );

        if (!aiResponse.ok) {
          const errorData = await aiResponse.json().catch(() => ({}));
          console.error('Gemini API Error:', errorData);
          
          return NextResponse.json(
            { success: false, error: 'Failed to get response from Gemini', details: errorData },
            { status: aiResponse.status }
          );
        }

        const geminiData = await aiResponse.json();
        assistantMessage = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
        
        console.log('[AI] Gemini response received successfully');
      }

      if (!assistantMessage) {
        return NextResponse.json(
          { success: false, error: 'No response from AI' },
          { status: 500 }
        );
      }

      // Return the AI's response
      return NextResponse.json(
        { success: true, message: assistantMessage },
        { status: 200 }
      );

    } catch (aiError) {
      console.error('Error calling AI API:', aiError);
      
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to connect to AI service.',
          message: aiError instanceof Error ? aiError.message : 'Unknown error'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in POST /api/ai-chat:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/ai-chat
 * Health check endpoint
 */
export async function GET() {
  return NextResponse.json(
    { 
      success: true,
      message: 'AI Chat API is running',
      endpoints: {
        POST: 'Send a chat message to the AI'
      }
    },
    { status: 200 }
  );
}

