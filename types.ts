
export type ConversationStatus = 'idle' | 'connecting' | 'listening' | 'error';

export interface Message {
  id: number;
  sender: 'user' | 'ai';
  text: string;
}

export interface Language {
  value: string;
  label: string;
}

export interface Persona {
  value: string;
  label: string;
  description: string;
}
