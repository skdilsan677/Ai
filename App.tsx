
import React, { useState, useEffect, useRef } from 'react';
import { ConversationView } from './components/ConversationView';
import { Controls } from './components/Controls';
import { SettingsPanel } from './components/SettingsPanel';
import { useLiveConversation } from './hooks/useLiveConversation';
import { LANGUAGES, PERSONAS } from './constants';
import type { Message } from './types';
import { GithubIcon } from './components/icons';

const App: React.FC = () => {
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGES[0].value);
  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0].value);
  const [messages, setMessages] = useState<Message[]>([]);
  const partialUserTranscriptRef = useRef('');
  const partialAiTranscriptRef = useRef('');

  const {
    status,
    error,
    startConversation,
    stopConversation,
    userTranscript,
    aiTranscript,
    isFinalUserTranscript,
    isFinalAiTranscript
  } = useLiveConversation();

  useEffect(() => {
    if (userTranscript) {
      partialUserTranscriptRef.current = userTranscript;
      setMessages(prev => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage && lastMessage.sender === 'user' && !isFinalUserTranscript) {
          return [...prev.slice(0, -1), { ...lastMessage, text: userTranscript }];
        }
        return [...prev, { id: Date.now(), sender: 'user', text: userTranscript }];
      });
    }
  }, [userTranscript, isFinalUserTranscript]);

  useEffect(() => {
    if (aiTranscript) {
      partialAiTranscriptRef.current = aiTranscript;
      setMessages(prev => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage && lastMessage.sender === 'ai' && !isFinalAiTranscript) {
          return [...prev.slice(0, -1), { ...lastMessage, text: aiTranscript }];
        }
        return [...prev, { id: Date.now(), sender: 'ai', text: aiTranscript }];
      });
    }
  }, [aiTranscript, isFinalAiTranscript]);

  const handleStart = async () => {
    setMessages([]);
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        startConversation(stream, selectedLanguage, selectedPersona);
    } catch (err) {
        console.error("Microphone access denied:", err);
        alert("Microphone access is required to use this application. Please allow microphone access in your browser settings.");
    }
  };

  const handleStop = () => {
    stopConversation();
  };
  
  const isConversationActive = status === 'listening' || status === 'connecting';

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">Gemini Language Partner</h1>
        <a href="https://github.com/google/generative-ai-docs/tree/main/site/en/gemini-api/docs/applications/live-language-learning-react" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <GithubIcon className="w-6 h-6" />
        </a>
      </header>
      
      <main className="flex-1 flex flex-col md:flex-row p-4 gap-4 overflow-hidden">
        <div className="w-full md:w-1/3 lg:w-1/4 bg-gray-800/50 rounded-lg p-6 border border-gray-700 h-full overflow-y-auto">
          <SettingsPanel
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
            selectedPersona={selectedPersona}
            setSelectedPersona={setSelectedPersona}
            disabled={isConversationActive}
          />
        </div>
        
        <div className="flex-1 flex flex-col bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
          <ConversationView messages={messages} status={status} />
          <div className="p-4 border-t border-gray-700 mt-auto bg-gray-800/70">
             {error && <div className="text-center text-red-400 mb-2">{error}</div>}
             <Controls
              status={status}
              onStart={handleStart}
              onStop={handleStop}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
