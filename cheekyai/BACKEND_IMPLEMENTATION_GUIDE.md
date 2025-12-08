# Cheeky.AI Backend Implementation Guide

## 🎯 Overview

This guide explains the backend architecture for the Cheeky.AI application, including secure API key management, AI chat proxy, and data persistence endpoints.

---

## 📁 File Structure

```
cheekyai/
├── lib/
│   └── db.ts                    # Database placeholder functions
├── components/
│   └── UserApiKeyInput.tsx      # API key input component
└── app/
    └── api/
        ├── keys/
        │   └── route.ts         # API key storage endpoint
        ├── ai-chat/
        │   └── route.ts         # AI proxy endpoint
        ├── chat/
        │   └── route.ts         # Chat history endpoint
        └── goals/
            └── route.ts         # Study goals endpoint
```

---

## 🔐 Security Architecture

### Key Security Principles

1. **API keys NEVER reach the client** - All AI API calls are proxied through the server
2. **Server-side storage** - Keys are stored securely on the backend
3. **Encrypted storage** (TODO) - Keys should be encrypted before database storage
4. **Authentication** (TODO) - User sessions should be implemented
5. **Rate limiting** (TODO) - Prevent API abuse

---

## 📚 API Endpoints

### 1. API Key Management (`/api/keys`)

#### POST - Save API Key
```typescript
// Request
POST /api/keys
Content-Type: application/json

{
  "apiKey": "sk-..."
}

// Response
{
  "success": true,
  "message": "API key saved successfully"
}
```

#### GET - Check API Key Status
```typescript
// Request
GET /api/keys

// Response
{
  "success": true,
  "hasKey": true,
  "message": "API key is configured"
}
```

#### DELETE - Remove API Key
```typescript
// Request
DELETE /api/keys

// Response
{
  "success": true,
  "message": "API key removed successfully"
}
```

---

### 2. AI Chat Proxy (`/api/ai-chat`)

#### POST - Send Message to AI
```typescript
// Request
POST /api/ai-chat
Content-Type: application/json

{
  "prompt": "Explain photosynthesis",
  "history": [
    {
      "role": "user",
      "content": "Previous message"
    },
    {
      "role": "assistant",
      "content": "Previous response"
    }
  ],
  "systemPrompt": "You are Cheeky..." // Optional
}

// Response
{
  "success": true,
  "message": "Here's how photosynthesis works...",
  "usage": {
    "prompt_tokens": 50,
    "completion_tokens": 100,
    "total_tokens": 150
  }
}
```

---

### 3. Chat History (`/api/chat`)

#### POST - Save Chat Message
```typescript
// Request
POST /api/chat
Content-Type: application/json

{
  "text": "What is JavaScript?",
  "isUser": true,
  "sender": "user",
  "fontClass": "font-sans",
  "conversationId": "conv-123" // Optional, will be generated if not provided
}

// Response
{
  "success": true,
  "message": {
    "id": "msg-...",
    "userId": "user-123",
    "text": "What is JavaScript?",
    "isUser": true,
    "sender": "user",
    "fontClass": "font-sans",
    "timestamp": "2025-12-08T...",
    "conversationId": "conv-123"
  },
  "conversationId": "conv-123"
}
```

#### GET - Retrieve Conversations
```typescript
// Request
GET /api/chat?limit=50&includeMessages=true

// Response
{
  "success": true,
  "conversations": [
    {
      "id": "conv-123",
      "userId": "user-123",
      "title": "JavaScript Discussion",
      "lastMessage": "What is JavaScript?",
      "updatedAt": "2025-12-08T...",
      "createdAt": "2025-12-08T...",
      "messages": [...]
    }
  ],
  "count": 10
}
```

#### DELETE - Delete Conversation
```typescript
// Request
DELETE /api/chat?conversationId=conv-123

// Response
{
  "success": true,
  "message": "Conversation deleted successfully"
}
```

---

### 4. Study Goals (`/api/goals`)

#### POST - Create Study Goal
```typescript
// Request
POST /api/goals
Content-Type: application/json

{
  "title": "Master React Hooks",
  "description": "Learn useState, useEffect, and custom hooks",
  "targetDate": "2025-12-31T00:00:00.000Z",
  "completed": false
}

// Response
{
  "success": true,
  "goal": {
    "id": "goal-...",
    "userId": "user-123",
    "title": "Master React Hooks",
    "description": "Learn useState, useEffect, and custom hooks",
    "targetDate": "2025-12-31T00:00:00.000Z",
    "completed": false,
    "createdAt": "2025-12-08T...",
    "updatedAt": "2025-12-08T..."
  }
}
```

#### GET - Retrieve Goals
```typescript
// Request
GET /api/goals?completed=false&upcoming=true

// Response
{
  "success": true,
  "goals": [
    {
      "id": "goal-...",
      "title": "Master React Hooks",
      "targetDate": "2025-12-31T00:00:00.000Z",
      "completed": false,
      ...
    }
  ],
  "count": 5
}
```

#### PATCH - Update Goal
```typescript
// Request
PATCH /api/goals
Content-Type: application/json

{
  "goalId": "goal-...",
  "completed": true
}

// Response
{
  "success": true,
  "goal": {
    "id": "goal-...",
    "completed": true,
    "updatedAt": "2025-12-08T...",
    ...
  }
}
```

#### DELETE - Delete Goal
```typescript
// Request
DELETE /api/goals?goalId=goal-...

// Response
{
  "success": true,
  "message": "Goal deleted successfully"
}
```

---

## 🔧 Implementation Steps

### Step 1: Set Up API Key

1. Navigate to `/api-setup` (or wherever you place the `UserApiKeyInput` component)
2. Enter your AI API key (e.g., OpenAI key starting with `sk-...`)
3. Click "Save Key Securely"
4. The key is now stored on the server and ready for use

### Step 2: Integrate with Chat Component

Update your `Chat.tsx` component to use the AI proxy:

```typescript
const handleSendMessage = async (e: React.FormEvent) => {
  e.preventDefault();
  if (message.trim()) {
    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: message,
      isUser: true,
      fontClass: currentFont
    };
    setMessages([...messages, userMessage]);
    setMessage('');
    setIsTyping(true);
    
    try {
      // Call the AI proxy endpoint
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: message,
          history: messages.map(m => ({
            role: m.isUser ? 'user' : 'assistant',
            content: m.text
          }))
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Add AI response
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: data.message,
          isUser: false,
          sender: 'cheeky',
          fontClass: 'font-sans'
        }]);

        // Save both messages to history
        await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: message,
            isUser: true,
            conversationId: currentConversationId
          })
        });

        await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: data.message,
            isUser: false,
            sender: 'cheeky',
            conversationId: currentConversationId
          })
        });
      } else if (data.needsApiKey) {
        // Redirect to API key setup
        router.push('/api-setup');
      }
    } catch (error) {
      console.error('Error:', error);
      // Show error message
    } finally {
      setIsTyping(false);
    }
  }
};
```

### Step 3: Add Saved Chats Page

Create a page to display saved conversations:

```typescript
// app/saved-chats/page.tsx
'use client';

import { useEffect, useState } from 'react';

export default function SavedChatsPage() {
  const [conversations, setConversations] = useState([]);

  useEffect(() => {
    const fetchConversations = async () => {
      const response = await fetch('/api/chat?includeMessages=false');
      const data = await response.json();
      if (data.success) {
        setConversations(data.conversations);
      }
    };
    fetchConversations();
  }, []);

  return (
    <div>
      <h1>Saved Chats</h1>
      {conversations.map(conv => (
        <div key={conv.id}>
          <h3>{conv.title}</h3>
          <p>{conv.lastMessage}</p>
          <small>{new Date(conv.updatedAt).toLocaleDateString()}</small>
        </div>
      ))}
    </div>
  );
}
```

---

## 🚀 Next Steps (Production Readiness)

### 1. Database Integration

Replace the in-memory storage in `lib/db.ts` with a real database:

**PostgreSQL Example:**
```typescript
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function saveApiKey(userId: string, key: string): Promise<boolean> {
  const encryptedKey = await encrypt(key);
  const result = await pool.query(
    'INSERT INTO api_keys (user_id, encrypted_key) VALUES ($1, $2) ON CONFLICT (user_id) DO UPDATE SET encrypted_key = $2',
    [userId, encryptedKey]
  );
  return result.rowCount > 0;
}
```

**MongoDB Example:**
```typescript
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);

export async function saveApiKey(userId: string, key: string): Promise<boolean> {
  const encryptedKey = await encrypt(key);
  const db = client.db('cheekyai');
  const result = await db.collection('api_keys').updateOne(
    { userId },
    { $set: { encryptedKey, updatedAt: new Date() } },
    { upsert: true }
  );
  return result.acknowledged;
}
```

### 2. Implement Encryption

```typescript
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!; // Must be 32 bytes
const algorithm = 'aes-256-cbc';

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

export function decrypt(text: string): string {
  const parts = text.split(':');
  const iv = Buffer.from(parts.shift()!, 'hex');
  const encryptedText = Buffer.from(parts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv(algorithm, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}
```

### 3. Add Authentication

Use NextAuth.js or Clerk for user authentication:

```typescript
import { getServerSession } from 'next-auth';

function getUserId(request: NextRequest): string {
  const session = await getServerSession();
  if (!session?.user?.id) {
    throw new Error('Unauthorized');
  }
  return session.user.id;
}
```

### 4. Add Rate Limiting

```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});

export async function POST(request: NextRequest) {
  const userId = getUserId(request);
  const { success } = await ratelimit.limit(userId);
  
  if (!success) {
    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      { status: 429 }
    );
  }
  // ... rest of handler
}
```

---

## 📝 Environment Variables

Create a `.env.local` file:

```env
# Database (choose one)
DATABASE_URL=postgresql://...
MONGODB_URI=mongodb://...

# Encryption
ENCRYPTION_KEY=your-32-byte-hex-key

# AI Provider (if using OpenAI)
# Note: This is a fallback; user keys take precedence
OPENAI_API_KEY=sk-...

# Authentication
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=http://localhost:3000

# Rate Limiting (if using Upstash)
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

---

## 🧪 Testing the API

### Using curl:

```bash
# Save API key
curl -X POST http://localhost:3000/api/keys \
  -H "Content-Type: application/json" \
  -d '{"apiKey":"sk-test123"}'

# Check API key status
curl http://localhost:3000/api/keys

# Send AI chat message
curl -X POST http://localhost:3000/api/ai-chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Explain React hooks"}'

# Get conversations
curl http://localhost:3000/api/chat

# Create a goal
curl -X POST http://localhost:3000/api/goals \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Next.js","targetDate":"2025-12-31T00:00:00.000Z","completed":false}'
```

---

## 🎓 Resources

- [Next.js Route Handlers Documentation](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [Next.js Route Handlers Tutorial Video](https://www.youtube.com/watch?v=27Uj6BeIDV0)
- [OpenAI API Documentation](https://platform.openai.com/docs/api-reference)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Upstash Rate Limiting](https://upstash.com/docs/redis/features/ratelimit)

---

## ⚠️ Important Notes

1. **Never commit API keys** to version control
2. **Always use HTTPS** in production
3. **Implement proper error handling** for production
4. **Add logging** for debugging and monitoring
5. **Test thoroughly** before deploying to production

---

## 🎉 You're Ready!

Your backend is now set up with:
- ✅ Secure API key storage
- ✅ AI chat proxy
- ✅ Chat history persistence
- ✅ Study goals management

Next steps: Integrate these endpoints with your frontend components and add real database connections!

