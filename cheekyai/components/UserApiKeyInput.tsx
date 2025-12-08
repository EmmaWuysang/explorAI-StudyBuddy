'use client';

import { useState } from 'react';
import { Lock, Check, AlertCircle, Eye, EyeOff } from 'lucide-react';

/**
 * UserApiKeyInput Component
 * 
 * Secure client component for collecting and storing the user's AI API key.
 * The key is sent to the server and NEVER stored on the client.
 * 
 * Features:
 * - Secure password-style input
 * - Toggle visibility
 * - Loading states
 * - Success/Error feedback
 * - Responsive design matching the cheeky.ai theme
 */

interface ApiKeyInputProps {
  onKeySaved?: () => void;
}

export default function UserApiKeyInput({ onKeySaved }: ApiKeyInputProps) {
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!apiKey || apiKey.trim().length < 10) {
      setStatus('error');
      setErrorMessage('Please enter a valid API key');
      return;
    }

    setIsLoading(true);
    setStatus('idle');
    setErrorMessage('');

    try {
      // Send API key to server for secure storage
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ apiKey: apiKey.trim() }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus('success');
        setApiKey(''); // Clear the input for security
        
        // Call success callback if provided
        if (onKeySaved) {
          setTimeout(onKeySaved, 1500);
        }
      } else {
        setStatus('error');
        setErrorMessage(data.message || 'Failed to save API key. Please try again.');
      }
    } catch (error) {
      console.error('Error saving API key:', error);
      setStatus('error');
      setErrorMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-bg-container backdrop-blur-sm rounded-3xl shadow-lg p-6 border-2 border-accent-primary/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 rounded-full bg-accent-primary/20 transition-colors duration-300">
          <Lock className="text-accent-primary transition-colors duration-300" size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-text-main transition-colors duration-300">
            AI API Key Setup
          </h2>
          <p className="text-sm text-text-muted transition-colors duration-300">
            Your key is stored securely on the server
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* API Key Input */}
        <div className="relative">
          <label 
            htmlFor="api-key" 
            className="block text-sm font-semibold text-text-main mb-2 transition-colors duration-300"
          >
            Enter Your API Key
          </label>
          <div className="relative">
            <input
              id="api-key"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              disabled={isLoading || status === 'success'}
              className="w-full bg-input-bg rounded-xl px-4 py-3 pr-12 text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent-secondary shadow-md font-mono text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            
            {/* Toggle Visibility Button */}
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              disabled={isLoading || status === 'success'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main transition-colors duration-200 disabled:opacity-50"
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Status Messages */}
        {status === 'success' && (
          <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-xl transition-all duration-300">
            <Check className="text-green-500 flex-shrink-0" size={20} />
            <p className="text-sm text-green-500 font-medium">
              API key saved securely! You're ready to chat with Cheeky.
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl transition-all duration-300">
            <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
            <p className="text-sm text-red-500 font-medium">
              {errorMessage}
            </p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || status === 'success'}
          className="w-full bg-accent-primary hover:bg-accent-secondary text-text-main font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-text-main/30 border-t-text-main rounded-full animate-spin" />
              <span>Securing your key...</span>
            </>
          ) : status === 'success' ? (
            <>
              <Check size={20} />
              <span>Key Saved Successfully</span>
            </>
          ) : (
            <>
              <Lock size={20} className="group-hover:scale-110 transition-transform" />
              <span>Save Key Securely</span>
            </>
          )}
        </button>
      </form>

      {/* Security Info */}
      <div className="mt-4 p-3 bg-accent-primary/5 rounded-xl border border-accent-primary/20 transition-all duration-300">
        <p className="text-xs text-text-muted transition-colors duration-300">
          🔒 <span className="font-semibold">Security Note:</span> Your API key is encrypted 
          and stored securely on the server. It will never be exposed to the browser or client-side code.
        </p>
      </div>
    </div>
  );
}

