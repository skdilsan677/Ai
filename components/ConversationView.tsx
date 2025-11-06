
import React, { useRef, useEffect } from 'react';
import type { Message, ConversationStatus } from '../types';
import { BotIcon } from './icons';

interface ConversationViewProps {
  messages: Message[];
  status: ConversationStatus;
}

export const ConversationView: React.FC<ConversationViewProps> = ({ messages, status }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-4">
      {messages.length === 0 && status === 'idle' && (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
          <BotIcon className="w-16 h-16 mb-4" />
          <h2 className="text-2xl font-semibold">Your Language Partner Awaits</h2>
          <p className="max-w-md mt-2">Choose your settings and press 'Start Conversation' to begin practicing.</p>
        </div>
      )}
      {messages.map((message, index) => (
        <div key={message.id + '-' + index} className={`flex items-end gap-2 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-lg lg:max-w-2xl px-4 py-2 rounded-2xl ${message.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
            <p className="whitespace-pre-wrap">{message.text}</p>
          </div>
        </div>
      ))}
       <div ref={endOfMessagesRef} />
    </div>
  );
};
