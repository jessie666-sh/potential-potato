import { useEffect, useRef, useCallback } from 'react';
import { useSessionStore } from '@/store/session-store';
import { useLanguageStore } from '@/store/language-store';
import { OpenAIProvider } from '@/engine/ai/openai-provider';
import { BuiltInProvider } from '@/engine/ai/builtin-provider';
import type { SessionStage, PersonalityProfile, ChatContext } from '@/types';

const provider = new OpenAIProvider();
const fallbackProvider = new BuiltInProvider();
const SPEAKER_GAP_MS = 10000; // 10 seconds between speakers

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Estimate how long this message will take to type out */
function estimateTypingMs(text: string, charsPerSecond: number): number {
  return (text.length / charsPerSecond) * 1000;
}

export function useAISimulation() {
  const {
    stage, members, currentCase, messages, memberProfiles,
    currentSpeakerIndex, addMessage, setCurrentSpeaker, advanceStage,
    isRunning,
  } = useSessionStore();

  const charsPerSecond = useLanguageStore((s) => s.charsPerSecond);

  const isSimulating = useRef(false);
  const stopRequested = useRef(false);
  const simTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const buildContext = useCallback((): ChatContext => {
    const lastAIMsg = [...messages].reverse().find(
      (m) => m.senderId !== 'user' && m.senderId !== 'system'
    );
    return {
      recentMessages: messages.slice(-10),
      caseContent: currentCase!,
      currentSpeaker: lastAIMsg?.senderId || null,
      currentSpeakerName: lastAIMsg?.senderName || null,
      stage,
      elapsedTime: 0,
      discussionRound: messages.filter((m) => m.senderId !== 'system').length,
    };
  }, [messages, currentCase, stage]);

  const runDiscussionAI = useCallback(async () => {
    if (stopRequested.current) return;
    if (!isRunning || stage !== 'discussion') return;
    if (isSimulating.current) return; // STRICTLY serial: only one AI at a time

    const store = useSessionStore.getState();
    if (store.stage !== 'discussion' || !store.isRunning) return;

    const aiProfiles = store.memberProfiles;
    if (aiProfiles.length === 0) return;

    // Pick a speaker based on initiation chance
    const total = aiProfiles.reduce((s, p) => s + p.initiationChance, 0);
    let r = Math.random() * total;
    let activeMember: PersonalityProfile | null = null;
    for (const p of aiProfiles) {
      r -= p.initiationChance;
      if (r <= 0) { activeMember = p; break; }
    }
    if (!activeMember) {
      activeMember = aiProfiles[Math.floor(Math.random() * aiProfiles.length)];
    }

    // Mark as simulating — blocks all other AIs
    isSimulating.current = true;
    const idx = store.memberProfiles.indexOf(activeMember);
    setCurrentSpeaker(idx >= 0 ? idx + 1 : -1);

    try {
      const ctx = buildContext();
      const content = await provider.generateResponse(ctx, activeMember, 'discussion');

      if (stopRequested.current) {
        isSimulating.current = false;
        return;
      }

      // Add message with typing animation flag
      addMessage(activeMember.id, activeMember.name, activeMember.avatarColor, content, false, true);
      setCurrentSpeaker(-1);

      // Persist after adding message
      useSessionStore.getState().persistSession();

      // Wait for typing to finish + 10 second gap before next speaker
      const typingMs = estimateTypingMs(content, charsPerSecond);
      const totalWait = typingMs + SPEAKER_GAP_MS;

      await delay(totalWait);

      // Release lock BEFORE checking next stage, so stopSimulation can acquire it if needed
      isSimulating.current = false;

      if (stopRequested.current) {
        return;
      }

      // Double-check we're still in discussion before triggering next AI
      const currentState = useSessionStore.getState();
      if (currentState.stage === 'discussion' && currentState.isRunning && !stopRequested.current) {
        // Clear any stale timeout, then schedule next AI
        if (simTimeoutRef.current) {
          clearTimeout(simTimeoutRef.current);
          simTimeoutRef.current = null;
        }
        simTimeoutRef.current = setTimeout(() => {
          runDiscussionAI();
        }, 500);
      }
    } catch (e) {
      console.warn('OpenAI API call failed, falling back to built-in engine:', e);

      // Fallback: use built-in provider to keep simulation going
      try {
        const fallbackCtx = buildContext();
        const fallbackContent = await fallbackProvider.generateResponse(fallbackCtx, activeMember, 'discussion');

        if (!stopRequested.current) {
          addMessage(activeMember.id, activeMember.name, activeMember.avatarColor, fallbackContent, false, true);
          setCurrentSpeaker(-1);
          useSessionStore.getState().persistSession();

          const typingMs = estimateTypingMs(fallbackContent, charsPerSecond);
          await delay(typingMs + SPEAKER_GAP_MS);
        }
      } catch (fallbackErr) {
        console.warn('Fallback provider also failed:', fallbackErr);
      }

      isSimulating.current = false;
      if (!stopRequested.current) {
        // Clear stale timeout before scheduling retry
        if (simTimeoutRef.current) {
          clearTimeout(simTimeoutRef.current);
          simTimeoutRef.current = null;
        }
        simTimeoutRef.current = setTimeout(runDiscussionAI, 3000);
      }
    }
  }, [isRunning, stage, memberProfiles, buildContext, addMessage, setCurrentSpeaker, charsPerSecond]);

  const startDiscussion = useCallback(() => {
    stopRequested.current = false;
    isSimulating.current = false;
    // Clear any pending timeout from previous run to avoid double-trigger
    if (simTimeoutRef.current) {
      clearTimeout(simTimeoutRef.current);
      simTimeoutRef.current = null;
    }
    // Wait for stage transition message to finish typing (estimated ~5s) before starting AI discussion
    simTimeoutRef.current = setTimeout(runDiscussionAI, 5000);
  }, [runDiscussionAI]);

  const stopSimulation = useCallback(() => {
    stopRequested.current = true;
    if (simTimeoutRef.current) {
      clearTimeout(simTimeoutRef.current);
      simTimeoutRef.current = null;
    }
    isSimulating.current = false;
  }, []);

  // Summary stage: NO auto AI speech — handled by ChatContainer vote UI
  useEffect(() => {
    if (stage === 'summary' || stage === 'ended') {
      stopSimulation();
    }
  }, [stage, stopSimulation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSimulation();
    };
  }, [stopSimulation]);

  return {
    startDiscussion,
    stopSimulation,
  };
}
