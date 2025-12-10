import { NextRequest, NextResponse } from 'next/server';
import { saveApiKey, getApiKey } from '@/lib/db';

/**
 * API Route: /api/keys
 * 
 * Handles secure storage and retrieval of user API keys.
 * 
 * Security Considerations:
 * - Keys are never exposed to the client
 * - Should implement rate limiting
 * - Should implement authentication
 * - Keys should be encrypted before storage
 * 
 * TODO: Add authentication middleware
 * TODO: Implement rate limiting
 * TODO: Add API key validation
 */

// Placeholder for getting the authenticated user ID
// In production, this would come from session/JWT token
function getUserId(request: NextRequest): string {
  // TODO: Extract from authenticated session
  // const session = await getSession(request);
  // return session.userId;

  // For now, use a placeholder user ID
  return 'user-123';
}

export async function POST(request: NextRequest) {
  return NextResponse.json(
    {
      success: false,
      message: 'Client-side API key configuration is disabled. Please configure the AI_API_KEY environment variable on the server.'
    },
    { status: 403 }
  );
}

/**
 * GET /api/keys
 * Check if a user has an API key configured
 * NOTE: This does NOT return the actual key, only whether one exists
 */
export async function GET(request: NextRequest) {
  try {
    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Check if API key exists
    const apiKey = await getApiKey(userId);

    return NextResponse.json(
      {
        success: true,
        hasKey: apiKey !== null,
        message: apiKey ? 'API key is configured' : 'No API key found'
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in GET /api/keys:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error'
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/keys
 * Remove a user's API key
 */
export async function DELETE(request: NextRequest) {
  return NextResponse.json(
    {
      success: false,
      message: 'Client-side API key management is disabled.'
    },
    { status: 403 }
  );
}

