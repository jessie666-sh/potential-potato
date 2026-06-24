import { useSessionStore } from '@/store/session-store';
import { Clock, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { useState } from 'react';

export function CaseCard() {
  const { currentCase } = useSessionStore();
  const [expanded, setExpanded] = useState(true);

  if (!currentCase) return null;

  return (
    <div className="mx-4 mb-4">
      <div className="bg-bg-card border border-border-light rounded-lg overflow-hidden shadow-theme-sm">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-bg-hover transition-colors duration-200 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-accent-subtle flex items-center justify-center">
              <FileText className="w-5 h-5 text-accent" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-accent bg-accent-subtle px-2 py-0.5 rounded-md font-heading">
                  {currentCase.typeLabel}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-fg mt-0.5 font-heading">
                {currentCase.title}
              </h3>
            </div>
          </div>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-fg-muted" />
          ) : (
            <ChevronDown className="w-4 h-4 text-fg-muted" />
          )}
        </button>

        {expanded && (
          <div className="px-5 pb-4 space-y-3 animate-fade-in">
            <div>
                <h4 className="text-xs font-semibold text-fg-muted uppercase tracking-wide mb-1 font-heading">
                  Background
                </h4>
                <p className="text-sm text-fg-secondary leading-relaxed font-body">
                  {currentCase.background}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-fg-muted uppercase tracking-wide mb-1 font-heading">
                  Task
                </h4>
              <p className="text-sm text-fg font-medium leading-relaxed font-body">
                {currentCase.task}
              </p>
            </div>

            {currentCase.hints.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-fg-muted uppercase tracking-wide mb-1 font-heading">
                  Hints
                </h4>
                <ul className="space-y-1">
                  {currentCase.hints.map((hint, i) => (
                    <li
                      key={i}
                      className="text-xs text-fg-secondary flex items-start gap-1.5 font-body"
                    >
                      <span className="text-accent mt-0.5">•</span>
                      {hint}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-fg-muted pt-1 font-body">
              <Clock className="w-3.5 h-3.5" />
              <span>
                Reading {Math.floor(currentCase.timeAllocation.reading / 60)}min | Discussion{' '}
                {Math.floor(currentCase.timeAllocation.discussion / 60)}min | Summary{' '}
                {Math.floor(currentCase.timeAllocation.summary / 60)}min
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
