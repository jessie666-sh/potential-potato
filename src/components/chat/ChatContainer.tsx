import { useEffect, useCallback, useRef, useState } from 'react';
import { useSessionStore } from '@/store/session-store';
import { useAISimulation } from '@/hooks/useAISimulation';
import { useTimer } from '@/hooks/useTimer';
import { getStageDuration } from '@/engine/session/session-state-machine';
import { generateEvaluation } from '@/engine/ai/response-generator';
import { MessageList } from './MessageList';
import { VoiceInputBar } from './VoiceInputBar';
import { CaseCard } from '../session/CaseCard';
import type { SessionStage, ChatContext } from '@/types';
import { Clock, FileText, MessageSquare, PenTool, CheckCircle2, Play, Timer, Plus, SkipForward, Download } from 'lucide-react';
import { useI18n } from '@/i18n';
import { downloadDoc } from '@/utils/export-doc';

/* ===== Timer overlay ===== */
function TimerOverlay({ remaining, stage, onDone }: { remaining: number; stage: SessionStage; onDone: () => void; }) {
  const [phase, setPhase] = useState<'center' | 'flying' | 'done'>('center');
  const i18n = useI18n();
  const label = stage === 'reading' ? i18n.readingPhase : stage === 'discussion' ? i18n.discussionPhase : i18n.summaryPhase;

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('flying'), 1800);
    const t2 = setTimeout(() => { setPhase('done'); onDone(); }, 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  if (phase === 'done') return null;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-bg/90 backdrop-blur-sm transition-opacity duration-300 ${phase === 'flying' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
      <div className={`flex flex-col items-center gap-5 ${phase === 'center' ? 'animate-timer-center-in' : 'animate-timer-fly'}`}>
        <div className="flex items-center gap-3 bg-bg-card rounded-2xl px-8 py-6 shadow-theme-lg border border-border-light">
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center"><Timer className="w-6 h-6 text-white" /></div>
          <div>
            <p className="text-sm font-semibold text-fg-secondary font-heading">{label}</p>
            <p className="text-4xl font-bold text-fg font-mono tracking-wider tabular-nums animate-timer-breathe">{formatTime(remaining)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Entry greeting bubble ===== */
function EntryGreetingBubble({ name, avatarColor, greeting, delay }: { name: string; avatarColor: string; greeting: string; delay: number; }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  if (!visible) return null;
  return (
    <div className="flex items-start gap-3 mb-3 animate-bubble-in">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-semibold flex-shrink-0" style={{ background: `linear-gradient(135deg, ${avatarColor}, ${avatarColor}cc)` }}>{name.slice(0, 2)}</div>
      <div className="bg-bg-card border border-border-light rounded-xl rounded-tl-sm px-4 py-2.5 shadow-theme-sm max-w-[320px]">
        <p className="text-xs font-semibold text-fg-muted mb-0.5 font-heading">{name}</p>
        <p className="text-sm text-fg-secondary font-body">{greeting}</p>
      </div>
    </div>
  );
}

/* ===== Main ChatContainer ===== */
export function ChatContainer() {
  const {
    stage, isRunning, members, memberProfiles,
    advanceStage, addUserMessage, startSession,
    setEntryReady, entryReady,
    endStageEarly, extendedUsed, setExtendedUsed, persistSession,
    messages, setEvaluation, language,
  } = useSessionStore();
  const { startDiscussion, stopSimulation } = useAISimulation();
  const hasStartedStage = useRef<Record<string, boolean>>({});
  const [showTimerOverlay, setShowTimerOverlay] = useState(false);
  const [timerOverlayDone, setTimerOverlayDone] = useState(false);
  const [caseVisible, setCaseVisible] = useState(false);
  const [presenterVoted, setPresenterVoted] = useState(false);
  const [nominatedPresenter, setNominatedPresenter] = useState<string | null>(null);
  const [evaluationTriggered, setEvaluationTriggered] = useState(false);
  const [isUserPresenting, setIsUserPresenting] = useState(false);
  const [userSupplements, setUserSupplements] = useState(false);

  const i18n = useI18n();
  const isZh = language === 'zh';

  const handleStageComplete = useCallback(() => {
    advanceStage();
    persistSession();
  }, [advanceStage, persistSession]);

  const { remaining, isWarning, start, reset, extend } = useTimer(handleStageComplete);

  const stageConfig: Record<SessionStage, { label: string; subLabel: string; Icon: typeof Clock }> = {
    idle: { label: isZh ? '等待中' : 'Waiting', subLabel: '', Icon: Clock },
    matching: { label: isZh ? '匹配中' : 'Matching', subLabel: isZh ? '正在匹配组员...' : 'Matching team members...', Icon: Clock },
    entry: { label: i18n.entryTitle, subLabel: i18n.entrySubtitle, Icon: Clock },
    reading: { label: i18n.readingPhase, subLabel: i18n.readingSubLabel, Icon: FileText },
    discussion: { label: i18n.discussionPhase, subLabel: i18n.discussionSubLabel, Icon: MessageSquare },
    summary: { label: i18n.summaryPhase, subLabel: i18n.summarySubLabel, Icon: PenTool },
    ended: { label: i18n.completed, subLabel: '', Icon: CheckCircle2 },
  };

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Detect nominated presenter from last discussion messages
  useEffect(() => {
    if (stage === 'summary') {
      // Scan last 8 non-system, non-user messages for names
      const recent = [...messages].reverse().filter((m) => !m.isSystem && m.senderId !== 'user').slice(0, 8);
      const aiNames = memberProfiles.map((p) => p.name);

      // Check if any AI name is mentioned in the context of presenting
      for (const msg of recent) {
        for (const name of aiNames) {
          const contentLower = msg.content.toLowerCase();
          const nameLower = name.toLowerCase();
          if (contentLower.includes(nameLower)) {
            // Check if the context is about presenting/summarizing
            if (/present|summar|report|lead|汇报|总结|代表|发言|最后.*说|你来|让他/.test(contentLower)) {
              setNominatedPresenter(name);
              return;
            }
          }
        }
      }
      // If no clear nomination found, check for any reference to a person in context
      for (const msg of recent) {
        if (/let.*present|我来汇报|我来总结|i.{0,10}present|i.{0,10}summarize/i.test(msg.content)) {
          const speaker = memberProfiles.find((p) => p.id === msg.senderId);
          if (speaker) {
            setNominatedPresenter(speaker.name);
            return;
          }
        }
      }
      setNominatedPresenter(null);
    }
  }, [stage, messages, memberProfiles]);

  // Trigger AI evaluation when session ends
  useEffect(() => {
    if (stage === 'ended' && !evaluationTriggered) {
      setEvaluationTriggered(true);
      const store = useSessionStore.getState();
      const ctx: ChatContext = {
        recentMessages: messages,
        caseContent: store.currentCase!,
        currentSpeaker: null,
        currentSpeakerName: null,
        stage: 'ended',
        elapsedTime: 0,
        discussionRound: messages.filter((m) => m.senderId !== 'system').length,
      };
      const evalReport = generateEvaluation(ctx, language);

      // Add AI judge commentary messages
      const userMsgCount = evalReport.speechEvaluations.length;
      const isZh = language === 'zh';

      // Judge intro message
      store.addMessage(
        'judge',
        isZh ? 'AI评委' : 'AI Judge',
        '#8B5CF6',
        isZh
          ? `群面已结束。我是本次群面的AI评委，现在为大家进行整体点评。`
          : `The group interview has concluded. I am the AI judge and will now provide the overall evaluation.`,
        true
      );

      // Judge overall comment
      store.addMessage(
        'judge',
        isZh ? 'AI评委' : 'AI Judge',
        '#8B5CF6',
        evalReport.summaryText,
        false,
        true
      );

      // Judge dimension breakdown
      const dimLabels = isZh
        ? { participation: '参与度', logic: '逻辑性', teamwork: '团队协作', creativity: '创新力', leadership: '领导力', communication: '沟通表达' }
        : { participation: 'Participation', logic: 'Logic', teamwork: 'Teamwork', creativity: 'Creativity', leadership: 'Leadership', communication: 'Communication' };
      const dimBreakdown = Object.entries(evalReport.dimensionScores)
        .map(([key, score]) => `• ${dimLabels[key as keyof typeof dimLabels]}: ${score}/100`)
        .join('\n');
      store.addMessage(
        'judge',
        isZh ? 'AI评委' : 'AI Judge',
        '#8B5CF6',
        (isZh ? '以下是各维度详细评分：\n' : 'Here are the detailed dimension scores:\n') + dimBreakdown + '\n\n' +
        (isZh ? `你共发言${userMsgCount}次，总体评分 ${evalReport.overallScore}/100 分。` : `You spoke ${userMsgCount} time(s). Overall score: ${evalReport.overallScore}/100.`),
        false,
        true
      );

      setEvaluation(evalReport);
      persistSession();
    }
  }, [stage, evaluationTriggered, messages, language, setEvaluation, persistSession]);

  // Handle "Ready" button
  const handleReady = useCallback(() => {
    setEntryReady();
    setShowTimerOverlay(true);
    setTimeout(() => setCaseVisible(true), 2600);
    persistSession();
  }, [setEntryReady, persistSession]);

  const handleTimerOverlayDone = useCallback(() => {
    setTimerOverlayDone(true);
    startSession();
  }, [startSession]);

  // Each stage startup
  useEffect(() => {
    if (!isRunning || stage === 'idle' || stage === 'matching' || stage === 'entry' || stage === 'ended') return;
    if (hasStartedStage.current[stage]) return;
    hasStartedStage.current[stage] = true;

    const duration = getStageDuration(stage);
    if (duration > 0) start(duration);

    if (stage === 'discussion') {
      setTimeout(() => startDiscussion(), 2000);
    }
  }, [stage, isRunning, start, startDiscussion]);

  // Cleanup
  useEffect(() => {
    return () => { stopSimulation(); reset(); };
  }, [stopSimulation, reset]);

  // Auto-save
  useEffect(() => {
    const handleBeforeUnload = () => { persistSession(); };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [persistSession]);

  const handleSend = useCallback((text: string) => {
    if (stage === 'reading' || stage === 'entry' || stage === 'ended' || stage === 'matching') return;
    addUserMessage(text);
  }, [stage, addUserMessage]);

  // Vote for presenter
  const handleVotePresenter = useCallback(() => {
    setPresenterVoted(true);
    if (nominatedPresenter) {
      const systemMsg = isZh
        ? `✓ 团队一致同意由 ${nominatedPresenter} 进行总结汇报`
        : `✓ Team unanimously agrees that ${nominatedPresenter} will deliver the summary presentation`;
      useSessionStore.getState().addMessage('system', 'System', '#64748B', systemMsg, true);
    }
    persistSession();
  }, [nominatedPresenter, persistSession, isZh]);

  const handleSelfPresent = useCallback(() => {
    setPresenterVoted(true);
    setIsUserPresenting(true);
    stopSimulation(); // Stop any AI speech when user presents
    const systemMsg = isZh
      ? '✓ 你主动承担了总结汇报的任务'
      : '✓ You have volunteered to deliver the summary presentation';
    useSessionStore.getState().addMessage('system', 'System', '#64748B', systemMsg, true);
    persistSession();
  }, [persistSession, isZh, stopSimulation]);

  const handleAddSupplement = useCallback(() => {
    setUserSupplements(true);
    setIsUserPresenting(true);
    stopSimulation(); // Stop any AI speech
    const systemMsg = isZh
      ? '✓ 你请求进行补充发言'
      : '✓ You requested to add supplementary comments';
    useSessionStore.getState().addMessage('system', 'System', '#64748B', systemMsg, true);
    persistSession();
  }, [persistSession, isZh, stopSimulation]);

  // Hidden extend
  const handleExtend = useCallback(() => {
    if (extendedUsed?.[stage] || stage === 'entry' || stage === 'idle' || stage === 'matching' || stage === 'ended') return;
    setExtendedUsed(stage);
    extend(180);
    persistSession();
  }, [extendedUsed, stage, extend, setExtendedUsed, persistSession]);

  const handleEndEarly = useCallback(() => {
    endStageEarly();
    persistSession();
  }, [endStageEarly, persistSession]);

  const isInputDisabled = stage === 'reading' || stage === 'entry' || stage === 'ended' || stage === 'matching';
  const config = stageConfig[stage];
  const IconComponent = config.Icon;
  const canEndEarly = stage === 'reading' || stage === 'discussion' || stage === 'summary';
  const isSummaryStage = stage === 'summary';

  // ===== Entry Stage =====
  if (stage === 'entry') {
    const aiMembers = members.filter((m) => !m.isUser);
    const greetingPool = isZh
      ? ['大家好，很高兴在同一组！', '嗨团队～期待和大家一起讨论', '各位好，这个案例很有意思', '哈喽，希望我们合作愉快', '大家好，我会积极参与讨论的', '很高兴认识各位！']
      : ['Hi everyone, glad to be on the same team!', 'Hey team, looking forward to working together!', 'Hello all, excited to tackle this case with you.', 'Hi, let us put our heads together and come up with something great.', 'Great to meet everyone, this should be fun!', 'Hey there, ready to dive into this case.'];

    return (
      <div className="flex-1 flex flex-col h-full bg-bg">
        <div className="bg-bg-card border-b border-border-light px-6 py-3 flex items-center flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent-subtle flex items-center justify-center"><IconComponent className="w-5 h-5 text-accent" /></div>
            <div>
              <h2 className="text-sm font-semibold text-fg-secondary font-heading">{i18n.entryTitle}</h2>
              <p className="text-xs text-fg-muted font-body">{i18n.entrySubtitle}</p>
            </div>
          </div>
          <div className="ml-auto text-xs text-fg-muted font-body">{members.length} {i18n.entryMembersReady}</div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-lg mx-auto">
            <div className="text-center mb-6">
              <div className="inline-block bg-bg-alt border border-border-light rounded-full px-4 py-1.5 text-xs text-fg-muted font-body">{i18n.entryTeamAssembled}</div>
            </div>
            {aiMembers.map((member, i) => (
              <EntryGreetingBubble key={member.id} name={member.name} avatarColor={member.avatarColor} greeting={greetingPool[i % greetingPool.length]} delay={500 + i * 600} />
            ))}
            {!entryReady && (
              <div className="text-center mt-8 animate-fade-in" style={{ animationDelay: `${500 + aiMembers.length * 600 + 400}ms`, opacity: 0 }}>
                <button onClick={handleReady} className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl shadow-theme-md hover:shadow-theme-lg transition-all duration-200 cursor-pointer animate-ready-pulse font-heading text-base">
                  <Play className="w-5 h-5" />{i18n.entryReady}
                </button>
                <p className="text-xs text-fg-muted mt-3 font-body">{i18n.entryReadyHint}</p>
              </div>
            )}
            {entryReady && (
              <div className="text-center mt-8 text-sm text-fg-muted font-body animate-fade-in">{i18n.entryStartingSoon}</div>
            )}
          </div>
        </div>

        {showTimerOverlay && !timerOverlayDone && <TimerOverlay remaining={300} stage="reading" onDone={handleTimerOverlayDone} />}
      </div>
    );
  }

  // ===== Normal interview phase =====
  return (
    <div className="flex-1 flex flex-col h-full bg-bg">
      {/* Timer Bar */}
      <div className="bg-bg-card border-b border-border-light px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isWarning ? 'bg-danger-bg' : 'bg-accent-subtle'}`}>
            <IconComponent className={`w-5 h-5 ${isWarning ? 'text-danger' : 'text-accent'}`} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-fg-secondary font-heading">{config.label}</h2>
            {stage !== 'idle' && stage !== 'matching' && stage !== 'ended' && (
              <p className="text-xs text-fg-muted font-body">{config.subLabel}</p>
            )}
          </div>
        </div>

        {stage !== 'idle' && stage !== 'matching' && stage !== 'ended' && (
          <div className="flex items-center gap-2">
            {canEndEarly && (
              <button onClick={handleEndEarly} title={isZh ? '提前结束本阶段' : 'End this stage early'} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border hover:border-border-hover bg-bg-alt hover:bg-bg-hover text-fg-secondary text-xs font-medium transition-all duration-200 cursor-pointer">
                <SkipForward className="w-3.5 h-3.5" />
                <span>{i18n.skip}</span>
              </button>
            )}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all font-mono ${isWarning ? 'bg-danger-bg border-danger/20 text-danger' : 'bg-bg-alt border-border-light text-fg'}`}>
              <Clock className={`w-4 h-4 ${isWarning ? 'text-danger' : 'text-fg-muted'}`} />
              <span className={`text-xl font-bold tracking-wider ${isWarning ? 'animate-pulse' : ''}`}>{formatTime(remaining)}</span>
            </div>
            {!extendedUsed?.[stage] && (
              <button onClick={handleExtend} title={isZh ? '延长3分钟' : 'Extend 3 min'} className="extend-hint opacity-0 w-6 h-6 rounded flex items-center justify-center hover:bg-bg-alt transition-colors cursor-pointer group">
                <Plus className="w-3 h-3 text-fg-muted group-hover:text-accent" />
              </button>
            )}
          </div>
        )}

        {stage === 'ended' && (
          <div className="px-4 py-2 rounded-lg bg-success-bg text-success font-medium text-sm border border-success/10">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />{i18n.completed}</span>
          </div>
        )}
      </div>

      {/* Case Card */}
      {stage !== 'idle' && stage !== 'matching' && stage !== 'ended' && caseVisible && (
        <div className="flex-shrink-0 pt-3"><CaseCard /></div>
      )}

      {/* Messages */}
      <MessageList />

      {/* Input */}
      {stage !== 'idle' && stage !== 'matching' && stage !== 'ended' && (
        <VoiceInputBar
          onSend={handleSend}
          disabled={isInputDisabled}
          summaryMode={isSummaryStage}
          nominatedPresenter={nominatedPresenter}
          onVotePresenter={handleVotePresenter}
          onSelfPresent={handleSelfPresent}
          presenterVoted={presenterVoted}
          isUserPresenting={isUserPresenting}
          onStartPresenting={() => setIsUserPresenting(true)}
          onAddSupplement={handleAddSupplement}
        />
      )}

      {stage === 'ended' && (
        <div className="border-t border-border-light bg-bg-card px-4 py-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                const store = useSessionStore.getState();
                downloadDoc({
                  currentCase: store.currentCase,
                  members: store.members,
                  memberProfiles: store.memberProfiles,
                  messages: store.messages,
                  evaluation: store.evaluation,
                  language: store.language,
                  sessionId: store.id || 'session',
                });
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-bg-alt text-accent font-semibold rounded-lg border-2 border-accent shadow-theme-sm hover:shadow-theme-md transition-all duration-200 cursor-pointer"
            >
              <Download className="w-5 h-5" />
              {i18n.exportDoc}
            </button>
            <button onClick={() => window.location.reload()} className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg shadow-theme-md transition-colors duration-200 cursor-pointer">
              {i18n.newSessionBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
