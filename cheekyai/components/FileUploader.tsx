'use client';

import { useState, useRef } from 'react';
import { Upload, File, X } from 'lucide-react';

interface FileUploaderProps {
  onFileProcessed: (message: string) => void;
}

export default function FileUploader({ onFileProcessed }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sassyMessages = [
    "File processed. Fine, I'll read this for you...",
    "Another PDF? How delightful. I'll add it to my reading list.",
    "Oh good, more homework. Just what I needed today.",
    "File uploaded. I suppose you expect me to understand this mess?",
    "Wonderful. Let's see what academic disaster you've brought me this time.",
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      processFiles(files);
    }
  };

  const processFiles = (files: File[]) => {
    const acceptedFiles = files.filter(file => 
      file.type === 'application/pdf' || 
      file.type.startsWith('audio/') || 
      file.type.startsWith('text/')
    );

    if (acceptedFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...acceptedFiles]);
      
      setTimeout(() => {
        const randomMessage = sassyMessages[Math.floor(Math.random() * sassyMessages.length)];
        onFileProcessed(randomMessage);
      }, 500);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {/* Drag and Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-accent-secondary bg-accent-primary/20'
            : 'border-accent-primary bg-white/50'
        }`}
      >
        <Upload className="w-12 h-12 mx-auto mb-4 text-text-main transition-colors duration-300" />
        <p className="text-text-main font-medium mb-2 transition-colors duration-300">
          Drag & Drop your files here
        </p>
        <p className="text-text-muted text-sm mb-4 transition-colors duration-300">
          Supports PDF, Audio, and Text files
        </p>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-6 py-2 bg-accent-primary text-text-main rounded-full 
                     hover:bg-accent-secondary hover:text-white transition-all duration-200 font-semibold shadow-md"
        >
          Browse Files
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,audio/*,text/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-text-main font-medium text-sm transition-colors duration-300">Uploaded Files:</p>
          {uploadedFiles.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between bg-bg-container rounded-lg p-3 border border-accent-primary/30 transition-all duration-300"
            >
              <div className="flex items-center gap-2">
                <File size={20} className="text-text-main transition-colors duration-300" />
                <span className="text-text-main text-sm truncate max-w-[200px] font-medium transition-colors duration-300">
                  {file.name}
                </span>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="text-text-main hover:text-accent-secondary transition-colors duration-300"
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}