import { create } from 'zustand';

interface VoiceStore {
  isListening: boolean;
  isSupported: boolean;
  interimText: string;
  finalText: string;
  error: string | null;
  inputMode: 'voice' | 'text';
  textInput: string;

  setListening: (val: boolean) => void;
  setSupported: (val: boolean) => void;
  setInterimText: (text: string) => void;
  setFinalText: (text: string) => void;
  setError: (error: string | null) => void;
  setInputMode: (mode: 'voice' | 'text') => void;
  setTextInput: (text: string) => void;
  clearText: () => void;
}

export const useVoiceStore = create<VoiceStore>((set) => ({
  isListening: false,
  isSupported: false,
  interimText: '',
  finalText: '',
  error: null,
  inputMode: 'voice',
  textInput: '',

  setListening: (val) => set({ isListening: val }),
  setSupported: (val) => set({ isSupported: val }),
  setInterimText: (text) => set({ interimText: text }),
  setFinalText: (text) => set({ finalText: text }),
  setError: (error) => set({ error }),
  setInputMode: (mode) => set({ inputMode: mode }),
  setTextInput: (text) => set({ textInput: text }),
  clearText: () => set({ interimText: '', finalText: '', textInput: '' }),
}));
