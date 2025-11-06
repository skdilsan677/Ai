
import { useState, useRef, useCallback } from 'react';
// FIX: Removed 'LiveSession' as it is not an exported member of '@google/genai'.
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../utils/audioUtils';
import type { ConversationStatus } from '../types';

export const useLiveConversation = () => {
  const [status, setStatus] = useState<ConversationStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  
  const [userTranscript, setUserTranscript] = useState('');
  const [isFinalUserTranscript, setIsFinalUserTranscript] = useState(false);
  const [aiTranscript, setAiTranscript] = useState('');
  const [isFinalAiTranscript, setIsFinalAiTranscript] = useState(false);

  // FIX: Corrected 'PromisePromise' typo and replaced 'LiveSession' with 'any' since it's not exported.
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioPlaybackSources = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);

  const currentInputTranscription = useRef('');
  const currentOutputTranscription = useRef('');

  const stopAudioPlayback = useCallback(() => {
    for (const source of audioPlaybackSources.current.values()) {
      source.stop();
    }
    audioPlaybackSources.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const cleanup = useCallback(async () => {
    stopAudioPlayback();

    if (sessionPromiseRef.current) {
      try {
        const session = await sessionPromiseRef.current;
        session.close();
      } catch (e) {
        console.error("Error closing session:", e);
      }
      sessionPromiseRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (mediaStreamSourceRef.current) {
      mediaStreamSourceRef.current.disconnect();
      mediaStreamSourceRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      await audioContextRef.current.close();
    }
    audioContextRef.current = null;

    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
      await outputAudioContextRef.current.close();
    }
    outputAudioContextRef.current = null;


    setStatus('idle');
  }, [stopAudioPlayback]);

  const startConversation = useCallback(async (stream: MediaStream, language: string, persona: string) => {
    setStatus('connecting');
    setError(null);

    try {
      if (!process.env.API_KEY) {
          throw new Error("API_KEY environment variable not set.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemInstruction = `You are an AI language partner. Your name is Kai. The user wants to practice speaking ${language}.
      Your persona is a "${persona}". 
      Engage in a natural, encouraging conversation. If the user makes a grammatical mistake, you can gently correct them. 
      Keep your responses relatively short to allow for a back-and-forth conversation.
      You must always respond in ${language}.`;

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction,
        },
        callbacks: {
          onopen: async () => {
             // Reset transcripts
             setUserTranscript('');
             setIsFinalUserTranscript(false);
             setAiTranscript('');
             setIsFinalAiTranscript(false);
             currentInputTranscription.current = '';
             currentOutputTranscription.current = '';

             audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
             outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
             mediaStreamRef.current = stream;
             
             mediaStreamSourceRef.current = audioContextRef.current.createMediaStreamSource(mediaStreamRef.current);
             scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
             
             scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                const pcmBlob = createBlob(inputData);
                if (sessionPromiseRef.current) {
                    sessionPromiseRef.current.then((session) => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                }
             };
             
             mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
             scriptProcessorRef.current.connect(audioContextRef.current.destination);

             setStatus('listening');
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
                currentInputTranscription.current += message.serverContent.inputTranscription.text;
                setUserTranscript(currentInputTranscription.current);
                setIsFinalUserTranscript(false);
            }
            if (message.serverContent?.outputTranscription) {
                currentOutputTranscription.current += message.serverContent.outputTranscription.text;
                setAiTranscript(currentOutputTranscription.current);
                setIsFinalAiTranscript(false);
            }
            if (message.serverContent?.turnComplete) {
                if (currentInputTranscription.current.trim()) {
                  setIsFinalUserTranscript(true);
                  currentInputTranscription.current = '';
                }
                if (currentOutputTranscription.current.trim()) {
                  setIsFinalAiTranscript(true);
                  currentOutputTranscription.current = '';
                }
            }
            
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
                const outputAudioContext = outputAudioContextRef.current;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
                const audioBuffer = await decodeAudioData(decode(audioData), outputAudioContext, 24000, 1);
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputAudioContext.destination);

                source.addEventListener('ended', () => {
                    audioPlaybackSources.current.delete(source);
                });

                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                audioPlaybackSources.current.add(source);
            }

            if(message.serverContent?.interrupted) {
                stopAudioPlayback();
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error("Session error:", e);
            setError(`Session error: ${e.message}`);
            cleanup();
          },
          onclose: (e: CloseEvent) => {
            cleanup();
          },
        },
      });

    } catch (err: any) {
      console.error("Failed to start conversation:", err);
      setError(err.message || 'An unknown error occurred.');
      setStatus('error');
      cleanup();
    }
  }, [cleanup, stopAudioPlayback]);

  const stopConversation = useCallback(() => {
    cleanup();
  }, [cleanup]);

  return { status, error, startConversation, stopConversation, userTranscript, aiTranscript, isFinalUserTranscript, isFinalAiTranscript };
};
