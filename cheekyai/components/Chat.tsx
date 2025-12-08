'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Paperclip, AlertCircle } from 'lucide-react';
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
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Check if API key is configured on mount
  useEffect(() => {
    const checkApiKey = async () => {
      try {
        console.log('[Chat] Checking API key status...');
        const response = await fetch('/api/keys');
        const data = await response.json();
        console.log('[Chat] API key check result:', data);
        setApiKeyConfigured(data.hasKey);
        
        if (!data.hasKey) {
          console.warn('[Chat] No API key found!');
        }
      } catch (error) {
        console.error('[Chat] Error checking API key:', error);
        setApiKeyConfigured(false);
      }
    };
    checkApiKey();
  }, []);
  
  // Function to manually refresh API key status
  const refreshApiKeyStatus = async () => {
    try {
      console.log('[Chat] Manually refreshing API key status...');
      const response = await fetch('/api/keys');
      const data = await response.json();
      console.log('[Chat] Refresh result:', data);
      setApiKeyConfigured(data.hasKey);
      setError(null);
      
      if (data.hasKey) {
        alert('✅ API key detected! You can start chatting now.');
      } else {
        alert('⚠️ No API key found. Please set it up.');
      }
    } catch (error) {
      console.error('[Chat] Error refreshing API key:', error);
      setApiKeyConfigured(false);
    }
  };

  const handleFormat = (format: 'bold' | 'italic' | 'underline') => {
    if (!inputRef.current) return;
    
    const start = inputRef.current.selectionStart || 0;
    const end = inputRef.current.selectionEnd || 0;
    
    const { newText, newCursorPos } = insertFormatting(message, start, end, format);
    setMessage(newText);
    
    // Restore cursor position
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const handleFontChange = (font: string) => {
    setCurrentFont(font);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleFileProcessed = (sassyMessage: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        text: sassyMessage,
        isUser: false,
        sender: 'cheeky',
        fontClass: 'font-sans'
      },
    ]);
    setShowFileUploader(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) return;

    // Clear any previous errors
    setError(null);

    // Check if API key is configured
    if (apiKeyConfigured === false) {
      console.error('[Chat] Cannot send message - API key not configured');
      setError('Please configure your API key first!');
      setTimeout(() => router.push('/api-setup'), 1500);
      return;
    }
    
    // Double-check by calling the API
    console.log('[Chat] Verifying API key before sending message...');
    const keyCheckResponse = await fetch('/api/keys');
    const keyCheckData = await keyCheckResponse.json();
    console.log('[Chat] Key verification result:', keyCheckData);
    
    if (!keyCheckData.hasKey) {
      console.error('[Chat] API key check failed - key not found on server');
      setError('API key not found. Please set it up again.');
      setApiKeyConfigured(false);
      setTimeout(() => router.push('/api-setup'), 1500);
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

      // Call AI proxy endpoint with Cheeky's personality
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
        setError('API key not configured. Redirecting to setup...');
        setTimeout(() => router.push('/api-setup'), 1500);
      } else {
        // Handle error with detailed message
        console.error('AI error:', aiData);
        const errorMsg = aiData.error || 'Failed to get response from AI';
        setError(errorMsg);
        
        // Show specific error in chat
        let cheekyErrorMsg = "*Oops!* I'm having trouble responding right now. ";
        if (errorMsg.includes('Invalid API key')) {
          cheekyErrorMsg += "Looks like your API key isn't working. _Double-check it_ in the API Setup.";
        } else if (errorMsg.includes('Rate limit') || errorMsg.includes('credits')) {
          cheekyErrorMsg += "You've hit a rate limit or run out of credits. Check your API account.";
        } else {
          cheekyErrorMsg += "My circuits might be crossed. Try again?";
        }
        
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: cheekyErrorMsg,
          isUser: false,
          sender: 'cheeky',
          fontClass: 'font-sans',
        }]);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      setError('Network error. Please check your connection.');
      
      // Show error message from Cheeky
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        text: "*Well, this is embarrassing...* Something went wrong on my end. Please check your connection and try again.",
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
        <div className="mb-4 p-4 bg-yellow-500/10 border-2 border-yellow-500/30 rounded-2xl flex items-start gap-3 transition-all duration-300">
          <AlertCircle className="text-yellow-500 flex-shrink-0 mt-0.5" size={20} />
          <div className="flex-1">
            <p className="text-yellow-500 font-semibold mb-1">
              API Key Not Configured
            </p>
            <p className="text-yellow-500/80 text-sm mb-2">
              I need an API key to chat with you. Set it up to unlock my full potential!
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => router.push('/api-setup')}
                className="px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/40 rounded-xl font-medium text-yellow-500 transition-all duration-200 text-sm"
              >
                Set Up API Key
              </button>
              <button
                onClick={refreshApiKeyStatus}
                className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 rounded-xl font-medium text-blue-500 transition-all duration-200 text-sm"
              >
                🔄 Refresh Status
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* API Key Configured - Success Banner */}
      {apiKeyConfigured === true && (
        <div className="mb-4 p-3 bg-green-500/10 border-2 border-green-500/30 rounded-2xl flex items-center gap-3 transition-all duration-300">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <p className="text-green-500 font-medium text-sm">
            ✅ API Key Configured - Ready to chat!
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border-2 border-red-500/30 rounded-2xl flex items-start gap-3 transition-all duration-300">
          <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
          <div className="flex-1">
            <p className="text-red-500 font-medium text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto mb-4 pr-2">
        {messages.map((msg) => (
          <MessageBubble 
            key={msg.id} 
            message={msg.text} 
            isUser={msg.isUser}
            sender={msg.sender}
            fontClass={msg.fontClass}
          />
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-start gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-bubble-ai flex-shrink-0 shadow-md flex items-center justify-center font-bold text-white transition-colors duration-300">
              C
            </div>
            <div className="flex flex-col gap-1 max-w-[70%]">
              <span className="text-xs text-text-main font-semibold ml-2 transition-colors duration-300">
                cheeky
              </span>
              <div className="px-6 py-4 rounded-3xl shadow-lg bg-bubble-ai rounded-tl-md border-2 border-text-main/30 transition-all duration-300">
                <p className="text-text-main text-base font-medium italic transition-colors duration-300">
                  cheeky is judging your question...
                </p>
                <div className="flex gap-1 mt-2">
                  <div className="w-2 h-2 bg-text-main rounded-full animate-bounce transition-colors duration-300"></div>
                  <div className="w-2 h-2 bg-text-main rounded-full animate-bounce transition-colors duration-300" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-text-main rounded-full animate-bounce transition-colors duration-300" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* File Uploader - Toggled */}
      {showFileUploader && (
        <div className="mb-4">
          <FileUploader onFileProcessed={handleFileProcessed} />
        </div>
      )}

      {/* Formatting Toolbar */}
      <FormattingToolbar 
        onFormat={handleFormat}
        onFontChange={handleFontChange}
      />

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="relative">
        <input
          ref={inputRef}
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message... try to impress me."
          className={`w-full bg-input-bg rounded-3xl px-6 py-4 pl-14 pr-16 text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent-secondary shadow-md font-medium transition-all duration-300 ${currentFont}`}
        />
        
        {/* File Attachment Button */}
        <button
          type="button"
          onClick={() => setShowFileUploader(!showFileUploader)}
          className={`absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-2 transition-all duration-300 ${
            showFileUploader 
              ? 'bg-accent-secondary text-white' 
              : 'text-text-main hover:bg-accent-primary/40'
          }`}
          aria-label="Attach file"
        >
          <Paperclip size={20} />
        </button>
        
        {/* Send Button */}
        <button
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-accent-primary rounded-full p-3 hover:bg-accent-secondary hover:text-white transition-all shadow-md duration-300"
          aria-label="Send message"
        >
          <Mail size={24} className="text-text-main transition-colors duration-300" />
        </button>
      </form>
    </div>
  );
}