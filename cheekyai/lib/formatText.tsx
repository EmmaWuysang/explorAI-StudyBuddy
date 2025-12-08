/**
 * Text Formatting Utilities
 * Converts markdown-style text to formatted React elements
 * Supports: *bold*, _italic_, ~underline~
 */

import React from 'react';

interface TextSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

/**
 * Parses text with markdown-style formatting
 * *text* = bold
 * _text_ = italic
 * ~text~ = underline
 * Can combine: *_bold italic_* or *~bold underline~*
 * 
 * Enhanced to handle Cheeky's sassy formatting!
 */
export function parseFormattedText(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let currentIndex = 0;
  
  // Process text character by character to handle nested and overlapping formats
  while (currentIndex < text.length) {
    // Check for formatting markers
    const char = text[currentIndex];
    
    // Look for bold: *text*
    if (char === '*') {
      const endIndex = text.indexOf('*', currentIndex + 1);
      if (endIndex !== -1 && endIndex > currentIndex + 1) {
        const content = text.slice(currentIndex + 1, endIndex);
        segments.push({
          text: content,
          bold: true,
        });
        currentIndex = endIndex + 1;
        continue;
      }
    }
    
    // Look for italic: _text_
    if (char === '_') {
      const endIndex = text.indexOf('_', currentIndex + 1);
      if (endIndex !== -1 && endIndex > currentIndex + 1) {
        const content = text.slice(currentIndex + 1, endIndex);
        segments.push({
          text: content,
          italic: true,
        });
        currentIndex = endIndex + 1;
        continue;
      }
    }
    
    // Look for underline: ~text~
    if (char === '~') {
      const endIndex = text.indexOf('~', currentIndex + 1);
      if (endIndex !== -1 && endIndex > currentIndex + 1) {
        const content = text.slice(currentIndex + 1, endIndex);
        segments.push({
          text: content,
          underline: true,
        });
        currentIndex = endIndex + 1;
        continue;
      }
    }
    
    // If no formatting found, collect plain text until next marker
    let plainText = char;
    currentIndex++;
    while (currentIndex < text.length && !['*', '_', '~'].includes(text[currentIndex])) {
      plainText += text[currentIndex];
      currentIndex++;
    }
    
    segments.push({
      text: plainText,
    });
  }
  
  // If no segments were created, return the whole text
  if (segments.length === 0) {
    segments.push({ text });
  }
  
  return segments;
}

/**
 * Renders formatted text segments as React elements
 * Enhanced with extra styling for Cheeky's sassy personality!
 */
export function renderFormattedText(text: string): React.ReactNode {
  const segments = parseFormattedText(text);
  
  return segments.map((segment, index) => {
    const classNames: string[] = [];
    const styles: React.CSSProperties = {};
    
    // Bold text gets extra emphasis for sass!
    if (segment.bold) {
      classNames.push('font-bold', 'text-accent-secondary');
    }
    
    // Italic text for that sarcastic tone - darker amber/yellow
    if (segment.italic) {
      classNames.push('italic');
      styles.color = '#b58900'; // Dark amber/mustard yellow for sass
    }
    
    // Underline for extra dramatic emphasis
    if (segment.underline) {
      classNames.push('underline', 'decoration-wavy');
      styles.textDecorationColor = '#b58900';
    }
    
    if (classNames.length === 0 && Object.keys(styles).length === 0) {
      return <span key={index}>{segment.text}</span>;
    }
    
    return (
      <span 
        key={index} 
        className={classNames.join(' ')}
        style={Object.keys(styles).length > 0 ? styles : undefined}
      >
        {segment.text}
      </span>
    );
  });
}

/**
 * Inserts formatting markers around selected text
 */
export function insertFormatting(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  format: 'bold' | 'italic' | 'underline'
): { newText: string; newCursorPos: number } {
  const marker = format === 'bold' ? '*' : format === 'italic' ? '_' : '~';
  const selectedText = text.slice(selectionStart, selectionEnd);
  
  if (!selectedText) {
    // If no selection, insert markers with cursor between them
    const newText = 
      text.slice(0, selectionStart) + 
      marker + marker + 
      text.slice(selectionEnd);
    return {
      newText,
      newCursorPos: selectionStart + 1,
    };
  }
  
  // Wrap selected text with markers
  const newText = 
    text.slice(0, selectionStart) + 
    marker + selectedText + marker + 
    text.slice(selectionEnd);
    
  return {
    newText,
    newCursorPos: selectionEnd + 2,
  };
}

