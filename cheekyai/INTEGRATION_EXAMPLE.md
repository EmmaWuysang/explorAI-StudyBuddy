# Chat Component Integration Example

## How to Connect Your Chat Component to the Backend

This guide shows you how to update the existing `Chat.tsx` component to use the real AI backend instead of mock responses.

---

## 1. Add Conversation ID State

```typescript
// At the top of your Chat component
const [conversationId, setConversationId] = useState<string>(`conv-${Date.now()}`);
const [apiKeyConfigured, setApiKeyConfigured] = useState<boolean | null>(null);
```

---

## 2. Check API Key on Component Mount

```typescript
useEffect(() => {
  // Check if user has configured their API key
  const checkApiKey = async () => {
    try {
      const response = await fetch('/api/keys');
      const data = await response.json();
      setApiKeyConfigured(data.hasKey);
      
      if (!data.hasKey) {
        // Optionally show a message or redirect
        console.log('API key not configured. Redirect to /api-setup');
      }
    } catch (error) {
      console.error('Error checking API key:', error);
    }
  };
  
  checkApiKey();
}, []);
```

---

## 3. Replace Mock AI Response with Real AI Call

Replace the existing `handleSendMessage` function:

```typescript
const handleSendMessage = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (!message.trim()) return;

  // Check if API key is configured
  if (apiKeyConfigured === false) {
    // Show message or redirect to setup
    alert('Please configure your API key first!');
    // router.push('/api-setup'); // If using next/navigation
    return;
  }

  // Add user message to UI
  const userMessage: Message = {
    id: messages.length + 1,
    text: message,
    isUser: true,
    fontClass: currentFont,
  };
  
  setMessages(prev => [...prev, userMessage]);
  const userPrompt = message; // Save before clearing
  setMessage('');
  setIsTyping(true);

  try {
    // Save user message to database
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: userPrompt,
        isUser: true,
        sender: 'user',
        fontClass: currentFont,
        conversationId: conversationId,
      }),
    });

    // Build conversation history for AI context
    const history = messages.map(msg => ({
      role: msg.isUser ? 'user' as const : 'assistant' as const,
      content: msg.text,
    }));

    // Call AI proxy endpoint
    const aiResponse = await fetch('/api/ai-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: userPrompt,
        history: history,
      }),
    });

    const aiData = await aiResponse.json();

    if (aiData.success && aiData.message) {
      // Add AI response to UI
      const aiMessage: Message = {
        id: messages.length + 2,
        text: aiData.message,
        isUser: false,
        sender: 'cheeky',
        fontClass: 'font-sans',
      };
      
      setMessages(prev => [...prev, aiMessage]);

      // Save AI message to database
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: aiData.message,
          isUser: false,
          sender: 'cheeky',
          fontClass: 'font-sans',
          conversationId: conversationId,
        }),
      });

    } else if (aiData.needsApiKey) {
      // User needs to configure API key
      setApiKeyConfigured(false);
      alert('Please set up your API key to continue chatting!');
      // router.push('/api-setup');
    } else {
      // Handle error
      console.error('AI error:', aiData.error);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        text: "Oops, I'm having trouble responding right now. Try again?",
        isUser: false,
        sender: 'cheeky',
        fontClass: 'font-sans',
      }]);
    }

  } catch (error) {
    console.error('Error sending message:', error);
    
    // Show error message
    setMessages(prev => [...prev, {
      id: prev.length + 1,
      text: "Something went wrong. Please check your connection and try again.",
      isUser: false,
      sender: 'cheeky',
      fontClass: 'font-sans',
    }]);
  } finally {
    setIsTyping(false);
  }
};
```

---

## 4. Add API Key Setup Button

Add this to your chat interface (maybe in the header or as a banner):

```typescript
{apiKeyConfigured === false && (
  <div className="mb-4 p-4 bg-yellow-500/10 border-2 border-yellow-500/30 rounded-2xl">
    <p className="text-yellow-500 font-medium mb-2">
      ⚠️ API key not configured. Please set up your key to start chatting.
    </p>
    <button
      onClick={() => router.push('/api-setup')}
      className="px-4 py-2 bg-accent-primary hover:bg-accent-secondary rounded-xl font-medium transition-colors"
    >
      Set Up API Key
    </button>
  </div>
)}
```

---

## 5. Complete Updated Chat.tsx (Key Parts)

Here's a complete example of the key changes:

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation'; // Add this import
import { Mail, Paperclip } from 'lucide-react';
import MessageBubble from './MessageBubble';
import FileUploader from './FileUploader';
import FormattingToolbar from './FormattingToolbar';
import { insertFormatting } from '@/lib/formatText';

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  sender?: string;
  fontClass?: string;
}

export default function Chat() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 1, 
      text: "*Hello!* Let's not waste time. What is it you're struggling with _this time_?", 
      isUser: false,
      sender: 'cheeky',
      fontClass: 'font-sans'
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [showFileUploader, setShowFileUploader] = useState(false);
  const [currentFont, setCurrentFont] = useState('font-sans');
  const [conversationId] = useState<string>(`conv-${Date.now()}`);
  const [apiKeyConfigured, setApiKeyConfigured] = useState<boolean | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Check API key on mount
  useEffect(() => {
    const checkApiKey = async () => {
      try {
        const response = await fetch('/api/keys');
        const data = await response.json();
        setApiKeyConfigured(data.hasKey);
      } catch (error) {
        console.error('Error checking API key:', error);
      }
    };
    checkApiKey();
  }, []);

  // ... rest of your existing code (handleFormat, handleFontChange, etc.)

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) return;

    if (apiKeyConfigured === false) {
      router.push('/api-setup');
      return;
    }

    const userMessage: Message = {
      id: messages.length + 1,
      text: message,
      isUser: true,
      fontClass: currentFont,
    };
    
    setMessages(prev => [...prev, userMessage]);
    const userPrompt = message;
    setMessage('');
    setIsTyping(true);

    try {
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: userPrompt,
          isUser: true,
          sender: 'user',
          fontClass: currentFont,
          conversationId: conversationId,
        }),
      });

      const history = messages.map(msg => ({
        role: msg.isUser ? 'user' as const : 'assistant' as const,
        content: msg.text,
      }));

      const aiResponse = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userPrompt,
          history: history,
        }),
      });

      const aiData = await aiResponse.json();

      if (aiData.success && aiData.message) {
        const aiMessage: Message = {
          id: messages.length + 2,
          text: aiData.message,
          isUser: false,
          sender: 'cheeky',
          fontClass: 'font-sans',
        };
        
        setMessages(prev => [...prev, aiMessage]);

        await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: aiData.message,
            isUser: false,
            sender: 'cheeky',
            fontClass: 'font-sans',
            conversationId: conversationId,
          }),
        });

      } else if (aiData.needsApiKey) {
        setApiKeyConfigured(false);
        router.push('/api-setup');
      } else {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: "Oops, I'm having trouble responding right now. Try again?",
          isUser: false,
          sender: 'cheeky',
          fontClass: 'font-sans',
        }]);
      }

    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        text: "Something went wrong. Please check your connection and try again.",
        isUser: false,
        sender: 'cheeky',
        fontClass: 'font-sans',
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="bg-bg-container backdrop-blur-sm rounded-3xl shadow-lg p-6 flex flex-col h-full min-h-[400px] lg:min-h-[500px] border-2 border-accent-primary/30 transition-all duration-300">
      {/* API Key Warning Banner */}
      {apiKeyConfigured === false && (
        <div className="mb-4 p-4 bg-yellow-500/10 border-2 border-yellow-500/30 rounded-2xl">
          <p className="text-yellow-500 font-medium mb-2">
            ⚠️ API key not configured. Please set up your key to start chatting.
          </p>
          <button
            onClick={() => router.push('/api-setup')}
            className="px-4 py-2 bg-accent-primary hover:bg-accent-secondary rounded-xl font-medium transition-colors"
          >
            Set Up API Key
          </button>
        </div>
      )}

      {/* ... rest of your existing JSX ... */}
    </div>
  );
}
```

---

## 6. Test Your Integration

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to `/api-setup`** and enter your API key

3. **Go back to the main chat** and send a message

4. **Verify:**
   - Message appears in chat
   - Typing indicator shows
   - AI responds with real content
   - Messages are saved to history

---

## 7. Add Error Handling

Consider adding these error states:

```typescript
const [error, setError] = useState<string | null>(null);

// In handleSendMessage, wrap in try-catch:
catch (error) {
  const errorMessage = error instanceof Error 
    ? error.message 
    : 'Something went wrong';
  setError(errorMessage);
  
  // Show error to user
  setMessages(prev => [...prev, {
    id: prev.length + 1,
    text: `*Error:* ${errorMessage}. Please try again.`,
    isUser: false,
    sender: 'cheeky',
    fontClass: 'font-sans',
  }]);
}
```

---

## 8. Optional: Add Loading State for Initial Key Check

```typescript
if (apiKeyConfigured === null) {
  return (
    <div className="bg-bg-container rounded-3xl p-6 flex items-center justify-center">
      <div className="flex items-center gap-3">
        <div className="w-6 h-6 border-2 border-accent-primary/30 border-t-accent-primary rounded-full animate-spin" />
        <span className="text-text-muted">Checking configuration...</span>
      </div>
    </div>
  );
}
```

---

## That's It!

Your chat is now connected to the real AI backend with:
- ✅ Secure API key management
- ✅ Real AI responses
- ✅ Chat history persistence
- ✅ Error handling
- ✅ Loading states

Enjoy chatting with Cheeky! 🎉

