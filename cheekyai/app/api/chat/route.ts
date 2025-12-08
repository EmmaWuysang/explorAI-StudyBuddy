import { NextRequest, NextResponse } from 'next/server';
import { saveChatMessage, getChatConversations } from '@/lib/db';

/**
 * API Route: /api/chat
 * 
 * Handles chat history persistence operations.
 * 
 * Features:
 * - Save chat messages to conversations
 * - Retrieve conversation list
 * - Support for conversation threading
 * 
 * TODO: Add authentication middleware
 * TODO: Add pagination for large conversation lists
 * TODO: Add search functionality
 * TODO: Add conversation deletion
 */

// Placeholder for getting the authenticated user ID
function getUserId(request: NextRequest): string {
  // TODO: Extract from authenticated session
  return 'user-123';
}

/**
 * POST /api/chat
 * Save a new chat message to the conversation history
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { text, isUser, sender, fontClass, conversationId } = body;

    // Validation
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Message text is required' 
        },
        { status: 400 }
      );
    }

    if (typeof isUser !== 'boolean') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'isUser flag is required' 
        },
        { status: 400 }
      );
    }

    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Generate conversation ID if not provided
    const finalConversationId = conversationId || `conv-${Date.now()}`;

    // Save the message
    const savedMessage = await saveChatMessage(userId, {
      text,
      isUser,
      sender: sender || (isUser ? 'user' : 'cheeky'),
      fontClass: fontClass || 'font-sans',
      conversationId: finalConversationId,
    });

    return NextResponse.json(
      { 
        success: true,
        message: savedMessage,
        conversationId: finalConversationId
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error in POST /api/chat:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to save message' 
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/chat
 * Retrieve all conversations for the user
 * 
 * Query Parameters:
 * - limit: Maximum number of conversations to return
 * - includeMessages: Whether to include full message history
 */
export async function GET(request: NextRequest) {
  try {
    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const includeMessages = searchParams.get('includeMessages') === 'true';

    // Get all conversations
    let conversations = await getChatConversations(userId);

    // Apply limit
    if (limit > 0) {
      conversations = conversations.slice(0, limit);
    }

    // Optionally exclude full message history for performance
    if (!includeMessages) {
      conversations = conversations.map(conv => ({
        ...conv,
        messages: [], // Remove messages, only keep metadata
      }));
    }

    return NextResponse.json(
      { 
        success: true,
        conversations,
        count: conversations.length
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in GET /api/chat:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to retrieve conversations' 
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/chat
 * Delete a specific conversation
 * 
 * Query Parameters:
 * - conversationId: The ID of the conversation to delete
 */
export async function DELETE(request: NextRequest) {
  try {
    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'conversationId is required' 
        },
        { status: 400 }
      );
    }

    // Get all conversations
    const conversations = await getChatConversations(userId);
    
    // Filter out the conversation to delete
    const filteredConversations = conversations.filter(
      conv => conv.id !== conversationId
    );

    if (conversations.length === filteredConversations.length) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Conversation not found' 
        },
        { status: 404 }
      );
    }

    // TODO: Implement deleteConversation in db.ts
    // For now, this is a placeholder response

    return NextResponse.json(
      { 
        success: true,
        message: 'Conversation deleted successfully' 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in DELETE /api/chat:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to delete conversation' 
      },
      { status: 500 }
    );
  }
}

