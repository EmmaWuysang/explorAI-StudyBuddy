'use client';

/**
 * UserChatBubble Component
 * 
 * Companion to AIChatBubble - demonstrates user message styling
 * Uses the same CSS variable approach for consistency
 */

interface UserChatBubbleProps {
  message: string;
}

export default function UserChatBubble({ message }: UserChatBubbleProps) {
  return (
    <div className="flex items-start gap-3 mb-4 flex-row-reverse">
      {/* User Avatar - Uses accent color for distinction */}
      <div className="w-12 h-12 rounded-full flex-shrink-0 shadow-md flex items-center justify-center font-bold text-white transition-colors duration-300" 
           style={{ backgroundColor: 'var(--color-text-main)' }}>
        U
      </div>
      
      {/* Message Bubble - Uses custom utility class */}
      <div className="flex flex-col gap-1 max-w-[70%]">
        <div className="px-6 py-4 rounded-3xl rounded-tr-md shadow-lg bg-user-bubble transition-all duration-300">
          <p className="text-base font-medium text-text transition-colors duration-300">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * KEY DIFFERENCES FROM AI BUBBLE:
 * ================================
 * 
 * 1. Layout: flex-row-reverse (messages on right)
 * 2. Avatar Color: Uses --color-text-main (inline style for variety)
 * 3. Bubble Color: bg-user-bubble utility class
 * 4. No sender label (users know it's them)
 * 5. Rounded corner: rounded-tr-md instead of rounded-tl-md
 * 
 * Both bubbles:
 * - Use CSS variables for colors
 * - Have smooth transitions (duration-300)
 * - Respond instantly to theme changes
 * - Maintain consistent spacing and sizing
 */

