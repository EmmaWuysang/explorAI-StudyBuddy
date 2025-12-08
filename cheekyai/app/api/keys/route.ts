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

/**
 * POST /api/keys
 * Save a user's API key securely
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { apiKey } = body;

    // Validation
    if (!apiKey || typeof apiKey !== 'string') {
      return NextResponse.json(
        { 
          success: false, 
          message: 'API key is required and must be a string' 
        },
        { status: 400 }
      );
    }

    // Basic API key format validation (adjust based on your AI provider)
    if (apiKey.trim().length < 10) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid API key format' 
        },
        { status: 400 }
      );
    }

    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Save the API key securely
    const success = await saveApiKey(userId, apiKey.trim());

    if (success) {
      return NextResponse.json(
        { 
          success: true, 
          message: 'API key saved successfully' 
        },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Failed to save API key' 
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error in POST /api/keys:', error);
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
  try {
    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Delete the API key by setting it to empty
    const success = await saveApiKey(userId, '');

    if (success) {
      return NextResponse.json(
        { 
          success: true, 
          message: 'API key removed successfully' 
        },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Failed to remove API key' 
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error in DELETE /api/keys:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

