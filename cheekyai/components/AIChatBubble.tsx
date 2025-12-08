'use client';

/**
 * AIChatBubble Component
 * 
 * Demonstrates THREE ways to use CSS variables with Tailwind CSS v4:
 * 1. Custom utility classes (bg-ai-bubble, text-text)
 * 2. Inline styles with var()
 * 3. Arbitrary values with CSS variables
 * 
 * Choose the approach that fits your needs!
 */

interface AIChatBubbleProps {
  message: string;
  sender?: string;
}

export default function AIChatBubble({ message, sender = 'cheeky' }: AIChatBubbleProps) {
  return (
    <div className="flex items-start gap-3 mb-4">
      {/* 
        APPROACH 1: Custom Utility Classes (Recommended)
        Defined in globals.css @layer utilities
      */}
      <div className="w-12 h-12 rounded-full flex-shrink-0 shadow-md flex items-center justify-center font-bold text-white bg-ai-bubble transition-colors duration-300">
        C
      </div>
      
      {/* Message Container */}
      <div className="flex flex-col gap-1 max-w-[70%]">
        {/* 
          APPROACH 2: Inline Styles with var()
          Most flexible for dynamic values
        */}
        <span 
          className="text-xs font-semibold ml-2 transition-colors duration-300" 
          style={{ color: 'var(--color-text-main)' }}
        >
          {sender}
        </span>
        
        {/* 
          APPROACH 1: Custom Utility Classes
          Clean, reusable, and semantic
        */}
        <div className="px-6 py-4 rounded-3xl rounded-tl-md shadow-lg border-2 bg-ai-bubble border-text/30 transition-all duration-300">
          <p className="text-base font-medium text-text transition-colors duration-300">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * USAGE EXAMPLES FOR ALL THREE APPROACHES:
 * 
 * APPROACH 1: Custom Utility Classes (Best for common patterns)
 * -------------------------------------------------------------
 * <div className="bg-ai-bubble text-text border-accent-1">
 *   Uses utility classes defined in globals.css
 * </div>
 * 
 * APPROACH 2: Inline Styles with var() (Best for dynamic/conditional)
 * --------------------------------------------------------------------
 * <div style={{
 *   backgroundColor: 'var(--color-bubble-ai)',
 *   color: 'var(--color-text-main)'
 * }}>
 *   Direct CSS variable usage
 * </div>
 * 
 * APPROACH 3: Arbitrary Values (For one-offs)
 * --------------------------------------------
 * <div className="bg-[--color-bg-main] text-[--color-text]">
 *   Tailwind v4 supports this syntax!
 * </div>
 * 
 * 
 * RECOMMENDED PATTERNS BY USE CASE:
 * ==================================
 * 
 * ✅ Chat Bubbles: Custom utilities (bg-ai-bubble, bg-user-bubble)
 * ✅ Backgrounds: Custom utilities (bg-bg-main) or inline styles
 * ✅ Text Colors: Custom utilities (text-text) or Tailwind built-ins
 * ✅ Borders: Custom utilities (border-accent-1) or inline styles
 * ✅ Hover States: Inline styles with onMouseEnter/Leave for dynamic colors
 * ✅ Conditional Colors: Inline styles with var() based on props
 * 
 * 
 * TAILWIND v4 COLOR UTILITIES AVAILABLE:
 * =======================================
 * - bg-bg-main         → background-color: var(--color-background-main)
 * - bg-accent-1        → background-color: var(--color-accent-primary)
 * - bg-accent-2        → background-color: var(--color-accent-secondary)
 * - bg-ai-bubble       → background-color: var(--color-bubble-ai)
 * - bg-user-bubble     → background-color: var(--color-bubble-user)
 * - text-text          → color: var(--color-text-main)
 * - border-accent-1    → border-color: var(--color-accent-primary)
 * - border-accent-2    → border-color: var(--color-accent-secondary)
 * - border-text        → border-color: var(--color-text-main)
 * 
 * All support hover:, focus:, and other state variants!
 * Example: hover:bg-accent-1 hover:text-text
 */

