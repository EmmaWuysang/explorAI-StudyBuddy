'use client';

import { useEffect } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  // Trigger completion after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-bg-main flex flex-col items-center justify-center px-4 transition-colors duration-300">
      <div className="text-center space-y-12">
        {/* Title */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-text-main transition-colors duration-300 leading-tight">
          cheeky : your sassy ai
          <br />
          study companion
        </h1>

        {/* Multicolor Cycling Spinner */}
        <div className="flex justify-center">
          <div className="relative w-32 h-32">
            {/* Main spinner with color-cycling animation */}
            <div className="multicolor-spinner absolute inset-0 rounded-full border-8 border-transparent" />
            
            {/* Optional: Inner glow effect */}
            <div className="absolute inset-4 rounded-full bg-gradient-to-br from-transparent via-transparent to-transparent opacity-20" />
          </div>
        </div>

        {/* Optional: Subtle loading text */}
        <p className="text-lg text-text-main opacity-70 transition-colors duration-300 animate-pulse">
          Preparing your study session...
        </p>
      </div>

      {/* CSS Keyframe Animation for Color Cycling */}
      <style jsx>{`
        @keyframes colorCycle {
          0% {
            border-top-color: var(--color-accent-primary);
            border-right-color: var(--color-accent-primary);
            border-bottom-color: transparent;
            border-left-color: transparent;
          }
          25% {
            border-top-color: var(--color-accent-secondary);
            border-right-color: var(--color-accent-secondary);
            border-bottom-color: transparent;
            border-left-color: transparent;
          }
          50% {
            border-top-color: var(--color-bubble-user);
            border-right-color: var(--color-bubble-user);
            border-bottom-color: transparent;
            border-left-color: transparent;
          }
          75% {
            border-top-color: var(--color-bubble-ai);
            border-right-color: var(--color-bubble-ai);
            border-bottom-color: transparent;
            border-left-color: transparent;
          }
          100% {
            border-top-color: var(--color-accent-primary);
            border-right-color: var(--color-accent-primary);
            border-bottom-color: transparent;
            border-left-color: transparent;
          }
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .multicolor-spinner {
          animation: 
            spin 1.5s linear infinite,
            colorCycle 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}