// ============ Member & Personality Types ============

export type MemberTrait =
  | 'framework-leader'
  | 'opponent'
  | 'time-keeper'
  | 'storyteller'
  | 'integrator'
  | 'adjuster';

export interface Member {
  id: string;
  name: string;
  trait: MemberTrait;
  traitLabel: string;
  avatarColor: string;
  isUser: boolean;
  isSpeaking: boolean;
}

export type SessionStage =
  | 'idle'
  | 'matching'
  | 'entry'
  | 'reading'
  | 'discussion'
  | 'summary'
  | 'ended';

export interface StageConfig {
  stage: SessionStage;
  durationSeconds: number;
  label: string;
  nextStage: SessionStage | null;
}

// ============ Message Types ============

export type MessageSender = 'user' | 'system' | string;

export interface Message {
  id: string;
  senderId: MessageSender;
  senderName: string;
  avatarColor: string;
  content: string;
  timestamp: number;
  isSystem: boolean;
  isTyping?: boolean;
}

// ============ Session Persistence ============

export interface SessionSaveData {
  id: string;
  title: string;
  caseType: CaseType | null;
  stage: SessionStage;
  stageStartedAt: number | null;
  remainSeconds: number;
  messages: Message[];
  members: Member[];
  currentCase: CaseContent | null;
  memberProfiles: PersonalityProfile[];
  entryReady: boolean;
  extendedUsed: Record<string, boolean>;
  createdAt: number;
  updatedAt: number;
  completed: boolean;
  language: 'zh' | 'en';
  evaluation?: EvaluationReport | null;
}

// ============ AI Judge Evaluation ============

export interface EvaluationReport {
  overallScore: number;
  dimensionScores: DimensionScores;
  speechEvaluations: SpeechEvaluation[];
  summaryText: string;
  strengths: string[];
  improvements: string[];
  generatedAt: number;
}

export interface DimensionScores {
  participation: number;
  logic: number;
  teamwork: number;
  creativity: number;
  leadership: number;
  communication: number;
}

export interface SpeechEvaluation {
  messageId: string;
  content: string;
  score: number;
  comment: string;
}

export interface SessionMeta {
  id: string;
  title: string;
  caseType: CaseType | null;
  stage: SessionStage;
  stageLabel: string;
  createdAt: number;
  updatedAt: number;
  completed: boolean;
  messageCount: number;
  language: 'zh' | 'en';
  hasEvaluation: boolean;
}

// ============ Case Types (咨询细分) ============

export type CaseType =
  | 'market-entry'
  | 'profitability'
  | 'growth-strategy'
  | 'ma-integration'
  | 'product-strategy'
  | 'custom-free'
  | 'ranking'
  | 'debate';

export interface CaseTypeInfo {
  type: CaseType;
  label: string;
  icon: string; // Lucide icon name
  description: string;
  exampleTitle: string;
}

export const caseTypeRegistry: CaseTypeInfo[] = [
  {
    type: 'market-entry',
    label: '市场进入',
    icon: 'Globe',
    description: '分析是否应进入新市场/新地区，以及如何进入',
    exampleTitle: '某零售品牌进入东南亚市场',
  },
  {
    type: 'profitability',
    label: '盈利提升',
    icon: 'TrendingUp',
    description: '诊断利润下滑原因，制定提升方案',
    exampleTitle: '连锁餐饮利润下滑诊断',
  },
  {
    type: 'growth-strategy',
    label: '增长战略',
    icon: 'Rocket',
    description: '制定收入增长策略，开拓新增长点',
    exampleTitle: '在线教育平台营收增长',
  },
  {
    type: 'ma-integration',
    label: '并购整合',
    icon: 'Link',
    description: '评估并购标的，制定整合方案',
    exampleTitle: '科技公司并购后整合',
  },
  {
    type: 'product-strategy',
    label: '产品策略',
    icon: 'Package',
    description: '产品定位、定价、功能优先级决策',
    exampleTitle: '新消费品牌产品线规划',
  },
  {
    type: 'ranking',
    label: '排序决策',
    icon: 'ListOrdered',
    description: '多选项优先级排序与资源分配',
    exampleTitle: '候选城市总部选址排序',
  },
  {
    type: 'debate',
    label: '辩论评估',
    icon: 'MessageSquare',
    description: '就争议性问题展开辩论，形成共识',
    exampleTitle: '远程办公 vs 办公室办公',
  },
  {
    type: 'custom-free',
    label: '自由定制',
    icon: 'Settings',
    description: '输入你感兴趣的话题，AI为你生成专属Case',
    exampleTitle: '自定义主题',
  },
];

export interface CaseContent {
  id: string;
  title: string;
  type: CaseType;
  typeLabel: string;
  background: string;
  task: string;
  hints: string[];
  timeAllocation: {
    reading: number;
    presentation: number;
    discussion: number;
    summary: number;
  };
}

// ============ AI Provider Types ============

export interface PersonalityProfile {
  id: string;
  trait: MemberTrait;
  traitLabel: string;
  name: string;
  avatarColor: string;
  speakingStyle: string;
  coreDrive: string;
  behaviorRules: string[];
  flaws: string[];
  responseDelay: [number, number];
  verbosity: 'low' | 'medium' | 'high';
  keyPhrases: string[];
  initiationChance: number;
}

export interface ChatContext {
  recentMessages: Message[];
  caseContent: CaseContent;
  currentSpeaker: string | null;
  currentSpeakerName: string | null;
  stage: SessionStage;
  elapsedTime: number;
  discussionRound: number;
}

export interface AIProvider {
  generateResponse(context: ChatContext, personality: PersonalityProfile, stage: SessionStage): Promise<string>;
  generatePresentationResponse(context: ChatContext, personality: PersonalityProfile): Promise<string>;
  generateSummaryResponse(context: ChatContext, personality: PersonalityProfile): Promise<string>;
}

// ============ Session Types ============

export interface SessionState {
  id: string;
  stage: SessionStage;
  stageStartedAt: number | null;
  messages: Message[];
  members: Member[];
  currentCase: CaseContent | null;
  currentSpeakerIndex: number;
  discussionRound: number;
  isRunning: boolean;
  stageDurations: Record<string, number>;
}

// ============ Timer Types ============

export interface TimerState {
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  isWarning: boolean;
}

// ============ Voice Types ============

export interface VoiceState {
  isListening: boolean;
  isSupported: boolean;
  interimText: string;
  finalText: string;
  error: string | null;
}
