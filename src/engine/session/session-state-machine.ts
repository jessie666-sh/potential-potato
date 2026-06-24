import type { SessionStage, StageConfig } from '@/types';

export const stageConfigs: StageConfig[] = [
  { stage: 'idle', durationSeconds: 0, label: '等待开始', nextStage: 'matching' },
  { stage: 'matching', durationSeconds: 0, label: '匹配组员', nextStage: 'entry' },
  { stage: 'entry', durationSeconds: 0, label: '组员入场', nextStage: 'reading' },
  { stage: 'reading', durationSeconds: 300, label: '阅读材料', nextStage: 'discussion' },
  { stage: 'discussion', durationSeconds: 1500, label: '自由讨论', nextStage: 'summary' },
  { stage: 'summary', durationSeconds: 300, label: '总结汇报', nextStage: 'ended' },
  { stage: 'ended', durationSeconds: 0, label: '群面结束', nextStage: null },
];

export function getStageConfig(stage: SessionStage): StageConfig | undefined {
  return stageConfigs.find((s) => s.stage === stage);
}

export function getNextStage(current: SessionStage): SessionStage | null {
  const config = getStageConfig(current);
  return config?.nextStage || null;
}

export function getStageDuration(stage: SessionStage): number {
  return getStageConfig(stage)?.durationSeconds || 0;
}

export function getStageLabel(stage: SessionStage): string {
  return getStageConfig(stage)?.label || stage;
}
