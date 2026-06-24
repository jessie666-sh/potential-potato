import { useEffect, useRef } from 'react';
import { useSessionStore } from '@/store/session-store';
import { MessageBubble } from './MessageBubble';
import { MessageSquare } from 'lucide-react';

export function MessageList() {
  const { messages } = useSessionStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, messages[messages.length - 1]?.content]);

  return (
    <div className="flex-1 overflow-y-auto py-3">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-fg-muted font-body">
          <div className="w-16 h-16 rounded-lg bg-bg-alt flex items-center justify-center mb-3 border border-border-light">
            <MessageSquare className="w-7 h-7 text-fg-muted" />
          </div>
          <p className="text-sm">群面即将开始，请等待系统提示...</p>
        </div>
      )}

      {messages.map((msg, idx) => {
        const prevMsg = messages[idx - 1];
        const showAvatar = !prevMsg || prevMsg.senderId !== msg.senderId || msg.isSystem;

        return <MessageBubble key={msg.id} message={msg} showAvatar={showAvatar} />;
      })}
      <div ref={bottomRef} />
    </div>
  );
}
