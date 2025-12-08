'use client';

import { useState, useEffect } from 'react';
import { Flame, Play, Square, TrendingUp } from 'lucide-react';

export default function AccountabilityWidget() {
  const [streak, setStreak] = useState(5);
  const [isStudying, setIsStudying] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [showSassyMessage, setShowSassyMessage] = useState(false);
  const [sassyMessage, setSassyMessage] = useState('');

  const sassyStreakMessages = [
    "Oh, so we're skipping today? Excellent.",
    "A break already? How ambitious of you.",
    "Giving up so soon? I'm not surprised.",
    "That was quick. Dedication at its finest.",
    "Barely got started and you're already done? Classic.",
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isStudying) {
      interval = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isStudying]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartSession = () => {
    setIsStudying(true);
    setSessionTime(0);
    setShowSassyMessage(false);
  };

  const handleStopSession = () => {
    setIsStudying(false);
    
    // Show sassy message if session was less than 5 minutes
    if (sessionTime < 300) {
      const randomMessage = sassyStreakMessages[Math.floor(Math.random() * sassyStreakMessages.length)];
      setSassyMessage(randomMessage);
      setShowSassyMessage(true);
      
      // Hide message after 5 seconds
      setTimeout(() => {
        setShowSassyMessage(false);
      }, 5000);
    }
  };

  const handleBreakStreak = () => {
    setStreak(0);
    setSassyMessage("Streak broken. Hope that break was worth it.");
    setShowSassyMessage(true);
    
    setTimeout(() => {
      setShowSassyMessage(false);
    }, 5000);
  };

  return (
    <div className="bg-bg-container backdrop-blur-sm rounded-3xl shadow-lg p-6 space-y-4 border-2 border-accent-primary/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp className="text-accent-secondary transition-colors duration-300" size={24} />
        <h2 className="text-text-main text-2xl font-bold transition-colors duration-300">Accountability</h2>
      </div>

      {/* Streak Counter */}
      <div className="bg-gradient-to-br from-accent-secondary to-red-600 rounded-2xl p-6 text-center shadow-md transition-colors duration-300">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Flame className="text-white" size={32} />
          <span className="text-5xl font-bold text-white">{streak}</span>
        </div>
        <p className="text-white font-semibold text-lg">Day Streak</p>
        <button
          onClick={handleBreakStreak}
          className="mt-3 text-xs text-white/70 hover:text-white underline"
        >
          (Reset streak - I dare you)
        </button>
      </div>

      {/* Session Timer */}
      <div className="bg-input-bg rounded-2xl p-4 text-center border border-accent-primary/50 transition-all duration-300">
        <p className="text-text-main font-semibold text-sm mb-2 transition-colors duration-300">
          Current Session
        </p>
        <div className="text-4xl font-bold text-text-main mb-4 transition-colors duration-300">
          {formatTime(sessionTime)}
        </div>

        {/* Session Controls */}
        {!isStudying ? (
          <button
            onClick={handleStartSession}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 
                       bg-green-600 text-white rounded-full font-semibold
                       hover:bg-green-700 hover:scale-105 transition-all duration-200 
                       shadow-md"
          >
            <Play size={20} fill="white" />
            <span>Start Study Session</span>
          </button>
        ) : (
          <button
            onClick={handleStopSession}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 
                       bg-red-600 text-white rounded-full font-semibold
                       hover:bg-red-700 hover:scale-105 transition-all duration-200 
                       shadow-md"
          >
            <Square size={20} fill="white" />
            <span>End Study Session</span>
          </button>
        )}
      </div>

      {/* Sassy Message Display */}
      {showSassyMessage && (
        <div className="bg-bubble-ai rounded-xl p-4 animate-pulse border-2 border-text-main transition-all duration-300">
          <p className="text-text-main font-semibold text-center italic transition-colors duration-300">
            "{sassyMessage}"
          </p>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="bg-white/60 rounded-xl p-3 text-center border border-accent-primary/30 transition-all duration-300">
          <p className="text-2xl font-bold text-text-main transition-colors duration-300">42</p>
          <p className="text-xs text-text-muted font-medium transition-colors duration-300">Hours This Week</p>
        </div>
        <div className="bg-white/60 rounded-xl p-3 text-center border border-accent-primary/30 transition-all duration-300">
          <p className="text-2xl font-bold text-text-main transition-colors duration-300">18</p>
          <p className="text-xs text-text-muted font-medium transition-colors duration-300">Topics Mastered</p>
        </div>
      </div>
    </div>
  );
}