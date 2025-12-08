'use client';

import { Bold, Italic, Underline, Type } from 'lucide-react';
import { useState } from 'react';

interface FormattingToolbarProps {
  onFormat: (format: 'bold' | 'italic' | 'underline') => void;
  onFontChange?: (font: string) => void;
}

export default function FormattingToolbar({ onFormat, onFontChange }: FormattingToolbarProps) {
  const [showFontMenu, setShowFontMenu] = useState(false);
  
  const fonts = [
    { name: 'Default', value: 'font-sans' },
    { name: 'Serif', value: 'font-serif' },
    { name: 'Mono', value: 'font-mono' },
  ];

  return (
    <div className="flex items-center gap-1 mb-2">
      {/* Formatting Buttons */}
      <div className="flex items-center gap-1 bg-input-bg rounded-xl p-1 shadow-md border border-accent-primary/20 transition-all duration-300">
        <button
          type="button"
          onClick={() => onFormat('bold')}
          className="p-2 rounded-lg hover:bg-accent-primary/40 text-text-main transition-all duration-200 group"
          title="Bold (*text*)"
          aria-label="Bold"
        >
          <Bold size={18} className="group-hover:scale-110 transition-transform" />
        </button>
        
        <button
          type="button"
          onClick={() => onFormat('italic')}
          className="p-2 rounded-lg hover:bg-accent-primary/40 text-text-main transition-all duration-200 group"
          title="Italic (_text_)"
          aria-label="Italic"
        >
          <Italic size={18} className="group-hover:scale-110 transition-transform" />
        </button>
        
        <button
          type="button"
          onClick={() => onFormat('underline')}
          className="p-2 rounded-lg hover:bg-accent-primary/40 text-text-main transition-all duration-200 group"
          title="Underline (~text~)"
          aria-label="Underline"
        >
          <Underline size={18} className="group-hover:scale-110 transition-transform" />
        </button>

        {/* Font Selector */}
        {onFontChange && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowFontMenu(!showFontMenu)}
              className="p-2 rounded-lg hover:bg-accent-primary/40 text-text-main transition-all duration-200 group"
              title="Change Font"
              aria-label="Font options"
            >
              <Type size={18} className="group-hover:scale-110 transition-transform" />
            </button>
            
            {showFontMenu && (
              <div className="absolute bottom-full left-0 mb-2 bg-bg-container border border-accent-primary/30 rounded-lg shadow-lg overflow-hidden z-10">
                {fonts.map((font) => (
                  <button
                    key={font.value}
                    type="button"
                    onClick={() => {
                      onFontChange(font.value);
                      setShowFontMenu(false);
                    }}
                    className={`block w-full px-4 py-2 text-left text-text-main hover:bg-accent-primary/40 transition-colors ${font.value}`}
                  >
                    {font.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Helper Text */}
      <div className="ml-2 text-xs text-text-main/60 transition-colors duration-300">
        <span className="hidden sm:inline">Use *bold*, _italic_, ~underline~</span>
      </div>
    </div>
  );
}

