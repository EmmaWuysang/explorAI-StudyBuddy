'use client';

import { useState } from 'react';
import Calendar from './Calendar';
import AccountabilityWidget from './AccountabilityWidget';
import StudyToolsPanel from './StudyToolsPanel';

type SidebarView = 'calendar' | 'tools' | 'accountability';

interface SidebarProps {
  onFileProcessed?: (message: string) => void;
}

export default function Sidebar({ onFileProcessed }: SidebarProps) {
  const [activeView, setActiveView] = useState<SidebarView>('calendar');

  return (
    <div className="space-y-4">
      {/* View Toggle Buttons */}
      <div className="bg-bg-container backdrop-blur-sm rounded-2xl shadow-lg p-2 flex gap-2 border-2 border-accent-primary/30 transition-all duration-300">
        <button
          onClick={() => setActiveView('calendar')}
          className={`flex-1 px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
            activeView === 'calendar'
              ? 'bg-accent-primary text-text-main shadow-md'
              : 'text-text-main hover:bg-accent-primary/20'
          }`}
        >
          Calendar
        </button>
        <button
          onClick={() => setActiveView('accountability')}
          className={`flex-1 px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
            activeView === 'accountability'
              ? 'bg-accent-primary text-text-main shadow-md'
              : 'text-text-main hover:bg-accent-primary/20'
          }`}
        >
          Streaks
        </button>
        <button
          onClick={() => setActiveView('tools')}
          className={`flex-1 px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
            activeView === 'tools'
              ? 'bg-accent-primary text-text-main shadow-md'
              : 'text-text-main hover:bg-accent-primary/20'
          }`}
        >
          Tools
        </button>
      </div>

      {/* Content Area */}
      <div className="transition-all duration-300">
        {activeView === 'calendar' && <Calendar />}
        {activeView === 'accountability' && <AccountabilityWidget />}
        {activeView === 'tools' && <StudyToolsPanel />}
      </div>
    </div>
  );
}