'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

// Define theme palettes
const themes = {
  default: {
    name: 'Cheeky & Bright',
    background: '#f9f0dc',
    containerBg: 'rgba(255, 255, 255, 0.8)',
    inputBg: 'rgba(255, 215, 125, 0.3)',
    accentPrimary: '#ffd87d',
    accentSecondary: '#c74f46',
    bubbleAi: '#feb2c1',
    bubbleUser: '#abcbd8',
    textMain: '#c74f46',
    textMuted: 'rgba(199, 79, 70, 0.6)',
  },
  academic: {
    name: 'Academic Focus',
    background: '#f0f8ff', // Alice Blue
    containerBg: 'rgba(255, 255, 255, 0.9)',
    inputBg: 'rgba(70, 130, 180, 0.15)',
    accentPrimary: '#4682b4', // Steel Blue
    accentSecondary: '#2c5f8d',
    bubbleAi: '#e0f7fa', // Light Cyan
    bubbleUser: '#add8e6', // Light Blue
    textMain: '#1a3a52', // Dark Blue Gray
    textMuted: 'rgba(26, 58, 82, 0.6)',
  },
  evening: {
    name: 'Evening Study',
    background: '#1a1a2e', // Dark Navy
    containerBg: 'rgba(42, 42, 62, 0.85)',
    inputBg: 'rgba(255, 199, 119, 0.15)',
    accentPrimary: '#ffc777', // Soft Orange
    accentSecondary: '#ff9a56',
    bubbleAi: '#5b597c', // Muted Indigo
    bubbleUser: '#403d52', // Muted Gray
    textMain: '#e9e4f5', // Off-White
    textMuted: 'rgba(233, 228, 245, 0.6)',
  },
};

type ThemeName = keyof typeof themes;

interface ThemeContextType {
  currentTheme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  themeColors: typeof themes[ThemeName];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Helper function to apply theme CSS variables to document
function applyThemeToDocument(themeName: ThemeName) {
  const theme = themes[themeName];
  const root = document.documentElement;

  // Apply ALL theme variables to root element
  root.style.setProperty('--color-background-main', theme.background);
  root.style.setProperty('--color-container-bg', theme.containerBg);
  root.style.setProperty('--color-input-background', theme.inputBg);
  root.style.setProperty('--color-accent-primary', theme.accentPrimary);
  root.style.setProperty('--color-accent-secondary', theme.accentSecondary);
  root.style.setProperty('--color-bubble-ai', theme.bubbleAi);
  root.style.setProperty('--color-bubble-user', theme.bubbleUser);
  root.style.setProperty('--color-text-main', theme.textMain);
  root.style.setProperty('--color-text-muted', theme.textMuted);
  
  console.log(`✅ Theme applied: ${theme.name}`, {
    background: theme.background,
    text: theme.textMain,
    accentPrimary: theme.accentPrimary,
  });
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(() => {
    // Initialize theme from localStorage BEFORE first render
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('selectedTheme') as ThemeName;
      if (savedTheme && themes[savedTheme]) {
        // Apply theme immediately to prevent flash
        applyThemeToDocument(savedTheme);
        return savedTheme;
      }
    }
    return 'default';
  });

  const [mounted, setMounted] = useState(false);

  // Apply default theme on mount if not already applied
  useEffect(() => {
    setMounted(true);
    
    // Apply theme immediately on mount if it wasn't applied during initialization
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('selectedTheme') as ThemeName;
      if (!savedTheme) {
        // No saved theme, apply default
        applyThemeToDocument('default');
      }
    }
  }, []);

  // Apply theme whenever it changes
  useEffect(() => {
    if (!mounted) return;
    applyThemeToDocument(currentTheme);
  }, [currentTheme, mounted]);

  const setTheme = (themeName: ThemeName) => {
    if (!themes[themeName]) {
      console.error(`Theme "${themeName}" not found`);
      return;
    }

    // Update state
    setCurrentTheme(themeName);
    
    // Save to localStorage immediately
    localStorage.setItem('selectedTheme', themeName);
    
    // Apply theme immediately
    applyThemeToDocument(themeName);
    
    console.log(`Theme changed to: ${themes[themeName].name}`);
  };

  return (
    <ThemeContext.Provider 
      value={{ 
        currentTheme, 
        setTheme,
        themeColors: themes[currentTheme]
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

export { themes };
export type { ThemeName };
