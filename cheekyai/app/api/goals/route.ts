import { NextRequest, NextResponse } from 'next/server';
import { saveStudyGoal, getStudyGoals, updateStudyGoal, deleteStudyGoal } from '@/lib/db';

/**
 * API Route: /api/goals
 * 
 * Handles study goals and calendar persistence operations.
 * 
 * Features:
 * - Create new study goals
 * - Retrieve all goals
 * - Update goal status (completion)
 * - Delete goals
 * 
 * TODO: Add authentication middleware
 * TODO: Add goal reminders/notifications
 * TODO: Add goal categories/tags
 * TODO: Add progress tracking
 */

// Placeholder for getting the authenticated user ID
function getUserId(request: NextRequest): string {
  // TODO: Extract from authenticated session
  return 'user-123';
}

/**
 * POST /api/goals
 * Create a new study goal
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { title, description, targetDate, completed = false } = body;

    // Validation
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Goal title is required' 
        },
        { status: 400 }
      );
    }

    if (!targetDate) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Target date is required' 
        },
        { status: 400 }
      );
    }

    // Parse and validate target date
    const parsedDate = new Date(targetDate);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid target date format' 
        },
        { status: 400 }
      );
    }

    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Save the goal
    const savedGoal = await saveStudyGoal(userId, {
      title: title.trim(),
      description: description?.trim() || '',
      targetDate: parsedDate,
      completed,
    });

    return NextResponse.json(
      { 
        success: true,
        goal: savedGoal
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error in POST /api/goals:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to create goal' 
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/goals
 * Retrieve all study goals for the user
 * 
 * Query Parameters:
 * - completed: Filter by completion status (true/false)
 * - upcoming: Get only upcoming goals (not yet completed, sorted by date)
 */
export async function GET(request: NextRequest) {
  try {
    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const completedFilter = searchParams.get('completed');
    const upcomingOnly = searchParams.get('upcoming') === 'true';

    // Get all goals
    let goals = await getStudyGoals(userId);

    // Apply completed filter
    if (completedFilter !== null) {
      const isCompleted = completedFilter === 'true';
      goals = goals.filter(goal => goal.completed === isCompleted);
    }

    // Apply upcoming filter
    if (upcomingOnly) {
      const now = new Date();
      goals = goals.filter(goal => 
        !goal.completed && goal.targetDate >= now
      );
    }

    return NextResponse.json(
      { 
        success: true,
        goals,
        count: goals.length
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in GET /api/goals:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to retrieve goals' 
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/goals
 * Update a study goal (primarily for completion status)
 * 
 * Request Body:
 * - goalId: The ID of the goal to update
 * - completed: New completion status
 * - title: Updated title (optional)
 * - description: Updated description (optional)
 * - targetDate: Updated target date (optional)
 */
export async function PATCH(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { goalId, completed, title, description, targetDate } = body;

    // Validation
    if (!goalId || typeof goalId !== 'string') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Goal ID is required' 
        },
        { status: 400 }
      );
    }

    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Build updates object
    const updates: any = {};
    if (typeof completed === 'boolean') updates.completed = completed;
    if (title) updates.title = title.trim();
    if (description !== undefined) updates.description = description.trim();
    if (targetDate) {
      const parsedDate = new Date(targetDate);
      if (isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid target date format' 
          },
          { status: 400 }
        );
      }
      updates.targetDate = parsedDate;
    }

    // Update the goal
    const updatedGoal = await updateStudyGoal(userId, goalId, updates);

    if (!updatedGoal) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Goal not found' 
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { 
        success: true,
        goal: updatedGoal
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in PATCH /api/goals:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update goal' 
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/goals
 * Delete a study goal
 * 
 * Query Parameters:
 * - goalId: The ID of the goal to delete
 */
export async function DELETE(request: NextRequest) {
  try {
    // Get user ID (from session in production)
    const userId = getUserId(request);

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const goalId = searchParams.get('goalId');

    if (!goalId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Goal ID is required' 
        },
        { status: 400 }
      );
    }

    // Delete the goal
    const success = await deleteStudyGoal(userId, goalId);

    if (!success) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Goal not found' 
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { 
        success: true,
        message: 'Goal deleted successfully' 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in DELETE /api/goals:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to delete goal' 
      },
      { status: 500 }
    );
  }
}

