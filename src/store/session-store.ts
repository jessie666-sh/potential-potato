import { create } from 'zustand';
import type {
  SessionStage, Message, Member, CaseContent, PersonalityProfile, CaseType, SessionSaveData, EvaluationReport,
} from '@/types';
import { pickMembers } from '@/engine/ai/personality-db';
import { generateCase } from '@/engine/case-generator';
import { getStageDuration, getNextStage, getStageLabel } from '@/engine/session/session-state-machine';
import { saveSession, loadSession } from './session-storage';
import { useLanguageStore } from './language-store';

interface SessionStore {
  id: string | null;
  stage: SessionStage;
  stageStartedAt: number | null;
  messages: Message[];
  members: Member[];
  currentCase: CaseContent | null;
  currentSpeakerIndex: number;
  isRunning: boolean;
  memberProfiles: PersonalityProfile[];
  selectedCaseType: CaseType | null;
  remainSeconds: number;
  entryReady: boolean;
  extendedUsed: Record<string, boolean>;
  createdAt: number;
  completed: boolean;
  language: 'zh' | 'en';
  evaluation: EvaluationReport | null;

  initSession: (caseType?: CaseType) => void;
  setCaseContent: (caseContent: CaseContent) => void;
  startMatching: () => void;
  completeMatching: () => void;
  startSession: () => void;
  advanceStage: () => void;
  addMessage: (senderId: string, senderName: string, avatarColor: string, content: string, isSystem?: boolean, isTyping?: boolean) => void;
  addUserMessage: (content: string) => void;
  setCurrentSpeaker: (index: number) => void;
  endSession: () => void;
  endStageEarly: () => void;
  resetSession: () => void;
  setEntryReady: () => void;
  setRemainSeconds: (s: number) => void;
  setExtendedUsed: (stage: string) => void;
  restoreSession: (data: SessionSaveData) => void;
  persistSession: () => void;
  loadSessionData: (id: string) => boolean;
  setEvaluation: (evaluation: EvaluationReport) => void;
  setLanguage: (lang: 'zh' | 'en') => void;
}

let messageCounter = 0;

const transitionLines: Record<string, { zh: string[]; en: string[] }> = {
  'reading→discussion': {
    zh: [
      '好的大家，我觉得我们都读完材料了。让我们开始讨论吧，我先分享一下我的想法。',
      '阅读时间到了。让我们进入讨论环节，谁想先说？',
      '好，阅读时间结束。我们自由交流想法吧，我觉得可以先从核心问题开始讨论。',
      '既然大家都看过案例了，我建议我们先对齐框架，再深入细节。',
    ],
    en: [
      'Alright everyone, I think we all have finished reading the material. Let us start the discussion. I will share my thoughts first.',
      'Time is up for reading. Let us move into the discussion phase. Who would like to go first?',
      'OK, reading time is over. Let us freely exchange ideas. I think we can start by discussing the core problem.',
      'Now that we have all reviewed the case, I suggest we begin by aligning on the framework before diving into specifics.',
    ],
  },
  'discussion→summary': {
    zh: [
      '我们进行了深入的讨论。让我们选一个人来总结和汇报我们的结论。',
      '讨论时间快到了。让我们整合我们的发现，准备最终汇报。',
      '现在到了最后几分钟。谁愿意来承担总结汇报的任务？',
      '很好的讨论大家。让我们现在整合关键要点，准备一个结构化的总结。',
    ],
    en: [
      'We have had a thorough discussion. Let us choose someone to summarize and present our conclusions.',
      'Time is running out for discussion. Let us consolidate our findings and prepare the final presentation.',
      'We are in the final minutes. Who would like to volunteer for the summary presentation?',
      'Great discussion everyone. Let us now synthesize our key points and prepare a structured summary.',
    ],
  },
};

function randomTransition(fromStage: string, toStage: string, isZh: boolean): string | null {
  const key = `${fromStage}→${toStage}`;
  const entry = transitionLines[key];
  if (!entry) return null;
  const pool = isZh ? entry.zh : entry.en;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  id: null,
  stage: 'idle',
  stageStartedAt: null,
  messages: [],
  members: [],
  currentCase: null,
  currentSpeakerIndex: -1,
  isRunning: false,
  memberProfiles: [],
  selectedCaseType: null,
  remainSeconds: 300,
  entryReady: false,
  extendedUsed: {},
  createdAt: Date.now(),
  completed: false,
  language: useLanguageStore.getState().lang,
  evaluation: null,

  initSession: (caseType?: CaseType) => {
    messageCounter = 0;
    const language = useLanguageStore.getState().lang;
    const caseContent = generateCase(caseType);
    set({
      id: `session-${Date.now()}`,
      stage: 'idle',
      stageStartedAt: null,
      messages: [],
      members: [],
      currentCase: caseContent,
      currentSpeakerIndex: -1,
      isRunning: false,
      memberProfiles: [],
      selectedCaseType: caseType || null,
      remainSeconds: 300,
      entryReady: false,
      extendedUsed: {},
      createdAt: Date.now(),
      completed: false,
      language,
      evaluation: null,
    });
  },

  setCaseContent: (caseContent: CaseContent) => {
    set({ currentCase: caseContent });
  },

  startMatching: () => {
    set({ stage: 'matching', stageStartedAt: Date.now() });
  },

  completeMatching: () => {
    const profiles = pickMembers(5 + Math.floor(Math.random() * 2));
    const lang = useLanguageStore.getState().lang;
    const isZh = lang === 'zh';
    const membersList: Member[] = [
      {
        id: 'user',
        name: isZh ? '我' : 'Me',
        trait: 'integrator',
        traitLabel: isZh ? '参与者' : 'Participant',
        avatarColor: '#2563EB',
        isUser: true,
        isSpeaking: false,
      },
      ...profiles.map((p) => ({
        id: p.id,
        name: p.name,
        trait: p.trait,
        traitLabel: p.traitLabel,
        avatarColor: p.avatarColor,
        isUser: false,
        isSpeaking: false,
      })),
    ];

    set({
      members: membersList,
      memberProfiles: profiles,
      stage: 'entry',
      stageStartedAt: Date.now(),
      isRunning: false,
    });

    const { addMessage, persistSession } = get();
    addMessage('system', 'System', '#64748B', isZh ? '组员匹配完成，即将开始群面。' : 'Team members matched. Starting group interview shortly.', true);
    persistSession();
  },

  startSession: () => {
    const { addMessage, persistSession, language } = get();
    const isZh = language === 'zh';
    addMessage('system', 'System', '#64748B', isZh ? '计时开始，请仔细阅读案例材料。' : 'Timer started. Please read the case material carefully.', true);
    set({
      stage: 'reading',
      stageStartedAt: Date.now(),
      isRunning: true,
      remainSeconds: 300,
    });
    persistSession();
  },

  advanceStage: () => {
    const state = get();
    const fromStage = state.stage;
    const nextStage = getNextStage(state.stage);

    if (!nextStage || nextStage === 'ended') {
      set({ stage: 'ended', isRunning: false, stageStartedAt: null, remainSeconds: 0, completed: true });
      const { addMessage, persistSession, language } = get();
      const isZhLang = language === 'zh';
      addMessage('system', 'System', '#64748B', isZhLang ? '群面已结束！感谢大家的参与。' : 'Group interview completed! Thank you all for participating.', true);
      persistSession();
      return;
    }

    const labels: Record<string, { zh: string; en: string }> = {
      reading: { zh: '阅读阶段开始，请仔细阅读案例材料。', en: 'Reading phase begins. Please read the case material carefully.' },
      discussion: { zh: '讨论阶段开始，请大家自由发言分享观点。', en: 'Discussion phase begins. Everyone please share your thoughts freely.' },
      summary: { zh: '总结汇报阶段开始，汇报人将进行最终陈述。', en: 'Summary phase begins. The presenter will deliver the final report.' },
    };

    const duration = getStageDuration(nextStage);

    set({
      stage: nextStage,
      stageStartedAt: Date.now(),
      currentSpeakerIndex: -1,
      remainSeconds: duration,
    });

    const { addMessage, members, memberProfiles, persistSession, language: storeLang } = get();
    const isZhLang = storeLang === 'zh';
    const label = labels[nextStage]?.[isZhLang ? 'zh' : 'en'] || `Entering ${nextStage} phase`;
    addMessage('system', 'System', '#64748B', label, true);

    // Stage transition dialogue
    const transition = randomTransition(fromStage, nextStage, isZhLang);
    if (transition) {
      const aiMembers = memberProfiles.length > 0
        ? memberProfiles
        : members.filter((m) => !m.isUser);
      if (aiMembers.length > 0) {
        const speaker = aiMembers[Math.floor(Math.random() * aiMembers.length)];
        setTimeout(() => {
          addMessage(speaker.id, speaker.name, speaker.avatarColor, transition, false, true);
          persistSession();
        }, 1500);
      }
    }
    persistSession();
  },

  addMessage: (senderId, senderName, avatarColor, content, isSystem = false, isTyping = false) => {
    messageCounter++;
    const message: Message = {
      id: `msg-${messageCounter}-${Date.now()}`,
      senderId,
      senderName,
      avatarColor,
      content,
      timestamp: Date.now(),
      isSystem,
      isTyping,
    };
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  addUserMessage: (content) => {
    const { addMessage, persistSession } = get();
    addMessage('user', 'Me', '#2563EB', content);
    persistSession();
  },

  setCurrentSpeaker: (index) => {
    set({ currentSpeakerIndex: index });
  },

  endSession: () => {
    set({ stage: 'ended', isRunning: false, stageStartedAt: null, remainSeconds: 0, completed: true });
    const { addMessage, persistSession, language } = get();
    const isZhLang = language === 'zh';
    addMessage('system', 'System', '#64748B', isZhLang ? '群面已手动结束。' : 'Session ended manually.', true);
    persistSession();
  },

  endStageEarly: () => {
    const { advanceStage } = get();
    advanceStage();
  },

  resetSession: () => {
    set({
      id: null,
      stage: 'idle',
      stageStartedAt: null,
      messages: [],
      members: [],
      currentCase: null,
      currentSpeakerIndex: -1,
      isRunning: false,
      memberProfiles: [],
      selectedCaseType: null,
      remainSeconds: 300,
      entryReady: false,
      extendedUsed: {},
      createdAt: Date.now(),
      completed: false,
    });
  },

  setEntryReady: () => {
    set({ entryReady: true });
  },

  setRemainSeconds: (s: number) => {
    set({ remainSeconds: s });
  },

  setExtendedUsed: (stage: string) => {
    set((state) => ({ extendedUsed: { ...state.extendedUsed, [stage]: true } }));
  },

  restoreSession: (data: SessionSaveData) => {
    const msgCount = data.messages.length;
    messageCounter = msgCount;
    set({
      id: data.id,
      stage: data.stage,
      stageStartedAt: data.stageStartedAt,
      messages: data.messages.map((m) => ({ ...m, isTyping: false })),
      members: data.members,
      currentCase: data.currentCase,
      currentSpeakerIndex: -1,
      isRunning: !data.completed && data.stage !== 'idle' && data.stage !== 'matching' && data.stage !== 'entry' && data.stage !== 'ended',
      memberProfiles: data.memberProfiles,
      selectedCaseType: data.caseType,
      remainSeconds: data.remainSeconds,
      entryReady: data.entryReady,
      extendedUsed: data.extendedUsed || {},
      createdAt: data.createdAt || parseInt(data.id.replace('session-', '')) || Date.now(),
      completed: data.completed,
      language: data.language || 'zh',
      evaluation: data.evaluation || null,
    });
  },

  persistSession: () => {
    const state = get();
    if (!state.id) return;
    const data: SessionSaveData = {
      id: state.id,
      title: state.currentCase?.title || 'Group Interview',
      caseType: state.selectedCaseType,
      stage: state.stage,
      stageStartedAt: state.stageStartedAt,
      remainSeconds: state.remainSeconds,
      messages: state.messages,
      members: state.members,
      currentCase: state.currentCase,
      memberProfiles: state.memberProfiles,
      entryReady: state.entryReady,
      extendedUsed: state.extendedUsed,
      createdAt: state.createdAt,
      updatedAt: Date.now(),
      completed: state.completed,
      language: state.language,
      evaluation: state.evaluation,
    };
    saveSession(data);
  },

  loadSessionData: (id: string) => {
    const data = loadSession(id);
    if (!data) return false;
    get().restoreSession(data);
    return true;
  },

  setEvaluation: (evaluation: EvaluationReport) => {
    set({ evaluation });
  },

  setLanguage: (lang: 'zh' | 'en') => {
    set({ language: lang });
  },
}));

export function calcElapsedSeconds(stageStartedAt: number | null): number {
  if (!stageStartedAt) return 0;
  return Math.floor((Date.now() - stageStartedAt) / 1000);
}

export function calcRemainingSeconds(stageStartedAt: number | null, stage: SessionStage): number {
  const total = getStageDuration(stage);
  const elapsed = calcElapsedSeconds(stageStartedAt);
  return Math.max(0, total - elapsed);
}
