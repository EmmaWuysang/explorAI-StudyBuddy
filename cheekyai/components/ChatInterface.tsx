'use client';

import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import Chat from '@/components/Chat';
import Footer from '@/components/Footer';
import { useState } from 'react';

export default function ChatInterface() {
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false);

  return (
    <div className="min-h-screen bg-bg-main flex flex-col transition-colors duration-300">
      {/* Header */}
      <Header 
        isCalendarMinimized={isSidebarMinimized}
        onToggleCalendar={() => setIsSidebarMinimized(!isSidebarMinimized)}
      />

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className={`grid gap-6 lg:gap-8 transition-all duration-300 ${
            isSidebarMinimized 
              ? 'grid-cols-1' 
              : 'grid-cols-1 lg:grid-cols-[400px_1fr]'
          }`}>
            {/* Sidebar Section - conditionally rendered */}
            {!isSidebarMinimized && (
              <div className="flex justify-center lg:justify-start">
                <Sidebar />
              </div>
            )}

            {/* Chat Section */}
            <div className="flex flex-col">
              <Chat />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
