'use client';

import { useState } from 'react';
import { BookOpen, FileText, Sparkles } from 'lucide-react';

interface StudyToolsPanelProps {
  onGenerateDeck?: (notes: string) => void;
  onGenerateExam?: (notes: string) => void;
}

export default function StudyToolsPanel({ onGenerateDeck, onGenerateExam }: StudyToolsPanelProps) {
  const [notes, setNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateDeck = () => {
    if (!notes.trim()) {
      alert("Oh, you want me to generate flashcards from *nothing*? Brilliant.");
      return;
    }
    
    setIsGenerating(true);
    
    setTimeout(() => {
      setIsGenerating(false);
      if (onGenerateDeck) {
        onGenerateDeck(notes);
      }
      alert("Flashcards generated. Try not to forget them in 5 minutes.");
    }, 1500);
  };

  const handleGenerateExam = () => {
    if (!notes.trim()) {
      alert("I can't create an exam from thin air. Though that might be easier than what you're studying.");
      return;
    }
    
    setIsGenerating(true);
    
    setTimeout(() => {
      setIsGenerating(false);
      if (onGenerateExam) {
        onGenerateExam(notes);
      }
      alert("Practice exam ready. Don't worry, it's only *slightly* harder than the real thing.");
    }, 1500);
  };

  return (
    <div className="bg-bg-container backdrop-blur-sm rounded-3xl shadow-lg p-6 space-y-4 border-2 border-accent-primary/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-accent-secondary transition-colors duration-300" size={24} />
        <h2 className="text-text-main text-2xl font-bold transition-colors duration-300">Study Tools</h2>
      </div>

      {/* Notes Input */}
      <div className="space-y-2">
        <label className="text-text-main font-semibold text-sm transition-colors duration-300">
          Paste Your Notes:
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste your notes here... and yes, I'll actually read them."
          className="w-full h-40 p-4 bg-input-bg rounded-xl text-text-main 
                     placeholder-text-muted focus:outline-none focus:ring-2 
                     focus:ring-accent-secondary resize-none border border-accent-primary/30 font-medium transition-all duration-300"
        />
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={handleGenerateDeck}
          disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 
                     bg-accent-primary text-text-main rounded-full font-bold
                     hover:bg-accent-secondary hover:text-white hover:scale-105 transition-all duration-200 
                     shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <BookOpen size={20} />
          <span>Turn Notes into Study Deck</span>
        </button>

        <button
          onClick={handleGenerateExam}
          disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 
                     bg-bubble-user text-text-main rounded-full font-bold
                     hover:bg-accent-secondary hover:text-white hover:scale-105 transition-all duration-200 
                     shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FileText size={20} />
          <span>Generate Practice Exam</span>
        </button>
      </div>

      {isGenerating && (
        <div className="flex items-center justify-center gap-2 text-text-main text-sm transition-colors duration-300">
          <div className="w-4 h-4 border-2 border-accent-secondary border-t-transparent rounded-full animate-spin transition-colors duration-300"></div>
          <span className="font-medium">Processing... patience is a virtue.</span>
        </div>
      )}
    </div>
  );
}