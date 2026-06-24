import type { SessionSaveData, SessionMeta } from '@/types';

const STORAGE_KEY = 'group-interview-sessions';
const META_KEY = 'group-interview-sessions-meta';

export function saveSession(data: SessionSaveData): void {
  try {
    const updatedData = { ...data, updatedAt: Date.now() };
    localStorage.setItem(`${STORAGE_KEY}:${data.id}`, JSON.stringify(updatedData));

    // Update meta list
    const meta: SessionMeta = {
      id: data.id,
      title: data.title,
      caseType: data.caseType,
      stage: data.stage,
      stageLabel: getStageLabelForMeta(data.stage, data.language),
      createdAt: data.createdAt,
      updatedAt: Date.now(),
      completed: data.completed,
      messageCount: data.messages.length,
      language: data.language || 'zh',
      hasEvaluation: !!data.evaluation,
    };

    const metas = loadMetas().filter((m) => m.id !== data.id);
    metas.unshift(meta);
    localStorage.setItem(META_KEY, JSON.stringify(metas));
  } catch (e) {
    console.warn('Failed to save session:', e);
  }
}

export function loadSession(id: string): SessionSaveData | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}:${id}`);
    if (!raw) return null;
    return JSON.parse(raw) as SessionSaveData;
  } catch (e) {
    console.warn('Failed to load session:', e);
    return null;
  }
}

export function deleteSession(id: string): void {
  try {
    localStorage.removeItem(`${STORAGE_KEY}:${id}`);
    const metas = loadMetas().filter((m) => m.id !== id);
    localStorage.setItem(META_KEY, JSON.stringify(metas));
  } catch (e) {
    console.warn('Failed to delete session:', e);
  }
}

export function loadMetas(): SessionMeta[] {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SessionMeta[];
  } catch (e) {
    return [];
  }
}

export function listSavedSessions(): SessionMeta[] {
  return loadMetas().sort((a, b) => b.updatedAt - a.updatedAt);
}

function getStageLabelForMeta(stage: string, language?: string): string {
  if (language === 'en') {
    const labels: Record<string, string> = {
      idle: 'Waiting',
      matching: 'Matching',
      entry: 'Introduction',
      reading: 'Reading',
      discussion: 'Discussion',
      summary: 'Summary',
      ended: 'Completed',
    };
    return labels[stage] || stage;
  }
  const labels: Record<string, string> = {
    idle: '等待开始',
    matching: '匹配组员',
    entry: '组员入场',
    reading: '阅读材料',
    discussion: '自由讨论',
    summary: '总结汇报',
    ended: '群面结束',
  };
  return labels[stage] || stage;
}

export function buildContextSummary(data: SessionSaveData): string {
  const isZh = (data.language || 'zh') === 'zh';

  if (data.messages.length === 0) return isZh ? '尚未开始讨论。' : 'No discussion has started yet.';

  const msgs = data.messages.filter((m) => !m.isSystem);
  if (msgs.length === 0) return isZh ? '尚未有实质性对话。' : 'No substantive conversation yet.';

  const lastMsgs = msgs.slice(-10);
  const keyParticipants = [...new Set(lastMsgs.map((m) => m.senderName))].join(', ');

  let summary = isZh ? '## 前情提要\n\n' : '## Context Summary\n\n';
  summary += (isZh ? `**讨论状态**：${data.completed ? '已完成' : '未完成'}\n` : `**Status**: ${data.completed ? 'Completed' : 'In Progress'}\n`);
  summary += (isZh ? `**当前阶段**：${getStageLabelForMeta(data.stage, data.language)}\n` : `**Current Stage**: ${getStageLabelForMeta(data.stage, data.language)}\n`);
  summary += (isZh ? `**参与成员**：${keyParticipants}\n` : `**Participants**: ${keyParticipants}\n`);
  summary += (isZh ? `**消息总数**：${data.messages.length} 条\n\n` : `**Total Messages**: ${data.messages.length}\n\n`);

  if (data.currentCase) {
    summary += (isZh ? `**讨论题目**：${data.currentCase.title}\n` : `**Discussion Topic**: ${data.currentCase.title}\n`);
    summary += (isZh ? `**案例类型**：${data.currentCase.typeLabel}\n` : `**Case Type**: ${data.currentCase.typeLabel}\n`);
    summary += (isZh ? `**背景**：${data.currentCase.background}\n\n` : `**Background**: ${data.currentCase.background}\n\n`);
    summary += (isZh ? `**任务**：${data.currentCase.task}\n\n` : `**Task**: ${data.currentCase.task}\n\n`);
    if (data.currentCase.hints?.length) {
      summary += (isZh ? '**提示**：\n' : '**Hints**:\n');
      for (const hint of data.currentCase.hints) {
        summary += `- ${hint}\n`;
      }
      summary += '\n';
    }
  }

  summary += isZh ? '## 最近讨论要点\n\n' : '## Recent Highlights\n\n';
  const discussionMsgs = data.messages.filter(
    (m) => m.senderId !== 'system' && m.senderId !== 'user'
  );
  const recent = discussionMsgs.slice(-6);

  for (const msg of recent) {
    const preview = msg.content.length > 80
      ? msg.content.slice(0, 80) + '...'
      : msg.content;
    summary += `- **${msg.senderName}**: ${preview}\n`;
  }

  const userMsgs = data.messages.filter((m) => m.senderId === 'user');
  if (userMsgs.length > 0) {
    summary += (isZh ? `\n**你的发言**（共 ${userMsgs.length} 条）：\n` : `\n**Your Speeches** (${userMsgs.length} total):\n`);
    for (const msg of userMsgs.slice(-5)) {
      const preview = msg.content.length > 60
        ? msg.content.slice(0, 60) + '...'
        : msg.content;
      summary += `- ${preview}\n`;
    }
  }

  return summary;
}
