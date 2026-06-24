import { create } from 'zustand';

export type Language = 'zh' | 'en';
export type SpeedPreset = 'slow' | 'normal' | 'fast';

interface LanguageStore {
  lang: Language;
  setLang: (lang: Language) => void;
  charsPerSecond: number;
  speedPreset: SpeedPreset;
  setSpeed: (preset: SpeedPreset) => void;
  t: (zh: string, en: string) => string;
}

// Chinese: chars/sec; English: words/sec → converted to equivalent chars/sec for typing animation
const SPEED_CONFIG: Record<Language, Record<SpeedPreset, { label: string; charsPerSecond: number }>> = {
  zh: {
    slow: { label: '较慢', charsPerSecond: 3 },
    normal: { label: '推荐', charsPerSecond: 6 },
    fast: { label: '较快', charsPerSecond: 8 },
  },
  en: {
    slow: { label: 'Slow', charsPerSecond: 10 },     // ~2 words/sec * ~5 chars/word
    normal: { label: 'Normal', charsPerSecond: 25 },   // ~5 words/sec * ~5 chars/word
    fast: { label: 'Fast', charsPerSecond: 35 },       // ~7 words/sec * ~5 chars/word
  },
};

function getCharsPerSecond(lang: Language, preset: SpeedPreset): number {
  return SPEED_CONFIG[lang][preset].charsPerSecond;
}

const storedLang = (localStorage.getItem('group-interview-lang') as Language) || 'zh';
const storedSpeed = (localStorage.getItem('group-interview-speed') as SpeedPreset) || 'normal';

export const useLanguageStore = create<LanguageStore>((set, get) => ({
  lang: storedLang,
  speedPreset: storedSpeed,
  charsPerSecond: getCharsPerSecond(storedLang, storedSpeed),
  setLang: (lang: Language) => {
    localStorage.setItem('group-interview-lang', lang);
    const preset = get().speedPreset;
    set({ lang, charsPerSecond: getCharsPerSecond(lang, preset) });
  },
  setSpeed: (preset: SpeedPreset) => {
    localStorage.setItem('group-interview-speed', preset);
    const lang = get().lang;
    set({ speedPreset: preset, charsPerSecond: getCharsPerSecond(lang, preset) });
  },
  t: (zh: string, en: string) => {
    return get().lang === 'zh' ? zh : en;
  },
}));

export { SPEED_CONFIG };
