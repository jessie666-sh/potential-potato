import { useSessionStore } from '@/store/session-store';
import type { Member } from '@/types';
import { useI18n } from '@/i18n';

export function MemberList() {
  const { members, currentSpeakerIndex, language } = useSessionStore();
  const i18n = useI18n();
  const isZh = language === 'zh';

  return (
    <div className="flex flex-col h-full bg-bg-sidebar border-r border-border-light">
      <div className="px-4 py-4 border-b border-border-light">
        <h2 className="text-sm font-semibold text-fg-secondary font-heading">
          {isZh ? '团队' : 'Team'} ({members.length})
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
        {members.map((member, idx) => (
          <MemberCard
            key={member.id}
            member={member}
            isSpeaking={idx === currentSpeakerIndex}
            isUser={member.isUser}
          />
        ))}
      </div>
    </div>
  );
}

function MemberCard({
  member,
  isSpeaking,
  isUser,
}: {
  member: Member;
  isSpeaking: boolean;
  isUser: boolean;
}) {
  const initials = member.name.slice(0, 2);

  return (
    <div
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 cursor-pointer ${
        isSpeaking
          ? 'bg-accent-subtle ring-1 ring-accent/30 shadow-theme-sm'
          : 'hover:bg-bg-hover'
      }`}
    >
      <div className="relative flex-shrink-0">
        <div
          className="w-10 h-10 rounded-md flex items-center justify-center text-white text-sm font-semibold shadow-theme-sm font-heading"
          style={{
            background: isUser
              ? 'var(--color-accent)'
              : `linear-gradient(135deg, ${member.avatarColor}, ${member.avatarColor}cc)`,
          }}
        >
          {initials}
        </div>
        {isSpeaking && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-bg-card flex items-center justify-center">
            <span className="block w-2 h-2 bg-white rounded-full animate-pulse" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-fg truncate font-heading">
            {member.name}
          </span>
          {isUser && (
            <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-accent-subtle text-accent">
              You
            </span>
          )}
        </div>
      </div>

      {isSpeaking && (
        <div className="flex gap-1 items-end h-4">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      )}
    </div>
  );
}
