import { NextRequest, NextResponse } from 'next/server';
import { getApiKey } from '@/lib/db';

/**
 * API Route: /api/test-key
 * 
 * Test endpoint to verify API key is stored and can be retrieved
 * Helps debug API key issues
 */

function getUserId(request: NextRequest): string {
  return 'user-123';
}

/**
 * GET /api/test-key
 * Test if API key is configured and retrieve basic info
 */
export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request);
    const apiKey = await getApiKey(userId);

    if (!apiKey) {
      return NextResponse.json(
        { 
          success: false,
          configured: false,
          message: 'No API key found. Please configure your key at /api-setup'
        },
        { status: 404 }
      );
    }

    // Return info about the key without exposing it
    const keyInfo = {
      configured: true,
      provider: apiKey.startsWith('sk-') ? 'OpenAI' : 
                apiKey.startsWith('sk-ant-') ? 'Anthropic/Claude' :
                'Unknown',
      prefix: apiKey.slice(0, 7) + '...',
      length: apiKey.length,
      isValidFormat: apiKey.length > 20 && (
        apiKey.startsWith('sk-') || 
        apiKey.startsWith('sk-ant-') ||
        apiKey.startsWith('AIza')
      )
    };

    return NextResponse.json(
      { 
        success: true,
        ...keyInfo,
        message: 'API key is configured',
        warning: !keyInfo.isValidFormat ? 'Key format looks unusual. Make sure you copied it correctly.' : null
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error testing API key:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

