'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { Clock, MessageSquare } from 'lucide-react';

interface SavedChat {
  id: number;
  title: string;
  date: string;
  time: string;
  messageCount: number;
}

export default function SavedChatsPage() {
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false);
  
  // Start with empty saved chats
  const [savedChats] = useState<SavedChat[]>([]);

  const handleChatClick = (chatId: number) => {
    const chat = savedChats.find(c => c.id === chatId);
    console.log(`Loading chat ${chatId}`);
    alert(`Loading chat: ${chat?.title}\n\nThis would restore the conversation context and navigate to the chat page.`);
  };

  return (
    <div className="min-h-screen bg-bg-main flex flex-col transition-colors duration-300">
      {/* Header */}
      <Header 
        isCalendarMinimized={isSidebarMinimized}
        onToggleCalendar={() => setIsSidebarMinimized(!isSidebarMinimized)}
      />

      {/* Main Content */}
      <div className="flex-1 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-text-main mb-2 transition-colors duration-300">
              Saved Chats Log
            </h1>
            <p className="text-text-muted text-lg transition-colors duration-300">
              Your conversation history with cheeky
            </p>
          </div>

          {/* Chat List */}
          <div className="space-y-4">
            {savedChats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => handleChatClick(chat.id)}
                className="w-full bg-bg-container backdrop-blur-sm rounded-2xl p-6 shadow-lg 
                           border-2 border-accent-primary/30 hover:border-accent-primary 
                           hover:scale-[1.02] transition-all duration-200 text-left group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-text-main mb-2 group-hover:opacity-80 transition-colors duration-300">
                      {chat.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted transition-colors duration-300">
                      <div className="flex items-center gap-1">
                        <Clock size={16} />
                        <span>{chat.date} at {chat.time}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageSquare size={16} />
                        <span>{chat.messageCount} messages</span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="w-10 h-10 rounded-full bg-bubble-ai flex items-center 
                                    justify-center text-white font-bold shadow-md transition-colors duration-300">
                      C
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Empty State */}
          {savedChats.length === 0 && (
            <div className="text-center py-16">
              <div className="bg-bg-container backdrop-blur-sm rounded-3xl p-12 shadow-lg border-2 border-accent-primary/30 transition-all duration-300">
                <MessageSquare size={64} className="mx-auto text-text-main opacity-30 mb-4 transition-colors duration-300" />
                <p className="text-2xl font-bold text-text-main mb-2 transition-colors duration-300">
                  No saved chats yet
                </p>
                <p className="text-text-muted transition-colors duration-300">
                  Start a conversation with cheeky and your chat history will appear here
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
