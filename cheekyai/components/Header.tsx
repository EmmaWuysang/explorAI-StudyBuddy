'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, Minimize2, Maximize2, Key } from 'lucide-react';

interface HeaderProps {
  isCalendarMinimized: boolean;
  onToggleCalendar: () => void;
}

export default function Header({ isCalendarMinimized, onToggleCalendar }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Saved Chats', href: '/saved-chats' },
    { name: 'Study Goals', href: '/study-goals' },
    { name: 'Moods', href: '/moods' },
  ];

  return (
    <header className="w-full px-4 py-4 md:px-8">
      <nav className="bg-container backdrop-blur-sm rounded-[2rem] shadow-lg px-6 py-4 flex items-center justify-between border-2 border-accent-1/30 transition-all duration-300">
        {/* Left side: Hamburger Menu Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex flex-col gap-[6px] p-2 hover:opacity-70 transition-opacity"
            aria-label="Toggle menu"
          >
            <span className="w-8 h-1 bg-text rounded-full transition-colors duration-300"></span>
            <span className="w-8 h-1 bg-text rounded-full transition-colors duration-300"></span>
            <span className="w-8 h-1 bg-text rounded-full transition-colors duration-300"></span>
          </button>

          {/* Minimize/Maximize Button - Desktop only */}
          <button
            onClick={onToggleCalendar}
            className="hidden lg:flex items-center gap-2 px-4 py-2 text-text 
                       hover:scale-105 hover:shadow-md hover:bg-accent-1/20 
                       transition-all duration-200 rounded-lg font-medium"
            aria-label={isCalendarMinimized ? "Maximize calendar" : "Minimize calendar"}
          >
            {isCalendarMinimized ? (
              <>
                <Maximize2 size={20} />
                <span className="text-sm">Maximize</span>
              </>
            ) : (
              <>
                <Minimize2 size={20} />
                <span className="text-sm">Minimize</span>
              </>
            )}
          </button>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 flex-1 justify-center">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-text text-lg lg:text-xl font-semibold 
                         hover:scale-105 hover:shadow-md hover:bg-accent-1/20
                         transition-all duration-200 px-4 py-2 rounded-lg"
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Right side: API Key Setup Button */}
        <div className="flex items-center gap-2">
          <Link
            href="/api-setup"
            className="flex items-center gap-2 px-4 py-2 bg-accent-1/20 
                       hover:bg-accent-2/30 rounded-xl transition-all duration-200 
                       hover:scale-105 hover:shadow-md border border-accent-1/30
                       text-text font-medium group"
            aria-label="API Key Setup"
          >
            <Key size={18} className="group-hover:rotate-12 transition-transform duration-200" />
            <span className="hidden lg:inline text-sm">API Setup</span>
          </Link>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMenuOpen && (
          <div className="absolute top-20 left-4 right-4 bg-container backdrop-blur-sm rounded-2xl shadow-xl p-6 z-50 md:hidden border-2 border-accent-1/30 transition-all duration-300">
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="text-text text-lg font-semibold 
                             hover:scale-105 hover:bg-accent-1/20
                             transition-all duration-200 py-2 px-3 rounded-lg"
                >
                  {item.name}
                </Link>
              ))}
              
              {/* API Key Setup in mobile menu */}
              <Link
                href="/api-setup"
                onClick={() => setIsMenuOpen(false)}
                className="text-text text-lg font-semibold 
                           hover:scale-105 hover:bg-accent-1/20
                           transition-all duration-200 py-2 px-3 rounded-lg
                           flex items-center gap-2"
              >
                <Key size={20} />
                <span>API Key Setup</span>
              </Link>
              
              {/* Minimize/Maximize in mobile menu */}
              <button
                onClick={() => {
                  onToggleCalendar();
                  setIsMenuOpen(false);
                }}
                className="text-text text-lg font-semibold text-left py-2 px-3
                           hover:scale-105 hover:bg-accent-1/20
                           transition-all duration-200 flex items-center gap-2 rounded-lg"
              >
                {isCalendarMinimized ? (
                  <>
                    <Maximize2 size={20} />
                    <span>Maximize Calendar</span>
                  </>
                ) : (
                  <>
                    <Minimize2 size={20} />
                    <span>Minimize Calendar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
