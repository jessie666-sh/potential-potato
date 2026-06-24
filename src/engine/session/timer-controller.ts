export interface TimerController {
  start: (durationSeconds: number, onTick: (remaining: number) => void, onComplete: () => void) => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  getRemaining: () => number;
  isRunning: () => boolean;
}

export function createTimer(): TimerController {
  let startTime = 0;
  let totalDuration = 0;
  let elapsedBeforePause = 0;
  let running = false;
  let rafId: number | null = null;
  let tickCallback: ((remaining: number) => void) | null = null;
  let completeCallback: (() => void) | null = null;
  let completed = false;

  function tick(): void {
    if (!running) return;

    const now = performance.now();
    const totalElapsed = (now - startTime) / 1000 + elapsedBeforePause;
    const remaining = Math.max(0, totalDuration - totalElapsed);

    if (tickCallback) {
      tickCallback(Math.ceil(remaining));
    }

    if (remaining <= 0 && !completed) {
      completed = true;
      running = false;
      if (completeCallback) {
        completeCallback();
      }
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  return {
    start(durationSeconds, onTick, onComplete) {
      totalDuration = durationSeconds;
      tickCallback = onTick;
      completeCallback = onComplete;
      elapsedBeforePause = 0;
      completed = false;
      startTime = performance.now();
      running = true;
      rafId = requestAnimationFrame(tick);
    },

    pause() {
      if (!running) return;
      running = false;
      const now = performance.now();
      elapsedBeforePause += (now - startTime) / 1000;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },

    resume() {
      if (running) return;
      startTime = performance.now();
      running = true;
      rafId = requestAnimationFrame(tick);
    },

    reset() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      elapsedBeforePause = 0;
      totalDuration = 0;
      completed = false;
    },

    getRemaining() {
      if (!running) return Math.ceil(totalDuration - elapsedBeforePause);
      const now = performance.now();
      const totalElapsed = (now - startTime) / 1000 + elapsedBeforePause;
      return Math.max(0, Math.ceil(totalDuration - totalElapsed));
    },

    isRunning() {
      return running;
    },
  };
}
