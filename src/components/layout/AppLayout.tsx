import { TopBar } from './TopBar';
import { MemberList } from '../session/MemberList';
import { ChatContainer } from '../chat/ChatContainer';

interface AppLayoutProps {
  showMembers?: boolean;
  onBack?: () => void;
}

export function AppLayout({ showMembers = true, onBack }: AppLayoutProps) {
  return (
    <div className="h-screen flex flex-col bg-bg">
      <TopBar onBack={onBack} />
      <div className="flex-1 flex overflow-hidden">
        {showMembers && (
          <div className="w-[260px] flex-shrink-0 overflow-hidden border-r border-border-light">
            <MemberList />
          </div>
        )}
        <div className="flex-1 flex flex-col overflow-hidden">
          <ChatContainer />
        </div>
      </div>
    </div>
  );
}
