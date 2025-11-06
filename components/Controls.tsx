
import React from 'react';
import { ConversationStatus } from '../types';
import { MicrophoneIcon, StopIcon } from './icons';

interface ControlsProps {
  status: ConversationStatus;
  onStart: () => void;
  onStop: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ status, onStart, onStop }) => {
  const isConnecting = status === 'connecting';
  const isListening = status === 'listening';

  const getStatusText = () => {
    switch (status) {
      case 'connecting':
        return 'Connecting...';
      case 'listening':
        return 'Listening... Speak now!';
      case 'error':
        return 'An error occurred. Please try again.';
      case 'idle':
      default:
        return 'Press the button to start your conversation.';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative">
        {isListening && (
          <div className="absolute -inset-4 bg-teal-500/30 animate-pulse rounded-full"></div>
        )}
        <button
          onClick={isListening ? onStop : onStart}
          disabled={isConnecting}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-800
            ${isListening ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' : 'bg-teal-500 hover:bg-teal-600 focus:ring-teal-400'}
            ${isConnecting ? 'bg-gray-500 cursor-not-allowed' : ''}`}
        >
          {isListening ? (
            <StopIcon className="w-10 h-10 text-white" />
          ) : (
            <MicrophoneIcon className="w-10 h-10 text-white" />
          )}
        </button>
      </div>
      <p className="text-gray-400 text-center h-5">{getStatusText()}</p>
    </div>
  );
};
