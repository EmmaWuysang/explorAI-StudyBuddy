'use client';

import { useState, useEffect, useRef } from 'react';
import LandingPage from '@/components/LandingPage';
import LoadingScreen from '@/components/LoadingScreen';
import ChatInterface from '@/components/ChatInterface';

type FlowState = 'loading' | 'landing' | 'chat';

// Module-level flag to track if we've shown loading this browser session
// This gets reset on true page refresh but persists during client-side navigation
let hasShownLoadingInSession = false;

export default function Home() {
  const [flowState, setFlowState] = useState<FlowState | null>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;

      // Check if this is a true browser refresh/load
      if (!hasShownLoadingInSession) {
        // First load in this session - show loading screen
        hasShownLoadingInSession = true;
        setFlowState('loading');
      } else {
        // Client-side navigation to home - skip loading
        setFlowState('chat');
      }
    }
  }, []);

  // Handle loading screen completion
  const handleLoadingComplete = () => {
    const onboardingComplete = localStorage.getItem('onboardingComplete');
    
    if (onboardingComplete === 'true') {
      // Returning user - go to chat
      setFlowState('chat');
    } else {
      // First-time user - show landing page
      setFlowState('landing');
    }
  };

  // Handle "Start Studying" button from Landing Page
  const handleStartStudying = () => {
    localStorage.setItem('onboardingComplete', 'true');
    setFlowState('chat');
  };

  // Wait for state to be determined
  if (flowState === null) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center transition-colors duration-300">
        <div className="text-text-main text-xl font-semibold animate-pulse transition-colors duration-300">
          Loading...
        </div>
      </div>
    );
  }

  // Render based on flow state
  if (flowState === 'loading') {
    return <LoadingScreen onComplete={handleLoadingComplete} />;
  }

  if (flowState === 'landing') {
    return <LandingPage onStartStudying={handleStartStudying} />;
  }

  return <ChatInterface />;
}
