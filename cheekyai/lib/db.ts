/**
 * Database Placeholder Module
 * 
 * This file contains placeholder functions for database operations.
 * Uses file-based storage to persist data between hot-reloads.
 * 
 * Security Notes:
 * - API keys should be encrypted before storage
 * - User authentication should be implemented
 * - Rate limiting should be added
 */

import fs from 'fs';
import path from 'path';

// Type definitions for our data structures
export interface ChatMessage {
  id: string;
  userId: string;
  text: string;
  isUser: boolean;
  sender?: string;
  fontClass?: string;
  timestamp: Date;
  conversationId: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  lastMessage: string;
  updatedAt: Date;
  createdAt: Date;
  messages: ChatMessage[];
}

export interface StudyGoal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  targetDate: Date;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// File-based storage for persistence during development
const DATA_DIR = path.join(process.cwd(), '.data');
const API_KEYS_FILE = path.join(DATA_DIR, 'api-keys.json');
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json');
const GOALS_FILE = path.join(DATA_DIR, 'goals.json');

// Ensure data directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    console.log('[DB] Created data directory:', DATA_DIR);
  }
}

// Read JSON file safely
function readJsonFile<T>(filePath: string, defaultValue: T): T {
  try {
    ensureDataDir();
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[DB] Error reading file:', filePath, error);
  }
  return defaultValue;
}

// Write JSON file safely
function writeJsonFile<T>(filePath: string, data: T): boolean {
  try {
    ensureDataDir();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('[DB] Error writing file:', filePath, error);
    return false;
  }
}

// Helper to log storage state for debugging
function logStorageState() {
  const apiKeys = readJsonFile<Record<string, string>>(API_KEYS_FILE, {});
  console.log('[DB DEBUG] Current storage state:', {
    apiKeysCount: Object.keys(apiKeys).length,
    apiKeyUsers: Object.keys(apiKeys),
    dataDir: DATA_DIR,
  });
}

/**
 * Save an API key for a user
 * 
 * @param userId - The unique identifier for the user
 * @param key - The API key to store (should be encrypted in production)
 * @returns Promise<boolean> - Success status
 * 
 * TODO: Implement encryption before storage
 * TODO: Add key rotation mechanism
 */
export async function saveApiKey(userId: string, key: string): Promise<boolean> {
  try {
    // Read existing keys
    const apiKeys = readJsonFile<Record<string, string>>(API_KEYS_FILE, {});

    // Save the key
    apiKeys[userId] = key;

    // Write back to file
    const success = writeJsonFile(API_KEYS_FILE, apiKeys);

    if (success) {
      console.log(`[DB] ✅ API key saved for user: ${userId}`);
      console.log(`[DB] Key length: ${key.length}, starts with: ${key.slice(0, 10)}...`);
      console.log(`[DB] Saved to file: ${API_KEYS_FILE}`);
      logStorageState();
    }

    return success;
  } catch (error) {
    console.error('[DB] Error saving API key:', error);
    return false;
  }
}

/**
 * Retrieve an API key for a user
 * 
 * @param userId - The unique identifier for the user
 * @returns Promise<string | null> - The API key or null if not found
 * 
 * TODO: Implement decryption after retrieval
 */
export async function getApiKey(userId: string): Promise<string | null> {
  try {
    // Priority 1: Server-side environment variable (most secure)
    if (process.env.AI_API_KEY) {
      let key = process.env.AI_API_KEY.trim();

      // Remove surrounding quotes if present (common .env issue)
      if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
        key = key.slice(1, -1);
      }

      if (key) {
        console.log(`[DB] Using server-side environment variable API key (Length: ${key.length})`);
        return key;
      }
    }

    // Priority 2: Read from file (legacy/dev support)
    const apiKeys = readJsonFile<Record<string, string>>(API_KEYS_FILE, {});

    // ... rest of function

    const key = apiKeys[userId] || null;

    console.log(`[DB] API key retrieved for user: ${userId} - ${key ? '✅ Found' : '❌ Not found'}`);
    if (key) {
      console.log(`[DB] Retrieved key length: ${key.length}, starts with: ${key.slice(0, 10)}...`);
    }
    console.log(`[DB] Reading from file: ${API_KEYS_FILE}`);
    logStorageState();
    return key;
  } catch (error) {
    console.error('[DB] Error retrieving API key:', error);
    return null;
  }
}

/**
 * Save a chat message to a conversation
 * 
 * @param userId - The unique identifier for the user
 * @param message - The message object to save
 * @returns Promise<object> - The saved message with generated ID
 * 
 * TODO: Implement proper conversation threading
 * TODO: Add message validation
 */
export async function saveChatMessage(
  userId: string,
  message: Omit<ChatMessage, 'id' | 'userId' | 'timestamp'>
): Promise<ChatMessage> {
  try {
    // Read from file
    const allConversations = readJsonFile<Record<string, Conversation[]>>(CONVERSATIONS_FILE, {});
    const conversations = allConversations[userId] || [];

    // Find or create conversation
    let conversation = conversations.find(c => c.id === message.conversationId);

    if (!conversation) {
      conversation = {
        id: message.conversationId,
        userId,
        title: message.text.slice(0, 50) + (message.text.length > 50 ? '...' : ''),
        lastMessage: message.text,
        updatedAt: new Date(),
        createdAt: new Date(),
        messages: [],
      };
      conversations.push(conversation);
    }

    // Create the full message object
    const fullMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      timestamp: new Date(),
      ...message,
    };

    // Add message to conversation
    conversation.messages.push(fullMessage);
    conversation.lastMessage = message.text;
    conversation.updatedAt = new Date();

    // Save to file
    allConversations[userId] = conversations;
    writeJsonFile(CONVERSATIONS_FILE, allConversations);

    console.log(`[DB] Message saved for user: ${userId}, conversation: ${message.conversationId}`);
    return fullMessage;
  } catch (error) {
    console.error('[DB] Error saving chat message:', error);
    throw error;
  }
}

/**
 * Get all conversations for a user
 * 
 * @param userId - The unique identifier for the user
 * @returns Promise<Conversation[]> - Array of conversations
 * 
 * TODO: Add pagination
 * TODO: Add filtering options
 */
export async function getChatConversations(userId: string): Promise<Conversation[]> {
  try {
    // Read from file
    const allConversations = readJsonFile<Record<string, Conversation[]>>(CONVERSATIONS_FILE, {});
    const conversations = allConversations[userId] || [];

    // Sort by most recent first
    const sorted = [...conversations].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    console.log(`[DB] Retrieved ${sorted.length} conversations for user: ${userId}`);
    return sorted;
  } catch (error) {
    console.error('[DB] Error retrieving conversations:', error);
    return [];
  }
}

/**
 * Save a study goal for a user
 * 
 * @param userId - The unique identifier for the user
 * @param goal - The goal object to save
 * @returns Promise<StudyGoal> - The saved goal with generated ID
 * 
 * TODO: Add goal reminders
 * TODO: Add progress tracking
 */
export async function saveStudyGoal(
  userId: string,
  goal: Omit<StudyGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<StudyGoal> {
  try {
    // Read from file
    const allGoals = readJsonFile<Record<string, StudyGoal[]>>(GOALS_FILE, {});
    const goals = allGoals[userId] || [];

    const fullGoal: StudyGoal = {
      id: `goal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...goal,
    };

    goals.push(fullGoal);
    allGoals[userId] = goals;
    writeJsonFile(GOALS_FILE, allGoals);

    console.log(`[DB] Goal saved for user: ${userId}, goal: ${fullGoal.title}`);
    return fullGoal;
  } catch (error) {
    console.error('[DB] Error saving study goal:', error);
    throw error;
  }
}

/**
 * Get all study goals for a user
 * 
 * @param userId - The unique identifier for the user
 * @returns Promise<StudyGoal[]> - Array of study goals
 * 
 * TODO: Add filtering by completion status
 * TODO: Add sorting options
 */
export async function getStudyGoals(userId: string): Promise<StudyGoal[]> {
  try {
    // Read from file
    const allGoals = readJsonFile<Record<string, StudyGoal[]>>(GOALS_FILE, {});
    const goals = allGoals[userId] || [];

    // Sort by target date (nearest first)
    const sorted = [...goals].sort(
      (a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime()
    );

    console.log(`[DB] Retrieved ${sorted.length} goals for user: ${userId}`);
    return sorted;
  } catch (error) {
    console.error('[DB] Error retrieving study goals:', error);
    return [];
  }
}

/**
 * Update a study goal's completion status
 * 
 * @param userId - The unique identifier for the user
 * @param goalId - The goal ID to update
 * @param completed - The new completion status
 * @returns Promise<StudyGoal | null> - The updated goal or null if not found
 */
export async function updateStudyGoal(
  userId: string,
  goalId: string,
  updates: Partial<Omit<StudyGoal, 'id' | 'userId' | 'createdAt'>>
): Promise<StudyGoal | null> {
  try {
    // Read from file
    const allGoals = readJsonFile<Record<string, StudyGoal[]>>(GOALS_FILE, {});
    const goals = allGoals[userId] || [];
    const goalIndex = goals.findIndex(g => g.id === goalId);

    if (goalIndex === -1) {
      console.log(`[DB] Goal not found: ${goalId}`);
      return null;
    }

    goals[goalIndex] = {
      ...goals[goalIndex],
      ...updates,
      updatedAt: new Date(),
    };

    allGoals[userId] = goals;
    writeJsonFile(GOALS_FILE, allGoals);

    console.log(`[DB] Goal updated for user: ${userId}, goal: ${goalId}`);
    return goals[goalIndex];
  } catch (error) {
    console.error('[DB] Error updating study goal:', error);
    return null;
  }
}

/**
 * Delete a study goal
 * 
 * @param userId - The unique identifier for the user
 * @param goalId - The goal ID to delete
 * @returns Promise<boolean> - Success status
 */
export async function deleteStudyGoal(userId: string, goalId: string): Promise<boolean> {
  try {
    // Read from file
    const allGoals = readJsonFile<Record<string, StudyGoal[]>>(GOALS_FILE, {});
    const goals = allGoals[userId] || [];
    const filteredGoals = goals.filter(g => g.id !== goalId);

    if (goals.length === filteredGoals.length) {
      console.log(`[DB] Goal not found for deletion: ${goalId}`);
      return false;
    }

    allGoals[userId] = filteredGoals;
    writeJsonFile(GOALS_FILE, allGoals);

    console.log(`[DB] Goal deleted for user: ${userId}, goal: ${goalId}`);
    return true;
  } catch (error) {
    console.error('[DB] Error deleting study goal:', error);
    return false;
  }
}

