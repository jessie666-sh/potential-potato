import { useSessionStore } from '@/store/session-store';
import { getStageLabel, getStageDuration } from '@/engine/session/session-state-machine';
import { Clock, FileText, Mic, MessageSquare, PenTool } from 'lucide-react';
import type { SessionStage } from '@/types';

interface StageTimerProps {
  remaining: number;
  isWarning: boolean;
}

const stageIcons: Record<SessionStage, typeof Clock> = {
  idle: Clock,
  matching: Clock,
  entry: Clock,
  reading: FileText,
  discussion: MessageSquare,
  summary: PenTool,
  ended: Clock,
};

export function StageTimer({ remaining, isWarning }: StageTimerProps) {
  const { stage } = useSessionStore();

  const total = getStageDuration(stage);
  const progress = total > 0 ? ((total - remaining) / total) * 100 : 0;
  const label = getStageLabel(stage);
  const IconComponent = stageIcons[stage] || Clock;

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isWarning ? 'bg-danger-bg' : 'bg-accent-subtle'}`}>
          <IconComponent className={`w-5 h-5 ${isWarning ? 'text-danger' : 'text-accent'}`} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-fg-secondary font-heading">{label}</span>
          <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-bg-alt rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isWarning ? 'bg-danger' : 'bg-accent'
            }`}
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
        <span
          className={`text-sm font-mono font-bold ${
            isWarning ? 'text-danger animate-pulse' : 'text-fg-secondary'
          }`}
        >
          {formatTime(remaining)}
        </span>
      </div>
    </div>
  );
}
