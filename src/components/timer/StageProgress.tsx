import { useSessionStore } from '@/store/session-store';
import { FileText, MessageSquare, PenTool, Check } from 'lucide-react';
import type { SessionStage } from '@/types';

const stages: { stage: SessionStage; label: string; Icon: typeof FileText }[] = [
  { stage: 'reading', label: 'Reading', Icon: FileText },
  { stage: 'discussion', label: 'Discussion', Icon: MessageSquare },
  { stage: 'summary', label: 'Summary', Icon: PenTool },
];

export function StageProgress() {
  const { stage } = useSessionStore();

  const currentIdx = stages.findIndex((s) => s.stage === stage);

  return (
    <div className="flex items-center gap-0">
      {stages.map((s, idx) => {
        const IconComponent = s.Icon;
        const isPast = idx < currentIdx;
        const isCurrent = idx === currentIdx;

        return (
          <div key={s.stage} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  isPast
                    ? 'bg-success text-white'
                    : isCurrent
                      ? 'bg-accent text-white ring-2 ring-accent/20'
                      : 'bg-bg-alt text-fg-muted'
                }`}
              >
                {isPast ? <Check className="w-3.5 h-3.5" /> : <IconComponent className="w-3.5 h-3.5" />}
              </div>
              <span
                className={`text-[10px] mt-1 font-heading ${
                  idx <= currentIdx ? 'text-fg-secondary font-medium' : 'text-fg-muted'
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < stages.length - 1 && (
              <div
                className={`w-8 h-0.5 mx-1 mt-[-12px] rounded-full transition-colors ${
                  idx < currentIdx ? 'bg-success' : 'bg-border'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
