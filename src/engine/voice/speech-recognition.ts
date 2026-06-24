export interface SpeechRecognitionResult {
  text: string;
  isFinal: boolean;
}

export interface SpeechEngine {
  isSupported: boolean;
  start: (lang?: string) => void;
  stop: () => void;
  onResult: ((result: SpeechRecognitionResult) => void) | null;
  onError: ((error: string) => void) | null;
  onEnd: (() => void) | null;
}

export function createSpeechEngine(): SpeechEngine {
  const win = window as unknown as Record<string, unknown>;
  const SpeechRecognitionAPI =
    win.SpeechRecognition ||
    win.webkitSpeechRecognition;

  if (!SpeechRecognitionAPI) {
    return {
      isSupported: false,
      start: () => {},
      stop: () => {},
      onResult: null,
      onError: null,
      onEnd: null,
    };
  }

  const recognition = new (SpeechRecognitionAPI as new () => SpeechRecognition)();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'zh-CN';

  const engine: SpeechEngine = {
    isSupported: true,
    onResult: null,
    onError: null,
    onEnd: null,

    start(lang?: string) {
      if (lang) {
        recognition.lang = lang;
      }
      recognition.start();
    },

    stop() {
      recognition.stop();
    },
  };

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    let interim = '';
    let final = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        final += transcript;
      } else {
        interim += transcript;
      }
    }

    if (engine.onResult) {
      engine.onResult({
        text: final || interim,
        isFinal: !!final,
      });
    }
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    if (engine.onError) {
      engine.onError(event.error);
    }
  };

  recognition.onend = () => {
    if (engine.onEnd) {
      engine.onEnd();
    }
  };

  return engine;
}
