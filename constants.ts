import type { Language, Persona } from './types';

export const LANGUAGES: Language[] = [
  { value: 'Spanish', label: '🇪🇸 Spanish' },
  { value: 'French', label: '🇫🇷 French' },
  { value: 'German', label: '🇩🇪 German' },
  { value: 'Italian', label: '🇮🇹 Italian' },
  { value: 'Japanese', label: '🇯🇵 Japanese' },
  { value: 'English', label: '🇺🇸 English' },
  { value: 'Hindi', label: '🇮🇳 Hindi' },
];

export const PERSONAS: Persona[] = [
  {
    value: 'Friendly Barista',
    label: 'Friendly Barista',
    description: 'Practice casual conversation by ordering coffee and making small talk.',
  },
  {
    value: 'Helpful Librarian',
    label: 'Helpful Librarian',
    description: 'Ask for book recommendations and directions in a library setting.',
  },
  {
    value: 'Curious Tourist',
    label: 'Curious Tourist',
    description: 'You are the local, and I am a tourist asking for directions and tips.',
  },
  {
    value: 'Formal Interviewer',
    label: 'Formal Interviewer',
    description: 'Practice your professional language skills in a job interview scenario.',
  },
  {
    value: 'Language Tutor',
    label: 'Language Tutor',
    description: 'I will correct your grammar and suggest more natural-sounding phrases.',
  },
];
