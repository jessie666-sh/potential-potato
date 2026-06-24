import { useEffect, useRef, useCallback, useState } from 'react';
import { createTimer, type TimerController } from '@/engine/session/timer-controller';

interface UseTimerReturn {
  remaining: number;
  isRunning: boolean;
  isWarning: boolean;
  start: (duration: number) => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  extend: (seconds: number) => void;
}

export function useTimer(onComplete?: () => void): UseTimerReturn {
  const timerRef = useRef<TimerController | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const totalRef = useRef(0);
  const durationRef = useRef(0);
  const elapsedRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    timerRef.current = createTimer();
    return () => {
      timerRef.current?.reset();
    };
  }, []);

  const start = useCallback(
    (duration: number) => {
      totalRef.current = duration;
      durationRef.current = duration;
      elapsedRef.current = 0;
      setRemaining(duration);
      setIsRunning(true);
      timerRef.current?.start(
        duration,
        (rem) => {
          elapsedRef.current = duration - rem;
          setRemaining(rem);
        },
        () => {
          setIsRunning(false);
          setRemaining(0);
          onCompleteRef.current?.();
        }
      );
    },
    []
  );

  const pause = useCallback(() => {
    timerRef.current?.pause();
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    timerRef.current?.resume();
    setIsRunning(true);
  }, []);

  const reset = useCallback(() => {
    timerRef.current?.reset();
    setIsRunning(false);
    setRemaining(0);
  }, []);

  /** 延长当前阶段时间 */
  const extend = useCallback(
    (seconds: number) => {
      timerRef.current?.reset();
      const newDuration = durationRef.current + seconds;
      const newRemaining = remaining + seconds;
      totalRef.current = newDuration;
      durationRef.current = newDuration;
      setRemaining(newRemaining);
      timerRef.current?.start(
        newRemaining,
        (rem) => {
          elapsedRef.current = newDuration - rem;
          setRemaining(rem);
        },
        () => {
          setIsRunning(false);
          setRemaining(0);
          onCompleteRef.current?.();
        }
      );
    },
    [remaining]
  );

  const isWarning = remaining <= 30 && remaining > 0 && isRunning;

  return { remaining, isRunning, isWarning, start, pause, resume, reset, extend };
}
