import { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, Send, Keyboard, MessageSquare, UserCheck, MicIcon } from 'lucide-react';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { useVoiceStore } from '@/store/voice-store';
import { useSessionStore } from '@/store/session-store';
import { useI18n } from '@/i18n';

interface VoiceInputBarProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  summaryMode?: boolean;
  nominatedPresenter?: string | null;
  onVotePresenter?: () => void;
  onSelfPresent?: () => void;
  presenterVoted?: boolean;
  isUserPresenting?: boolean;
  onStartPresenting?: () => void;
  onAddSupplement?: () => void;
}

export function VoiceInputBar({
  onSend, disabled, summaryMode, nominatedPresenter, onVotePresenter, onSelfPresent, presenterVoted,
  isUserPresenting, onStartPresenting, onAddSupplement,
}: VoiceInputBarProps) {
  const { inputMode, setInputMode, textInput, setTextInput, clearText } = useVoiceStore();
  const [displayText, setDisplayText] = useState('');
  const { language } = useSessionStore();
  const i18n = useI18n();
  const isZh = language === 'zh';

  const handleVoiceResult = useCallback((text: string) => {
    if (text.trim()) {
      onSend(text.trim());
      setDisplayText('');
      clearText();
    }
  }, [onSend, clearText]);

  const { isListening, startListening, stopListening, interimText, isSupported } = useVoiceInput(handleVoiceResult);

  useEffect(() => {
    if (interimText) setDisplayText(interimText);
  }, [interimText]);

  const handleSend = () => {
    if (inputMode === 'voice') {
      if (displayText.trim()) {
        onSend(displayText.trim());
        setDisplayText('');
        clearText();
      } else if (isListening) {
        stopListening();
      }
    } else {
      if (textInput.trim()) {
        onSend(textInput.trim());
        setTextInput('');
        clearText();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Summary mode: show vote UI
  if (summaryMode && !presenterVoted) {
    return (
      <div className="border-t border-border-light bg-bg-card px-4 py-4">
        <div className="max-w-lg mx-auto">
          <p className="text-sm font-semibold text-fg text-center mb-3 font-heading">
            {isZh ? '表决：同意汇报人' : 'Vote: Approve Presenter'}
          </p>
          {nominatedPresenter ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-accent-subtle rounded-lg">
                <UserCheck className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium text-accent font-heading">{nominatedPresenter}</span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onVotePresenter}
                  className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors cursor-pointer shadow-theme-sm text-sm font-heading"
                >
                  {isZh ? '同意 ' : 'Agree '}{nominatedPresenter}{isZh ? ' 汇报' : ' to present'}
                </button>
                <button
                  onClick={onSelfPresent}
                  className="px-5 py-2.5 bg-success hover:bg-success/80 text-white font-semibold rounded-lg transition-colors cursor-pointer shadow-theme-sm text-sm font-heading"
                >
                  {isZh ? '我来汇报' : 'I will present'}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-sm text-fg-muted font-body mb-3">
                {isZh ? '未检测到提名汇报人，你可以主动汇报' : 'No presenter nominated. You can volunteer to present.'}
              </p>
              <button
                onClick={onSelfPresent}
                className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors cursor-pointer shadow-theme-sm text-sm font-heading"
              >
                {isZh ? '我来汇报' : 'I will present'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Summary mode: presenter confirmed - show supplement + input UI
  if (summaryMode && presenterVoted) {
    return (
      <div className="border-t border-border-light bg-bg-card px-4 py-3">
        {isUserPresenting ? (
          // User is presenting - show input bar
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-1 h-px bg-border-light" />
              <span className="text-xs text-success font-medium font-body px-2">
                {isZh ? '你正在汇报中...' : 'You are presenting...'}
              </span>
              <div className="flex-1 h-px bg-border-light" />
            </div>
            {isListening && displayText && (
              <div className="mb-2 px-4 py-2 bg-accent-subtle rounded-lg border border-accent/20 animate-fade-in">
                <p className="text-sm text-accent font-body">{displayText}</p>
              </div>
            )}
            {!isSupported && inputMode === 'voice' && (
              <div className="mb-2 px-4 py-2 bg-warning-bg rounded-lg border border-warning/20">
                <p className="text-xs text-warning font-body">{i18n.voiceNotSupported}</p>
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setInputMode(inputMode === 'voice' ? 'text' : 'voice')}
                className="flex-shrink-0 w-10 h-10 rounded-lg bg-bg-alt hover:bg-bg-hover flex items-center justify-center transition-colors duration-200 border border-border-light cursor-pointer"
                title={i18n.switchMode}
              >
                {inputMode === 'voice' ? <Keyboard className="w-5 h-5 text-fg-muted" /> : <MessageSquare className="w-5 h-5 text-fg-muted" />}
              </button>
              {inputMode === 'text' && (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={i18n.typeMessage}
                    className="flex-1 h-10 px-4 bg-bg-alt border border-border-light rounded-lg text-sm text-fg placeholder:text-fg-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all font-body"
                  />
                </div>
              )}
              {inputMode === 'voice' && (
                <div className="flex-1 flex justify-center">
                  <button
                    onClick={() => {
                      if (isListening) {
                        stopListening();
                        if (displayText.trim()) {
                          onSend(displayText.trim());
                          setDisplayText('');
                          clearText();
                        }
                      } else {
                        startListening();
                      }
                    }}
                    disabled={!isSupported}
                    className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                      isListening ? 'bg-danger shadow-theme-md scale-110' : 'bg-accent hover:bg-accent-hover shadow-theme-md'
                    } ${!isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isListening ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
                    {isListening && <div className="absolute inset-0 rounded-full animate-ping bg-danger opacity-20" />}
                  </button>
                </div>
              )}
              <button
                onClick={handleSend}
                disabled={inputMode === 'text' ? !textInput.trim() : false}
                className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                  (inputMode === 'text' && !textInput.trim())
                    ? 'bg-bg-alt text-fg-muted cursor-not-allowed'
                    : 'bg-accent text-white hover:bg-accent-hover shadow-theme-sm'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            {inputMode === 'voice' && isSupported && (
              <p className="text-center text-xs text-fg-muted mt-2 font-body">
                {isListening ? i18n.listening : i18n.voiceInput}
              </p>
            )}
          </div>
        ) : (
          // Someone else is presenting - show "我来补充" button
          <div className="max-w-lg mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-px bg-border-light" />
              <span className="text-xs text-fg-muted font-body px-2">
                {isZh ? `${nominatedPresenter || '组员'} 正在汇报中` : `${nominatedPresenter || 'Team member'} is presenting`}
              </span>
              <div className="flex-1 h-px bg-border-light" />
            </div>
            <div className="text-center">
              <button
                onClick={onAddSupplement}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-warning hover:bg-warning/80 text-white font-semibold rounded-lg transition-colors cursor-pointer shadow-theme-sm text-sm font-heading"
              >
                <MicIcon className="w-4 h-4" />
                {isZh ? '我来补充' : 'I want to add'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="border-t border-border-light bg-bg-card px-4 py-3">
      {isListening && displayText && (
        <div className="mb-2 px-4 py-2 bg-accent-subtle rounded-lg border border-accent/20 animate-fade-in">
          <p className="text-sm text-accent font-body">{displayText}</p>
        </div>
      )}

      {!isSupported && inputMode === 'voice' && (
        <div className="mb-2 px-4 py-2 bg-warning-bg rounded-lg border border-warning/20">
          <p className="text-xs text-warning font-body">{i18n.voiceNotSupported}</p>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={() => setInputMode(inputMode === 'voice' ? 'text' : 'voice')}
          className="flex-shrink-0 w-10 h-10 rounded-lg bg-bg-alt hover:bg-bg-hover flex items-center justify-center transition-colors duration-200 border border-border-light cursor-pointer"
          title={i18n.switchMode}
        >
          {inputMode === 'voice' ? <Keyboard className="w-5 h-5 text-fg-muted" /> : <MessageSquare className="w-5 h-5 text-fg-muted" />}
        </button>

        {inputMode === 'text' && (
          <div className="flex-1 flex items-center gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              placeholder={i18n.typeMessage}
              className="flex-1 h-10 px-4 bg-bg-alt border border-border-light rounded-lg text-sm text-fg placeholder:text-fg-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all font-body"
            />
          </div>
        )}

        {inputMode === 'voice' && (
          <div className="flex-1 flex justify-center">
            <button
              onClick={() => {
                if (isListening) {
                  stopListening();
                  if (displayText.trim()) {
                    onSend(displayText.trim());
                    setDisplayText('');
                    clearText();
                  }
                } else {
                  startListening();
                }
              }}
              disabled={disabled || !isSupported}
              className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                isListening ? 'bg-danger shadow-theme-md scale-110' : 'bg-accent hover:bg-accent-hover shadow-theme-md'
              } ${disabled || !isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isListening ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
              {isListening && <div className="absolute inset-0 rounded-full animate-ping bg-danger opacity-20" />}
            </button>
          </div>
        )}

        <button
          onClick={handleSend}
          disabled={disabled || (inputMode === 'text' ? !textInput.trim() : false)}
          className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
            disabled || (inputMode === 'text' && !textInput.trim())
              ? 'bg-bg-alt text-fg-muted cursor-not-allowed'
              : 'bg-accent text-white hover:bg-accent-hover shadow-theme-sm'
          }`}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {inputMode === 'voice' && isSupported && (
        <p className="text-center text-xs text-fg-muted mt-2 font-body">
          {isListening ? i18n.listening : i18n.voiceInput}
        </p>
      )}
    </div>
  );
}
