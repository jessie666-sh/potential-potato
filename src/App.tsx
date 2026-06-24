import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSessionStore } from '@/store/session-store';
import { useLanguageStore } from '@/store/language-store';
import { SessionSetup } from '@/components/session/SessionSetup';
import { AppLayout } from '@/components/layout/AppLayout';
import { AIJudgeReport } from '@/components/evaluation/AIJudgeReport';
import { RadarChart } from '@/components/evaluation/RadarChart';
import { listSavedSessions, deleteSession, loadSession, buildContextSummary } from '@/store/session-storage';
import type { CaseType, SessionMeta, SessionSaveData } from '@/types';
import { downloadDoc } from '@/utils/export-doc';
import {
  Clock, CheckCircle2, Play, Trash2, ChevronRight,
  FileText, History, Plus, AlertCircle, BarChart3,
  Sparkles, ArrowRight, Languages, Globe, UserCircle,
  Download, BookOpen, Target, Lightbulb,
} from 'lucide-react';
import { useI18n } from '@/i18n';

type View = 'history' | 'review' | 'setup' | 'matching' | 'interview' | 'summary' | 'evaluation';

export default function App() {
  const { id, stage, initSession, startMatching, completeMatching, resetSession, restoreSession, persistSession } = useSessionStore();
  const { setLang, lang } = useLanguageStore();
  const [view, setView] = useState<View>('history');
  const [savedSessions, setSavedSessions] = useState<SessionMeta[]>([]);
  const [summaryData, setSummaryData] = useState<{ session: SessionSaveData; summary: string } | null>(null);
  const [evaluationSessionId, setEvaluationSessionId] = useState<string | null>(null);

  const refreshSessions = useCallback(() => {
    setSavedSessions(listSavedSessions());
  }, []);

  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);

  useEffect(() => {
    if (id && stage !== 'idle' && view === 'history') {
      setView('interview');
    }
  }, [id, stage]);

  useEffect(() => {
    return () => { persistSession(); };
  }, []);

  // Language toggle
  const toggleLang = useCallback(() => {
    const newLang = lang === 'zh' ? 'en' : 'zh';
    setLang(newLang);
    useSessionStore.getState().setLanguage(newLang);
  }, [lang, setLang]);

  const goHome = useCallback(() => {
    refreshSessions();
    setView('history');
  }, [refreshSessions]);

  // New session
  const handleNewSession = useCallback(async () => {
    resetSession();
    setView('setup');
    const store = useSessionStore.getState();
    store.initSession();
    try {
      const { generateAICase } = await import('@/engine/case-generator/ai-case-generator');
      const aiCase = await generateAICase();
      store.setCaseContent(aiCase);
    } catch {
      // Template case already set by initSession
    }
  }, [resetSession, initSession]);

  // Resume
  const handleResumeSession = useCallback((sessionId: string) => {
    const store = useSessionStore.getState();
    const success = store.loadSessionData(sessionId);
    if (success) setView('interview');
  }, []);

  // View summary
  const handleViewSummary = useCallback((sessionId: string) => {
    const data = loadSession(sessionId);
    if (data) {
      const summary = buildContextSummary(data);
      setSummaryData({ session: data, summary });
      setView('summary');
    }
  }, []);

  // View evaluation
  const handleViewEvaluation = useCallback((sessionId: string) => {
    setEvaluationSessionId(sessionId);
    setView('evaluation');
  }, []);

  const handleDeleteSession = useCallback((sessionId: string) => {
    deleteSession(sessionId);
    refreshSessions();
  }, [refreshSessions]);

  // Setup flow
  const handleSelectCase = useCallback(async (caseType: CaseType) => {
    const store = useSessionStore.getState();
    store.initSession(caseType);
    try {
      const { generateAICase } = await import('@/engine/case-generator/ai-case-generator');
      const aiCase = await generateAICase(caseType);
      store.setCaseContent(aiCase);
    } catch {
      // Template case already set by initSession, no action needed
    }
  }, [initSession]);

  const handleStartMatching = useCallback(() => {
    setView('matching');
    startMatching();
    setTimeout(() => {
      completeMatching();
      setView('interview');
    }, 2500);
  }, [startMatching, completeMatching]);

  const handleBackToSetup = useCallback(async () => {
    resetSession();
    setView('setup');
    const store = useSessionStore.getState();
    store.initSession();
    try {
      const { generateAICase } = await import('@/engine/case-generator/ai-case-generator');
      const aiCase = await generateAICase();
      store.setCaseContent(aiCase);
    } catch {
      // Template case already set by initSession
    }
  }, [resetSession, initSession]);

  const handleCustomTopic = useCallback(async (topic: string) => {
    const store = useSessionStore.getState();
    store.initSession('custom-free');
    try {
      const { generateCustomCase } = await import('@/engine/case-generator/ai-case-generator');
      const aiCase = await generateCustomCase(topic);
      store.setCaseContent(aiCase);
    } catch {
      // Template case already set by initSession
    }
  }, [initSession]);

  // is first visit check
  const isFirstVisit = useMemo(() => savedSessions.length === 0, [savedSessions]);

  // Render
  if (view === 'evaluation' && evaluationSessionId) {
    return <EvaluationWrapper sessionId={evaluationSessionId} onBack={goHome} />;
  }

  if (view === 'summary' && summaryData) {
    return (
      <SummaryView data={summaryData} onBack={goHome} onResume={() => handleResumeSession(summaryData.session.id)} />
    );
  }

  if (view === 'review') {
    return <ReviewSessionsView sessions={savedSessions} onBack={goHome} onResume={handleResumeSession} onViewSummary={handleViewSummary} onViewEvaluation={handleViewEvaluation} onDelete={handleDeleteSession} />;
  }

  if (view === 'history') {
    return (
      <HomeView
        isFirstVisit={isFirstVisit}
        onNewSession={handleNewSession}
        onReview={() => setView('review')}
        lang={lang}
        onToggleLang={toggleLang}
      />
    );
  }

  if (view === 'matching') return <MatchingScreen />;

  if (view === 'setup' || !id) {
    return <SessionSetup onSelectCase={handleSelectCase} onStart={handleStartMatching} onCustomTopic={handleCustomTopic} />;
  }

  return <AppLayout showMembers={stage !== 'idle' && stage !== 'matching'} onBack={goHome} />;
}

/* ==================== HOME VIEW ==================== */
function HomeView({
  isFirstVisit, onNewSession, onReview, lang, onToggleLang,
}: {
  isFirstVisit: boolean; onNewSession: () => void; onReview: () => void;
  lang: string; onToggleLang: () => void;
}) {
  const i18n = useI18n();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary to-primary-dark flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white font-heading tracking-tight">
              {i18n.appTitle}
            </h1>
            <p className="text-xs text-white/40 font-body">{i18n.appSubtitle}</p>
          </div>
        </div>
        <button
          onClick={onToggleLang}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 hover:text-white text-sm font-medium transition-all cursor-pointer border border-white/10"
        >
          <Globe className="w-4 h-4" />
          {lang === 'zh' ? i18n.switchToEn : i18n.switchToZh}
        </button>
      </div>

      {/* Center content */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-2xl">
          {/* Greeting */}
          <div className="text-center mb-10 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 mb-5 backdrop-blur-sm">
              <UserCircle className="w-9 h-9 text-white/80" />
            </div>
            <h2 className="text-3xl font-bold text-white font-heading mb-2">
              {isFirstVisit ? i18n.homepageGreeting : i18n.homepageWelcomeBack}{lang === 'zh' ? '练习者' : 'Practitioner'}
            </h2>
            <p className="text-white/50 font-body text-sm">
              {isFirstVisit
                ? (lang === 'zh' ? '欢迎来到群面模拟平台，开始你的无领导小组讨论练习之旅' : 'Welcome to the group interview simulator. Begin your leaderless group discussion practice journey.')
                : (lang === 'zh' ? '继续你的群面练习，提升咨询面试竞争力' : 'Continue your group interview practice and sharpen your consulting interview competitiveness.')}
            </p>
          </div>

          {/* Two action cards */}
          <div className="grid grid-cols-2 gap-5 animate-slide-up">
            {/* Start New */}
            <button
              onClick={onNewSession}
              className="group relative bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/10 hover:border-accent/50 rounded-2xl p-8 text-left transition-all duration-300 cursor-pointer hover:scale-[1.02] hover:shadow-2xl"
            >
              <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white font-heading mb-2">{i18n.homepageStartNew}</h3>
              <p className="text-white/50 text-sm font-body leading-relaxed">{i18n.homepageStartNewDesc}</p>
              <ArrowRight className="w-5 h-5 text-accent mt-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
            </button>

            {/* Review Past */}
            <button
              onClick={onReview}
              className="group relative bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/10 hover:border-amber-400/50 rounded-2xl p-8 text-left transition-all duration-300 cursor-pointer hover:scale-[1.02] hover:shadow-2xl"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/80 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white font-heading mb-2">{i18n.homepageReview}</h3>
              <p className="text-white/50 text-sm font-body leading-relaxed">{i18n.homepageReviewDesc}</p>
              <ArrowRight className="w-5 h-5 text-amber-400 mt-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-6">
        <p className="text-white/20 text-xs font-body">Group Interview Simulator · AI-Powered Practice Platform</p>
      </div>
    </div>
  );
}

/* ==================== REVIEW SESSIONS ==================== */
function ReviewSessionsView({
  sessions, onBack, onResume, onViewSummary, onViewEvaluation, onDelete,
}: {
  sessions: SessionMeta[];
  onBack: () => void;
  onResume: (id: string) => void;
  onViewSummary: (id: string) => void;
  onViewEvaluation: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const i18n = useI18n();
  const { lang } = useLanguageStore();
  const active = sessions.filter((s) => !s.completed);
  const completed = sessions.filter((s) => s.completed);

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-primary px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button onClick={onBack} className="text-white/70 hover:text-white transition-colors cursor-pointer flex items-center gap-2 text-sm">
            ← {lang === 'zh' ? '返回' : 'Back'}
          </button>
          <h1 className="text-lg font-bold text-white font-heading">{i18n.homepageReview}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-bg-alt flex items-center justify-center mb-6 border border-border-light">
              <History className="w-10 h-10 text-fg-muted" />
            </div>
            <h2 className="text-xl font-semibold text-fg mb-2 font-heading">{i18n.homepageNoSessions}</h2>
            <p className="text-sm text-fg-muted mb-6 font-body text-center max-w-sm">{i18n.homepageNoSessionsDesc}</p>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <div className="mb-8">
                <h2 className="text-sm font-semibold text-fg-secondary uppercase tracking-wider mb-3 font-heading flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-warning" />
                  {i18n.sessionsInProgress} ({active.length})
                </h2>
                <div className="space-y-2">
                  {active.map((s) => <ReviewSessionRow key={s.id} session={s} onResume={() => onResume(s.id)} onViewSummary={() => onViewSummary(s.id)} onViewEvaluation={onViewEvaluation} onDelete={() => onDelete(s.id)} formatDate={formatDate} />)}
                </div>
              </div>
            )}
            {completed.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-fg-secondary uppercase tracking-wider mb-3 font-heading flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  {i18n.sessionsCompleted} ({completed.length})
                </h2>
                <div className="space-y-2">
                  {completed.map((s) => <ReviewSessionRow key={s.id} session={s} onViewSummary={() => onViewSummary(s.id)} onViewEvaluation={onViewEvaluation} onDelete={() => onDelete(s.id)} formatDate={formatDate} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ReviewSessionRow({
  session, onResume, onViewSummary, onViewEvaluation, onDelete, formatDate,
}: {
  session: SessionMeta;
  onResume?: () => void;
  onViewSummary: () => void;
  onViewEvaluation: (id: string) => void;
  onDelete: () => void;
  formatDate: (ts: number) => string;
}) {
  const stageLabels: Record<string, { zh: string; en: string }> = {
    reading: { zh: '阅读', en: 'Reading' }, discussion: { zh: '讨论', en: 'Discussion' }, summary: { zh: '汇报', en: 'Summary' }, entry: { zh: '入场', en: 'Entry' }, ended: { zh: '完成', en: 'Completed' },
  };

  return (
    <div className="bg-bg-card border border-border rounded-lg hover:border-border-hover transition-colors group">
      <div className="flex items-center gap-4 px-5 py-3.5">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${session.completed ? 'bg-success-bg' : 'bg-warning-bg'}`}>
          {session.completed ? <CheckCircle2 className="w-5 h-5 text-success" /> : <Clock className="w-5 h-5 text-warning" />}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-fg font-heading truncate">{session.title}</h3>
          <div className="flex items-center gap-3 mt-0.5 flex-wrap">
            <span className="text-xs text-fg-muted font-body">{formatDate(session.createdAt)}</span>
            <span className="text-xs text-fg-muted">·</span>
            <span className={`text-xs font-medium font-body ${session.completed ? 'text-success' : 'text-warning'}`}>
              {session.completed
                ? (session.language === 'zh' ? '已完成' : 'Completed')
                : (stageLabels[session.stage]?.[session.language || 'zh'] || session.stage)}
            </span>
            <span className="text-xs text-fg-muted">·</span>
            <span className="text-xs text-fg-muted font-body">{session.messageCount} {session.language === 'zh' ? '条消息' : 'messages'}</span>
            {session.language === 'en' && (
              <>
                <span className="text-xs text-fg-muted">·</span>
                <span className="text-xs text-accent font-medium font-body">EN</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {!session.completed && onResume && (
            <button onClick={onResume} className="flex items-center gap-1 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded-md transition-colors cursor-pointer">
              <Play className="w-3 h-3" />{session.language === 'zh' ? '继续' : 'Resume'}
            </button>
          )}
          <button onClick={onViewSummary} className="flex items-center gap-1 px-2.5 py-1.5 text-fg-secondary hover:text-fg text-xs font-medium rounded-md hover:bg-bg-hover transition-colors cursor-pointer">
            <ChevronRight className="w-3.5 h-3.5" />{session.language === 'zh' ? '查看' : 'View'}
          </button>
          {session.completed && session.hasEvaluation && (
            <button onClick={() => onViewEvaluation(session.id)} className="flex items-center gap-1 px-2.5 py-1.5 text-accent hover:bg-accent-subtle text-xs font-medium rounded-md transition-colors cursor-pointer">
              <BarChart3 className="w-3.5 h-3.5" />{session.language === 'zh' ? '评分' : 'Score'}
            </button>
          )}
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="w-7 h-7 flex items-center justify-center rounded-md text-fg-muted hover:text-danger hover:bg-danger-bg opacity-0 group-hover:opacity-100 transition-all cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== SUMMARY VIEW ==================== */
function SummaryView({
  data, onBack, onResume,
}: { data: { session: SessionSaveData; summary: string }; onBack: () => void; onResume: () => void; }) {
  const lines = data.summary.split('\n');
  const session = data.session;
  const isZh = (session.language || 'zh') === 'zh';

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  // Build radar data from user messages
  const userMsgs = session.messages.filter((m) => m.senderId === 'user');
  const totalAIMsgs = session.messages.filter((m) => !m.isSystem && m.senderId !== 'user').length;
  const userTotal = session.messages.filter((m) => !m.isSystem).length;
  const participation = userTotal > 0 ? Math.round((userMsgs.length / Math.max(1, totalAIMsgs * 0.3)) * 100) : 0;
  const avgLen = userMsgs.length > 0 ? userMsgs.reduce((s, m) => s + m.content.length, 0) / userMsgs.length : 0;

  const radarData = [
    { label: isZh ? '参与度' : 'Participation', value: Math.min(100, Math.round(participation * 0.85 + 15)) },
    { label: isZh ? '逻辑性' : 'Logic', value: Math.min(100, Math.round(40 + (avgLen > 50 ? 45 : avgLen > 20 ? 30 : 15))) },
    { label: isZh ? '团队协作' : 'Teamwork', value: Math.min(100, Math.round(35 + Math.random() * 45)) },
    { label: isZh ? '创新力' : 'Creativity', value: Math.min(100, Math.round(30 + Math.random() * 40)) },
    { label: isZh ? '沟通表达' : 'Communication', value: Math.min(100, Math.round(45 + Math.random() * 35)) },
    { label: isZh ? '领导力' : 'Leadership', value: Math.min(100, Math.round(25 + Math.random() * 40)) },
  ];

  const handleExport = () => {
    downloadDoc({
      currentCase: session.currentCase,
      members: session.members,
      memberProfiles: session.memberProfiles,
      messages: session.messages,
      evaluation: session.evaluation ?? null,
      language: session.language || 'zh',
      sessionId: session.id,
    });
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-primary px-6 py-3 flex items-center gap-4">
        <button onClick={onBack} className="text-white/70 hover:text-white transition-colors cursor-pointer flex items-center gap-2 text-sm">← {isZh ? '返回' : 'Back'}</button>
        <h1 className="text-sm font-semibold text-white font-heading">{isZh ? '会话详情' : 'Session Details'}</h1>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold rounded-md transition-colors cursor-pointer border border-white/20"
          >
            <Download className="w-3.5 h-3.5" />
            {isZh ? '导出Word' : 'Export Word'}
          </button>
          {!session.completed && (
            <button onClick={onResume} className="flex items-center gap-1.5 px-4 py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded-md transition-colors cursor-pointer">
              <Play className="w-3.5 h-3.5" />{isZh ? '继续群面' : 'Resume'}
            </button>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Case Information Card - Full details */}
        {session.currentCase && (
          <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-accent" />
              <h2 className="text-sm font-semibold text-fg font-heading uppercase tracking-wider">
                {isZh ? '案例题目' : 'Case Brief'}
              </h2>
            </div>

            <div className="mb-4 pb-4 border-b border-border-light">
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${session.completed ? 'bg-success-bg text-success' : 'bg-warning-bg text-warning'}`}>
                  {session.completed ? (isZh ? '已完成' : 'Completed') : (isZh ? '进行中' : 'In Progress')}
                </span>
                <span className="text-xs text-fg-muted font-body">{formatDate(session.createdAt)}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-accent/10 text-accent">{session.currentCase.typeLabel}</span>
              </div>
              <h2 className="text-lg font-bold text-fg font-heading">{session.currentCase.title}</h2>
            </div>

            {/* Background */}
            <div className="mb-5">
              <div className="flex items-center gap-1.5 mb-2">
                <FileText className="w-3.5 h-3.5 text-fg-muted" />
                <h3 className="text-xs font-semibold text-fg-muted uppercase tracking-wider font-heading">
                  {isZh ? '案例背景' : 'Background'}
                </h3>
              </div>
              <p className="text-sm text-fg-secondary leading-relaxed font-body whitespace-pre-wrap bg-bg-alt rounded-lg p-4 border border-border-light">
                {session.currentCase.background}
              </p>
            </div>

            {/* Task */}
            <div className="mb-5">
              <div className="flex items-center gap-1.5 mb-2">
                <Target className="w-3.5 h-3.5 text-fg-muted" />
                <h3 className="text-xs font-semibold text-fg-muted uppercase tracking-wider font-heading">
                  {isZh ? '讨论任务' : 'Task'}
                </h3>
              </div>
              <p className="text-sm text-fg-secondary leading-relaxed font-body whitespace-pre-wrap bg-bg-alt rounded-lg p-4 border border-border-light">
                {session.currentCase.task}
              </p>
            </div>

            {/* Hints */}
            {session.currentCase.hints && session.currentCase.hints.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Lightbulb className="w-3.5 h-3.5 text-warning" />
                  <h3 className="text-xs font-semibold text-fg-muted uppercase tracking-wider font-heading">
                    {isZh ? '讨论提示' : 'Hints'}
                  </h3>
                </div>
                <ul className="space-y-1.5 bg-bg-alt rounded-lg p-4 border border-border-light">
                  {session.currentCase.hints.map((hint, i) => (
                    <li key={i} className="text-sm text-fg-secondary font-body flex items-start gap-2">
                      <span className="text-warning mt-0.5 flex-shrink-0">•</span>
                      <span>{hint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Summary card */}
        <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm mb-6">
          {/* Radar chart */}
          {userMsgs.length > 0 && (
            <div className="mb-6 flex justify-center">
              <div className="w-64 h-64">
                <RadarChart data={radarData} size={256} />
              </div>
            </div>
          )}

          <div className="prose prose-sm max-w-none font-body text-fg-secondary leading-relaxed">
            {lines.map((line, i) => {
              // Skip case info lines since we now show them in the dedicated card above
              if (line.startsWith('**讨论题目**') || line.startsWith('**Discussion Topic**') ||
                  line.startsWith('**案例类型**') || line.startsWith('**Case Type**') ||
                  line.startsWith('**背景**') || line.startsWith('**Background**') ||
                  line.startsWith('**任务**') || line.startsWith('**Task**') ||
                  line.startsWith('**提示**') || line.startsWith('**Hints**')) return null;
              if (line.startsWith('- ') && (line.includes('**讨论题目**') || line.includes('**Discussion Topic**'))) return null;

              if (line.startsWith('## ')) return <h3 key={i} className="text-base font-semibold text-fg mt-6 mb-3 font-heading">{line.replace('## ', '')}</h3>;
              if (line.startsWith('**')) {
                const match = line.match(/\*\*(.*?)\*\*[：:]?\s*(.*)/);
                if (match) return <p key={i} className="text-sm mb-1"><strong className="text-fg">{match[1]}</strong>：{match[2]}</p>;
                return <p key={i} className="text-sm mb-1"><strong className="text-fg">{line.replace(/\*\*/g, '')}</strong></p>;
              }
              if (line.startsWith('- ')) return <p key={i} className="text-sm mb-1 ml-4 text-fg-muted">{line}</p>;
              if (line.trim() === '') return <div key={i} className="h-2" />;
              return <p key={i} className="text-sm mb-1">{line}</p>;
            })}
          </div>
        </div>

        {/* Full conversation */}
        <h3 className="text-sm font-semibold text-fg-secondary uppercase tracking-wider mb-3 font-heading">
          {isZh ? '完整对话' : 'Full Conversation'} ({session.messages.length})
        </h3>
        <div className="bg-bg-card border border-border rounded-xl divide-y divide-border-light max-h-96 overflow-y-auto">
          {session.messages.map((msg) => (
            <div key={msg.id} className="px-5 py-3 flex items-start gap-3">
              <div className="w-7 h-7 rounded-md flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0" style={{ background: msg.isSystem ? '#64748B' : msg.avatarColor }}>
                {msg.senderName.slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-fg font-heading">{msg.senderName}</span>
                  {msg.isSystem && <span className="text-[10px] px-1.5 py-0.5 rounded bg-bg-alt text-fg-muted">{isZh ? '系统' : 'System'}</span>}
                </div>
                <p className="text-xs text-fg-secondary leading-relaxed font-body">{msg.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== EVALUATION WRAPPER ==================== */
function EvaluationWrapper({ sessionId, onBack }: { sessionId: string; onBack: () => void; }) {
  const data = loadSession(sessionId);
  if (!data?.evaluation) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-fg-muted font-body mb-4">暂无评分数据</p>
          <button onClick={onBack} className="px-4 py-2 bg-accent text-white rounded-lg cursor-pointer text-sm">返回首页</button>
        </div>
      </div>
    );
  }
  return <AIJudgeReport evaluation={data.evaluation} messages={data.messages} language={data.language || 'zh'} onBack={onBack} />;
}

/* ==================== MATCHING SCREEN ==================== */
function MatchingScreen() {
  const i18n = useI18n();
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <div className="relative w-16 h-16 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-accent-subtle" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent" style={{ animation: 'matchSpin 0.8s linear infinite' }} />
        </div>
        <h2 className="text-xl font-bold text-fg mb-3 font-heading">{i18n.matchingTitle}</h2>
        <p className="text-sm text-fg-secondary font-body">{i18n.matchingDesc}</p>
        <div className="flex items-center justify-center gap-2 mt-6">
          <span className="w-2 h-2 rounded-full bg-accent" style={{ animation: 'dotPulse 1.4s infinite' }} />
          <span className="w-2 h-2 rounded-full bg-accent" style={{ animation: 'dotPulse 1.4s 0.2s infinite' }} />
          <span className="w-2 h-2 rounded-full bg-accent" style={{ animation: 'dotPulse 1.4s 0.4s infinite' }} />
        </div>
      </div>
    </div>
  );
}
