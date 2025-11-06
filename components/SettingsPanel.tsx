
import React from 'react';
import { LANGUAGES, PERSONAS } from '../constants';

interface SettingsPanelProps {
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  selectedPersona: string;
  setSelectedPersona: (persona: string) => void;
  disabled: boolean;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  selectedLanguage,
  setSelectedLanguage,
  selectedPersona,
  setSelectedPersona,
  disabled,
}) => {
  const currentPersona = PERSONAS.find(p => p.value === selectedPersona);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-teal-400 mb-4">Conversation Settings</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="language" className="block text-sm font-medium text-gray-300 mb-1">
              Language to Practice
            </label>
            <select
              id="language"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              disabled={disabled}
              className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 disabled:opacity-50"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="persona" className="block text-sm font-medium text-gray-300 mb-1">
              AI Persona
            </label>
            <select
              id="persona"
              value={selectedPersona}
              onChange={(e) => setSelectedPersona(e.target.value)}
              disabled={disabled}
              className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 disabled:opacity-50"
            >
              {PERSONAS.map((persona) => (
                <option key={persona.value} value={persona.value}>
                  {persona.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      {currentPersona && (
        <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
          <h3 className="font-semibold text-lg text-gray-200">{currentPersona.label}</h3>
          <p className="text-gray-400 text-sm mt-1">{currentPersona.description}</p>
        </div>
      )}
    </div>
  );
};
