import { useLanguageStore } from '@/store/language-store';
import zh from './zh';
import en from './en';
import type { ZhStrings } from './zh';

export function useI18n(): ZhStrings {
  const lang = useLanguageStore((s) => s.lang);
  return lang === 'zh' ? zh : en;
}

export function tStatic(zhText: string, enText: string): string {
  const lang = useLanguageStore.getState().lang;
  return lang === 'zh' ? zhText : enText;
}

export { zh, en };
export type { ZhStrings };
