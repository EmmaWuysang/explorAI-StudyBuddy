import { renderFormattedText } from '@/lib/formatText';

interface MessageBubbleProps {
  message: string;
  isUser: boolean;
  sender?: string;
  fontClass?: string;
}

export default function MessageBubble({ message, isUser, sender, fontClass = 'font-sans' }: MessageBubbleProps) {
  return (
    <div className={`flex items-start gap-3 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`w-12 h-12 rounded-full flex-shrink-0 shadow-md flex items-center justify-center font-bold text-white transition-colors duration-300 ${
        isUser ? 'bg-text-main' : 'bg-bubble-ai'
      }`}>
        {isUser ? 'U' : 'C'}
      </div>
      
      {/* Message Bubble */}
      <div className="flex flex-col gap-1 max-w-[70%]">
        {!isUser && sender && (
          <span className="text-xs text-text-main font-semibold ml-2 transition-colors duration-300">
            {sender}
          </span>
        )}
        <div className={`px-6 py-4 rounded-3xl shadow-lg transition-all duration-300 ${
          isUser
            ? 'bg-bubble-user rounded-tr-md'
            : 'bg-bubble-ai rounded-tl-md border-2 border-text-main/30'
        }`}>
          <div className={`text-base font-medium text-text-main transition-colors duration-300 ${fontClass}`}>
            {renderFormattedText(message)}
          </div>
        </div>
      </div>
    </div>
  );
}