'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { Palette, Check } from 'lucide-react';
import { useTheme, themes, type ThemeName } from '@/contexts/ThemeContext';

export default function MoodsPage() {
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false);
  const { currentTheme, setTheme } = useTheme();

  const handleThemeSelect = (themeName: ThemeName) => {
    setTheme(themeName);
  };

  const themeEntries: [ThemeName, typeof themes[ThemeName]][] = [
    ['default', themes.default],
    ['academic', themes.academic],
    ['evening', themes.evening],
  ];

  return (
    <div className="min-h-screen bg-bg-main flex flex-col transition-colors duration-300">
      {/* Header */}
      <Header 
        isCalendarMinimized={isSidebarMinimized}
        onToggleCalendar={() => setIsSidebarMinimized(!isSidebarMinimized)}
      />

      {/* Main Content */}
      <div className="flex-1 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-text-main mb-2 flex items-center gap-3 transition-colors duration-300">
              <Palette size={40} />
              Select Your Mood
            </h1>
            <p className="text-text-muted text-lg transition-colors duration-300">
              Choose a color scheme that matches your study vibe
            </p>
          </div>

          {/* Theme Options Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            {themeEntries.map(([themeName, theme]) => {
              const isActive = currentTheme === themeName;
              const isDark = themeName === 'evening';
              
              return (
                <button
                  key={themeName}
                  onClick={() => handleThemeSelect(themeName)}
                  className={`relative rounded-2xl p-6 shadow-lg 
                             border-4 transition-all duration-200 hover:scale-105 text-left
                             ${isDark ? 'bg-[#2a2a3e]' : 'bg-bg-container backdrop-blur-sm'}
                             ${isActive 
                               ? `border-[${theme.accentPrimary}] ring-4` 
                               : 'border-transparent'}`}
                  style={{
                    borderColor: isActive ? theme.accentPrimary : 'transparent',
                    ...(isActive && { boxShadow: `0 0 0 4px ${theme.accentPrimary}33` })
                  }}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <div 
                      className="absolute top-4 right-4 w-8 h-8 rounded-full 
                                  flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: theme.accentPrimary }}
                    >
                      <Check size={20} style={{ color: isDark ? theme.background : theme.textMain }} />
                    </div>
                  )}
                  
                  {/* Theme Name */}
                  <h3 
                    className="text-2xl font-bold mb-4"
                    style={{ color: theme.textMain }}
                  >
                    {theme.name}
                  </h3>
                  
                  {/* Description */}
                  <p 
                    className="mb-4 text-sm"
                    style={{ color: theme.textMain, opacity: 0.7 }}
                  >
                    {themeName === 'default' && 'The classic warm palette. Perfect for daytime studying with personality!'}
                    {themeName === 'academic' && 'Calm blues and crisp whites for serious study sessions. Professional and focused.'}
                    {themeName === 'evening' && 'Dark mode for late-night study sessions. Easy on the eyes, great for focus.'}
                  </p>
                  
                  {/* Color Preview Grid */}
                  <div className="space-y-2 mb-4">
                    <div className="flex gap-2">
                      <div 
                        className="flex-1 h-12 rounded-lg shadow-sm border"
                        style={{ 
                          backgroundColor: theme.background,
                          borderColor: isDark ? '#444' : '#ddd'
                        }}
                      />
                      <div 
                        className="flex-1 h-12 rounded-lg shadow-sm"
                        style={{ backgroundColor: theme.accentPrimary }}
                      />
                    </div>
                    <div className="flex gap-2">
                      <div 
                        className="flex-1 h-12 rounded-lg shadow-sm"
                        style={{ backgroundColor: theme.bubbleAi }}
                      />
                      <div 
                        className="flex-1 h-12 rounded-lg shadow-sm"
                        style={{ backgroundColor: theme.bubbleUser }}
                      />
                    </div>
                  </div>
                  
                  {/* Sample Text Preview */}
                  <div 
                    className="p-3 rounded-lg border"
                    style={{ 
                      backgroundColor: theme.background,
                      borderColor: isDark ? '#444' : '#ddd'
                    }}
                  >
                    <p className="text-sm font-medium" style={{ color: theme.textMain }}>
                      Sample text preview
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Current Selection Info */}
          <div className="mt-8 bg-bg-container backdrop-blur-sm rounded-2xl p-6 shadow-lg 
                          border-2 border-accent-primary/30 transition-all duration-300">
            <p className="text-text-main font-semibold text-center transition-colors duration-300">
              Currently using: <span className="font-bold">{themes[currentTheme].name}</span>
            </p>
            <p className="text-text-muted text-sm text-center mt-2 transition-colors duration-300">
              Your mood preference is saved and will persist across sessions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
