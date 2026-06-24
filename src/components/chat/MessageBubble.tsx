import { useState, useEffect } from 'react';
import type { Message } from '@/types';
import { useLanguageStore } from '@/store/language-store';

interface MessageBubbleProps {
  message: Message;
  showAvatar?: boolean;
}

export function MessageBubble({ message, showAvatar = true }: MessageBubbleProps) {
  const isUser = message.senderId === 'user';
  const isSystem = message.isSystem;
  const isAI = !isUser && !isSystem;
  const charsPerSecond = useLanguageStore((s) => s.charsPerSecond);

  // Typing animation state (for AI messages only)
  const [displayedLen, setDisplayedLen] = useState(
    message.isTyping ? 0 : message.content.length
  );

  useEffect(() => {
    if (!message.isTyping) {
      setDisplayedLen(message.content.length);
      return;
    }

    setDisplayedLen(0);
    const totalLen = message.content.length;
    if (totalLen === 0) return;

    let pos = 0;
    const interval = setInterval(() => {
      pos++;
      setDisplayedLen(pos);
      if (pos >= totalLen) {
        clearInterval(interval);
      }
    }, 1000 / charsPerSecond);

    return () => clearInterval(interval);
  }, [message.id, message.isTyping, charsPerSecond]);

  const displayContent = isAI
    ? message.content.slice(0, displayedLen)
    : message.content;
  const isTyping = isAI && displayedLen < message.content.length;

  if (isSystem) {
    return (
      <div className="flex justify-center py-3 animate-fade-in">
        <div className="inline-flex items-center gap-1.5 text-xs text-fg-muted bg-bg-alt px-4 py-1.5 rounded-full border border-border-light">
          <span className="w-1 h-1 rounded-full bg-accent" />
          {displayContent}
        </div>
      </div>
    );
  }

  const initials = message.senderName.slice(0, 2);
  const time = new Date(message.timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isUser) {
    return (
      <div className="flex items-end justify-end gap-2 px-4 py-1.5 animate-slide-up">
        <div className="flex flex-col items-end max-w-[72%]">
          <div className="bg-accent text-white px-4 py-2.5 rounded-lg rounded-br-sm shadow-theme-sm">
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words font-body">
              {displayContent}
            </p>
          </div>
          <span className="text-[11px] text-fg-muted mt-1 font-body">{time}</span>
        </div>
        {showAvatar && (
          <div className="w-8 h-8 rounded-md bg-accent flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 shadow-theme-sm font-heading">
            {initials}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2 px-4 py-1.5 animate-slide-up">
      {showAvatar && (
        <div
          className="w-8 h-8 rounded-md flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 shadow-theme-sm font-heading"
          style={{
            background: `linear-gradient(135deg, ${message.avatarColor}, ${message.avatarColor}cc)`,
          }}
        >
          {initials}
        </div>
      )}
      <div className="flex flex-col max-w-[72%]">
        <div className="flex items-center gap-1.5 mb-0.5 ml-0.5">
          <span className="text-xs font-medium text-fg-secondary font-heading">
            {message.senderName}
          </span>
          {isTyping && (
            <span className="inline-flex gap-0.5 items-center ml-1">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </span>
          )}
        </div>
        <div className="bg-bg-card border border-border-light px-4 py-2.5 rounded-lg rounded-bl-sm shadow-theme-sm">
          <p className="text-sm text-fg leading-relaxed whitespace-pre-wrap break-words font-body">
            {displayContent}
            {isTyping && <span className="inline-block w-1.5 h-4 bg-accent ml-0.5 align-middle animate-pulse rounded-sm" />}
          </p>
        </div>
        <span className="text-[11px] text-fg-muted mt-1 ml-0.5 font-body">{time}</span>
      </div>
    </div>
  );
}
