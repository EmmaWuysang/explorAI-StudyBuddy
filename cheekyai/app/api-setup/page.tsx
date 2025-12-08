'use client';

import { useRouter } from 'next/navigation';
import UserApiKeyInput from '@/components/UserApiKeyInput';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ArrowLeft } from 'lucide-react';

/**
 * API Setup Page
 * 
 * This page allows users to securely configure their AI API key.
 * Once configured, they can start chatting with Cheeky!
 */

export default function ApiSetupPage() {
  const router = useRouter();

  const handleKeySaved = () => {
    // Redirect to main chat after successful save
    setTimeout(() => {
      router.push('/');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-bg-main flex flex-col transition-colors duration-300">
      {/* Header - API Setup button will show as active */}
      <Header 
        isCalendarMinimized={true}
        onToggleCalendar={() => {}}
      />

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 md:px-8 lg:px-12">
        <div className="max-w-2xl mx-auto">
          {/* Back Button - More prominent */}
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 px-4 py-2 bg-bg-container hover:bg-accent-primary/20 
                       border-2 border-accent-primary/30 rounded-xl transition-all duration-200 mb-6 group
                       text-text-main hover:text-accent-primary shadow-md hover:shadow-lg"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-200" />
            <span className="font-semibold">Back to Chat</span>
          </button>

          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-text-main mb-2 transition-colors duration-300">
              Welcome to Cheeky.AI! 🤖
            </h1>
            <p className="text-lg text-text-muted transition-colors duration-300">
              To get started, you'll need to configure your AI API key. 
              Don't worry, it's stored securely on the server and never exposed to your browser.
            </p>
          </div>

          {/* API Key Input Component */}
          <UserApiKeyInput onKeySaved={handleKeySaved} />

          {/* Information Boxes */}
          <div className="mt-8 space-y-4">
            {/* Where to Get API Key */}
            <div className="bg-bg-container backdrop-blur-sm rounded-2xl p-6 border-2 border-accent-secondary/30 transition-all duration-300">
              <h3 className="text-lg font-bold text-text-main mb-3 transition-colors duration-300">
                🔑 Where to Get Your API Key
              </h3>
              <ul className="space-y-2 text-text-muted transition-colors duration-300">
                <li className="flex items-start gap-2">
                  <span className="text-accent-primary font-bold">•</span>
                  <span>
                    <strong className="text-text-main">OpenAI:</strong> Visit{' '}
                    <a 
                      href="https://platform.openai.com/api-keys" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-accent-primary hover:text-accent-secondary underline transition-colors"
                    >
                      platform.openai.com/api-keys
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent-primary font-bold">•</span>
                  <span>
                    <strong className="text-text-main">Anthropic Claude:</strong> Visit{' '}
                    <a 
                      href="https://console.anthropic.com/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-accent-primary hover:text-accent-secondary underline transition-colors"
                    >
                      console.anthropic.com
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent-primary font-bold">•</span>
                  <span>
                    <strong className="text-text-main">Google Gemini:</strong> Visit{' '}
                    <a 
                      href="https://makersuite.google.com/app/apikey" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-accent-primary hover:text-accent-secondary underline transition-colors"
                    >
                      makersuite.google.com
                    </a>
                  </span>
                </li>
              </ul>
            </div>

            {/* Why This Approach */}
            <div className="bg-bg-container backdrop-blur-sm rounded-2xl p-6 border-2 border-accent-primary/30 transition-all duration-300">
              <h3 className="text-lg font-bold text-text-main mb-3 transition-colors duration-300">
                🛡️ Why This Approach?
              </h3>
              <ul className="space-y-2 text-text-muted transition-colors duration-300">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span><strong className="text-text-main">Your key, your control:</strong> Use your own API key and manage your usage</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span><strong className="text-text-main">Maximum security:</strong> Keys are stored server-side and encrypted</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span><strong className="text-text-main">No rate limits:</strong> Chat as much as you want with your own key</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span><strong className="text-text-main">Privacy focused:</strong> Your conversations stay between you and the AI</span>
                </li>
              </ul>
            </div>

            {/* What Happens Next */}
            <div className="bg-gradient-to-r from-accent-primary/10 to-accent-secondary/10 rounded-2xl p-6 border-2 border-accent-primary/20 transition-all duration-300">
              <h3 className="text-lg font-bold text-text-main mb-3 transition-colors duration-300">
                ✨ What Happens Next?
              </h3>
              <ol className="space-y-2 text-text-muted transition-colors duration-300 list-decimal list-inside">
                <li className="text-text-main">
                  Enter your API key and click "Save Key Securely"
                </li>
                <li className="text-text-main">
                  Your key is encrypted and stored safely on the server
                </li>
                <li className="text-text-main">
                  You'll be redirected to start chatting with Cheeky
                </li>
                <li className="text-text-main">
                  All AI requests are proxied through the server, keeping your key secure
                </li>
              </ol>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

