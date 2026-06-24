import { useEffect, useRef, useCallback } from 'react';
import { useVoiceStore } from '@/store/voice-store';
import { createSpeechEngine, type SpeechEngine } from '@/engine/voice/speech-recognition';

interface UseVoiceInputReturn {
  isSupported: boolean;
  isListening: boolean;
  interimText: string;
  finalText: string;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  clearText: () => void;
}

export function useVoiceInput(onFinalResult?: (text: string) => void): UseVoiceInputReturn {
  const engineRef = useRef<SpeechEngine | null>(null);
  const onFinalRef = useRef(onFinalResult);
  onFinalRef.current = onFinalResult;

  const {
    isListening, isSupported, interimText, finalText, error,
    setListening, setSupported, setInterimText, setFinalText, setError, clearText,
  } = useVoiceStore();

  useEffect(() => {
    const engine = createSpeechEngine();
    engineRef.current = engine;
    setSupported(engine.isSupported);

    engine.onResult = (result) => {
      if (result.isFinal) {
        setFinalText(result.text);
        setInterimText(result.text);
        onFinalRef.current?.(result.text);
        setListening(false);
      } else {
        setInterimText(result.text);
      }
    };

    engine.onError = (err) => {
      setError(err);
      setListening(false);
    };

    engine.onEnd = () => {
      setListening(false);
    };

    return () => {
      engine.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startListening = useCallback(() => {
    if (!engineRef.current?.isSupported) return;
    setError(null);
    setInterimText('');
    setFinalText('');
    setListening(true);
    engineRef.current.start('zh-CN');
  }, [setError, setInterimText, setFinalText, setListening]);

  const stopListening = useCallback(() => {
    engineRef.current?.stop();
    setListening(false);
  }, [setListening]);

  return {
    isSupported,
    isListening,
    interimText,
    finalText,
    error,
    startListening,
    stopListening,
    clearText,
  };
}
