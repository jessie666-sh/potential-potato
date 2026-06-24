import { useSessionStore } from '@/store/session-store';
import { useLanguageStore } from '@/store/language-store';
import { useI18n } from '@/i18n';
import {
  ArrowRight, RefreshCw, FileText, Building2, Clock,
  Globe, TrendingUp, Rocket, Link, Package, Settings, ListOrdered, MessageSquare,
  Loader2, PenLine, Sparkles,
} from 'lucide-react';
import type { CaseType, CaseTypeInfo } from '@/types';
import { caseTypeRegistry } from '@/types';
import { useState } from 'react';

interface SessionSetupProps {
  onSelectCase: (caseType: CaseType) => Promise<void>;
  onStart: () => void;
  onCustomTopic?: (topic: string) => Promise<void>;
}

const iconMap: Record<string, typeof Globe> = {
  Globe, TrendingUp, Rocket, Link, Package, Settings, ListOrdered, MessageSquare,
};

// Chinese labels for case types (used in zh mode)
const zhCaseLabels: Record<CaseType, string> = {
  'market-entry': '市场进入',
  'profitability': '盈利提升',
  'growth-strategy': '增长战略',
  'ma-integration': '并购整合',
  'product-strategy': '产品策略',
  'custom-free': '自由定制',
  'ranking': '排序决策',
  'debate': '辩论评估',
};

const zhCaseDescs: Record<CaseType, string> = {
  'market-entry': '分析是否应进入新市场/新地区，以及如何进入',
  'profitability': '诊断利润下滑原因，制定提升方案',
  'growth-strategy': '制定收入增长策略，开拓新增长点',
  'ma-integration': '评估并购标的，制定整合方案',
  'product-strategy': '产品定位、定价、功能优先级决策',
  'custom-free': '输入你感兴趣的话题，AI为你生成专属Case',
  'ranking': '多选项优先级排序与资源分配',
  'debate': '就争议性问题展开辩论，形成共识',
};

export function SessionSetup({ onSelectCase, onStart, onCustomTopic }: SessionSetupProps) {
  const { currentCase, selectedCaseType } = useSessionStore();
  const { lang } = useLanguageStore();
  const [hasSelected, setHasSelected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const isZh = lang === 'zh';
  const i18n = useI18n();

  const handleTypeSelect = async (info: CaseTypeInfo) => {
    if (info.type === 'custom-free') {
      setHasSelected(true);
      setShowCustomInput(true);
      return;
    }
    setShowCustomInput(false);
    setHasSelected(true);
    setIsLoading(true);
    try {
      await onSelectCase(info.type);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomSubmit = async () => {
    if (!customTopic.trim() || !onCustomTopic) return;
    setIsLoading(true);
    try {
      await onCustomTopic(customTopic.trim());
      setShowCustomInput(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!selectedCaseType) return;
    setIsLoading(true);
    try {
      await onSelectCase(selectedCaseType);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6 font-body">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-card border border-border shadow-theme-sm mb-5">
            <Building2 className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-fg-secondary font-heading">
              {i18n.appSubtitle}
            </span>
          </div>
          <h1 className="text-3xl font-bold text-fg mb-2 font-heading tracking-tight">
            {i18n.setupTitle}
          </h1>
          <p className="text-fg-secondary font-body">{i18n.setupSubtitle}</p>
        </div>

        {/* Step 1: Case Type Selection */}
        <div className="bg-bg-card rounded-lg border border-border shadow-theme-sm p-6 mb-6 animate-slide-up">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-md bg-accent-subtle flex items-center justify-center">
              <FileText className="w-4 h-4 text-accent" />
            </div>
            <h3 className="text-sm font-semibold text-fg font-heading">
              {i18n.stepSelectCase}
            </h3>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {caseTypeRegistry.map((info) => {
              const Icon = iconMap[info.icon] || Globe;
              const isActive = selectedCaseType === info.type;
              const label = isZh ? zhCaseLabels[info.type] : info.label;
              const desc = isZh ? zhCaseDescs[info.type] : info.description;
              return (
                <button
                  key={info.type}
                  onClick={() => handleTypeSelect(info)}
                  className={`text-left rounded-lg border-2 p-3 transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'border-accent bg-accent-subtle shadow-theme-sm'
                      : 'border-border-light hover:border-border-hover hover:bg-bg-alt'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1.5 ${isActive ? 'text-accent' : 'text-fg-muted'}`} />
                  <div className={`text-xs font-semibold mb-0.5 font-heading ${isActive ? 'text-accent' : 'text-fg'}`}>
                    {label}
                  </div>
                  <div className={`text-[10px] leading-tight font-body ${isActive ? 'text-accent/70' : 'text-fg-muted'}`}>
                    {desc}
                  </div>
                </button>
              );
            })}
          </div>

          {!hasSelected && (
            <p className="text-xs text-fg-muted mt-4 text-center font-body">{i18n.stepSelectCaseHint}</p>
          )}
        </div>

        {/* Custom topic input */}
        {showCustomInput && (
          <div className="bg-bg-card rounded-lg border border-border shadow-theme-sm p-6 mb-6 animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-md bg-accent-subtle flex items-center justify-center">
                <PenLine className="w-4 h-4 text-accent" />
              </div>
              <h3 className="text-sm font-semibold text-fg font-heading">
                {isZh ? '输入你感兴趣的话题' : 'Enter your topic of interest'}
              </h3>
            </div>
            <textarea
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={isZh
                ? '例如：某AI创业公司如何在3个月内从0到1打造产品并获取前1000个付费用户？'
                : 'E.g., How should an AI startup go from 0 to 1 in 3 months, building a product and acquiring the first 1000 paying users?'}
              className="w-full h-28 px-4 py-3 bg-bg-alt border border-border-light rounded-lg text-sm text-fg placeholder:text-fg-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all resize-none font-body"
            />
            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-fg-muted font-body">
                {isZh ? 'AI将根据你的话题生成专属讨论Case' : 'AI will generate a custom discussion case based on your topic'}
              </p>
              <button
                onClick={handleCustomSubmit}
                disabled={!customTopic.trim()}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg font-semibold transition-all duration-200 font-heading text-sm ${
                  customTopic.trim()
                    ? 'bg-accent hover:bg-accent-hover text-white cursor-pointer shadow-theme-sm'
                    : 'bg-bg-alt text-fg-muted border border-border cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                {isZh ? '生成Case' : 'Generate Case'}
              </button>
            </div>
          </div>
        )}

        {/* Case Card or Loading */}
        {hasSelected && isLoading && (
          <div className="bg-bg-card rounded-lg border border-border shadow-theme-sm overflow-hidden mb-6 animate-slide-up">
            <div className="px-6 py-10 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 text-accent animate-spin mb-3" />
              <p className="text-sm text-fg-secondary font-body">
                {isZh ? '正在生成全新Case...' : 'Generating a brand new case...'}
              </p>
              <p className="text-xs text-fg-muted mt-1 font-body">
                {isZh ? 'AI正在为您准备独特的讨论题目' : 'AI is preparing a unique discussion topic for you'}
              </p>
            </div>
          </div>
        )}

        {currentCase && hasSelected && !isLoading && (
          <div className="bg-bg-card rounded-lg border border-border shadow-theme-sm overflow-hidden mb-6 animate-slide-up">
            <div className="px-6 py-5 border-b border-border-light">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-accent-subtle flex items-center justify-center">
                    <FileText className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-accent bg-accent-subtle px-2 py-0.5 rounded-sm font-heading">
                      {currentCase.typeLabel}
                    </span>
                    <h2 className="text-lg font-bold text-fg mt-1 font-heading">{currentCase.title}</h2>
                  </div>
                </div>
                <button
                  onClick={handleRegenerate}
                  disabled={isLoading}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors duration-200 ${
                    isLoading
                      ? 'text-fg-muted border-border-light opacity-50 cursor-not-allowed'
                      : 'text-fg-muted hover:text-fg-secondary hover:bg-bg-alt border-border-light cursor-pointer'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  {i18n.refresh}
                </button>
              </div>
            </div>

            <div className="px-6 py-4 space-y-3">
              <div>
                <h3 className="text-xs font-semibold text-fg-muted uppercase tracking-wide mb-1.5 font-heading">{i18n.background}</h3>
                <p className="text-sm text-fg-secondary leading-relaxed font-body">{currentCase.background}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-fg-muted uppercase tracking-wide mb-1.5 font-heading">{i18n.task}</h3>
                <p className="text-sm text-fg font-medium leading-relaxed font-body">{currentCase.task}</p>
              </div>
            </div>

            <div className="px-6 py-3 bg-bg-alt border-t border-border-light flex items-center gap-1.5 text-xs text-fg-muted font-body">
              <Clock className="w-3.5 h-3.5" />
              <span>{i18n.reading} {Math.floor(currentCase.timeAllocation.reading / 60)}min</span>
              <span className="text-border">|</span>
              <span>{i18n.discussion} {Math.floor(currentCase.timeAllocation.discussion / 60)}min</span>
              <span className="text-border">|</span>
              <span>{i18n.summary} {Math.floor(currentCase.timeAllocation.summary / 60)}min</span>
            </div>
          </div>
        )}

        <div className="text-center">
          <button
            onClick={onStart}
            disabled={!hasSelected || isLoading}
            className={`inline-flex items-center gap-2 px-10 py-3.5 rounded-lg font-semibold shadow-theme-md transition-all duration-200 font-heading ${
              hasSelected && !isLoading
                ? 'bg-accent hover:bg-accent-hover text-white hover:shadow-theme-lg cursor-pointer'
                : 'bg-bg-alt text-fg-muted border border-border cursor-not-allowed'
            }`}
          >
            {i18n.startInterview}
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-xs text-fg-muted mt-3 font-body">{i18n.startHint}</p>
        </div>
      </div>
    </div>
  );
}
