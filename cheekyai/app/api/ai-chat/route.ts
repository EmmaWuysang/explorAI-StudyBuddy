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

    // Detect if valid Gemini key
    const isGemini = apiKey.startsWith('AIza');

    if (!isGemini) {
      console.error('[AI] Invalid API Key format for Gemini');
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid API Key configuration. This application currently supports Google Gemini only.',
          needsApiKey: true
        },
        { status: 401 }
      );
    }

    console.log('[AI] Detected provider: Google Gemini');

    try {
      let aiResponse;
      let assistantMessage: string | undefined;

      // ===== GOOGLE GEMINI API =====
      // Ensure key is clean
      const cleanKey = apiKey.trim();
      const model = 'gemini-2.5-pro';
      // Usage of 'gemini-2.5-flash' as requested by user based on available models list
      const stableModel = 'gemini-2.5-flash';

      console.log(`[AI] Using Google Gemini API (${stableModel})...`);

      let geminiContents = [];
      let stringifiedSystemPrompt = systemPrompt || defaultSystemPrompt;

      // 1. Filter out system messages
      let cleanMessages = messages.filter(m => m.role !== 'system');

      // 2. Ensure alternating turns (User -> Model -> User -> Model)
      // Merge consecutive messages from the same role
      const consolidatedMessages: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];

      // Handle system prompt by prepending to the first user message
      let systemPromptAdded = false;

      for (const msg of cleanMessages) {
        const role = msg.role === 'assistant' ? 'model' : 'user';
        const text = msg.content;

        if (consolidatedMessages.length > 0 && consolidatedMessages[consolidatedMessages.length - 1].role === role) {
          // Merge with previous message
          consolidatedMessages[consolidatedMessages.length - 1].parts[0].text += `\n\n${text}`;
        } else {
          // New message
          consolidatedMessages.push({
            role,
            parts: [{ text }]
          });
        }
      }

      // Ensure the FIRST message contains the system prompt (if it's a user message)
      if (consolidatedMessages.length > 0 && consolidatedMessages[0].role === 'user') {
        consolidatedMessages[0].parts[0].text = `${stringifiedSystemPrompt}\n\n---\n\n${consolidatedMessages[0].parts[0].text}`;
        systemPromptAdded = true;
      } else if (consolidatedMessages.length === 0 || consolidatedMessages[0].role === 'model') {
        // If no messages or first is model, prepend a user message with system prompt
        consolidatedMessages.unshift({
          role: 'user',
          parts: [{ text: stringifiedSystemPrompt }]
        });
        systemPromptAdded = true;
      }

      // 3. Ensure the LAST message is from the user (Gemini requires this)
      // If the last message is from the model, we must apparently error or simply not send?
      // Actually, for chat, the last message SHOULD be user (the prompt we just added).
      // But if history ended with user, and we added user prompt, we merged them. So last is user.
      // If history ended with model, and we added user prompt, last is user.
      // So last message should practically always be user.

      aiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${stableModel}:generateContent?key=${cleanKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: consolidatedMessages,
            generationConfig: {
              temperature: 0.8,
              maxOutputTokens: 1000,
            },
          }),
        }
      );

      if (!aiResponse.ok) {
        const errorData = await aiResponse.json().catch(() => ({}));
        console.error('Gemini API Error:', JSON.stringify(errorData, null, 2));

        let detailedMsg = 'Failed to get response from Gemini';
        if (errorData.error) {
          detailedMsg = `${errorData.error.message} (Code: ${errorData.error.code})`;
        }

        // Debugging: If model not found, try to list available models
        let availableModels = [];
        if (aiResponse.status === 404) {
          try {
            console.log('[AI] Model not found. Attempting to list available models...');
            const listResponse = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`
            );
            const listData = await listResponse.json();
            if (listData.models) {
              availableModels = listData.models.map((m: any) => m.name.replace('models/', ''));
              console.log('[AI] Available models:', availableModels);
              detailedMsg += ` - AVAILABLE MODELS: ${availableModels.join(', ')}`;
            }
          } catch (listError) {
            console.error('[AI] Failed to list models:', listError);
          }
        }

        return NextResponse.json(
          { success: false, error: detailedMsg, details: errorData, availableModels },
          { status: aiResponse.status }
        );
      }

      const geminiData = await aiResponse.json();
      assistantMessage = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

      console.log('[AI] Gemini response received successfully');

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

