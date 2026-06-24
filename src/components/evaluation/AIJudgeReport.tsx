import { RadarChart } from './RadarChart';
import type { EvaluationReport, Message } from '@/types';
import { Star, TrendingUp, Zap, Lightbulb, Users, MessageCircle, ArrowLeft, Award } from 'lucide-react';

interface Props {
  evaluation: EvaluationReport;
  messages: Message[];
  language: 'zh' | 'en';
  onBack: () => void;
}

const dimensionLabels: Record<string, { zh: string; en: string; icon: typeof Star }> = {
  participation: { zh: '参与度', en: 'Participation', icon: TrendingUp },
  logic: { zh: '逻辑性', en: 'Logic', icon: Zap },
  teamwork: { zh: '团队协作', en: 'Teamwork', icon: Users },
  creativity: { zh: '创新力', en: 'Creativity', icon: Lightbulb },
  leadership: { zh: '领导力', en: 'Leadership', icon: Award },
  communication: { zh: '沟通表达', en: 'Communication', icon: MessageCircle },
};

export function AIJudgeReport({ evaluation, messages, language, onBack }: Props) {
  const isZh = language === 'zh';
  const dims = evaluation.dimensionScores;

  const radarData = [
    { label: isZh ? '参与度' : 'Participation', value: dims.participation },
    { label: isZh ? '逻辑性' : 'Logic', value: dims.logic },
    { label: isZh ? '团队协作' : 'Teamwork', value: dims.teamwork },
    { label: isZh ? '创新力' : 'Creativity', value: dims.creativity },
    { label: isZh ? '领导力' : 'Leadership', value: dims.leadership },
    { label: isZh ? '沟通表达' : 'Communication', value: dims.communication },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-accent';
    return 'text-warning';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-success-bg';
    if (score >= 60) return 'bg-accent-subtle';
    return 'bg-warning-bg';
  };

  const userMessages = messages.filter((m) => m.senderId === 'user');

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-light px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button onClick={onBack} className="text-white/70 hover:text-white transition-colors cursor-pointer flex items-center gap-2 text-sm">
            <ArrowLeft className="w-4 h-4" />
            {isZh ? '返回首页' : 'Back to Home'}
          </button>
          <h1 className="text-lg font-bold text-white font-heading">
            {isZh ? 'AI 评委报告' : 'AI Judge Evaluation'}
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Overall Score */}
        <div className="bg-bg-card border border-border rounded-xl p-8 text-center shadow-theme-sm">
          <div className="text-xs text-fg-muted uppercase tracking-wider font-heading mb-3">
            {isZh ? '总体评分' : 'Overall Score'}
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className={`text-6xl font-bold font-mono ${getScoreColor(evaluation.overallScore)}`}>
              {evaluation.overallScore}
            </span>
            <span className="text-fg-muted text-lg font-body">/ 100</span>
          </div>
          <div className="mt-2 flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-5 h-5 ${star <= Math.round(evaluation.overallScore / 20) ? 'text-amber-400 fill-amber-400' : 'text-border'}`}
              />
            ))}
          </div>
        </div>

        {/* Radar + Dimensions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Radar */}
          <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm flex items-center justify-center">
            <RadarChart data={radarData} size={280} />
          </div>

          {/* Dimension bars */}
          <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm flex flex-col justify-center gap-4">
            <h3 className="text-sm font-semibold text-fg-secondary font-heading mb-1">
              {isZh ? '各维度评分' : 'Dimension Scores'}
            </h3>
            {Object.entries(dims).map(([key, value]) => {
              const dim = dimensionLabels[key];
              if (!dim) return null;
              const Icon = dim.icon;
              return (
                <div key={key} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${getScoreBg(value)} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${getScoreColor(value)}`} />
                  </div>
                  <span className="text-xs font-medium text-fg w-20 font-heading flex-shrink-0">{isZh ? dim.zh : dim.en}</span>
                  <div className="flex-1 h-2 bg-bg-alt rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${getScoreColor(value).replace('text-', 'bg-')}`}
                      style={{ width: `${value}%` }}
                    />
                  </div>
                  <span className={`text-sm font-bold font-mono w-8 text-right ${getScoreColor(value)}`}>{value}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Your Speeches */}
        <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm">
          <h3 className="text-sm font-semibold text-fg-secondary font-heading mb-4">
            {isZh ? `你的发言记录（共 ${evaluation.speechEvaluations.length} 条）` : `Your Messages (${evaluation.speechEvaluations.length} total)`}
          </h3>
          {evaluation.speechEvaluations.length === 0 ? (
            <p className="text-fg-muted text-sm font-body">{isZh ? '本次群面你尚未发言。' : 'You did not speak during this session.'}</p>
          ) : (
            <div className="space-y-3">
              {evaluation.speechEvaluations.map((speech, i) => (
                <div key={speech.messageId} className="border border-border-light rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-fg-muted font-heading">
                      {isZh ? `发言 #${i + 1}` : `Speech #${i + 1}`}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${getScoreBg(speech.score)} ${getScoreColor(speech.score)}`}>
                      {speech.score}/10 {isZh ? '分' : ''}
                    </span>
                  </div>
                  <p className="text-sm text-fg-secondary leading-relaxed font-body bg-bg-alt rounded-md p-3 mb-2">
                    "{speech.content}{speech.content.length >= 100 ? '...' : ''}"
                  </p>
                  <p className="text-xs text-fg-muted font-body">{speech.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Strengths & Improvements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm">
            <h3 className="text-sm font-semibold text-success font-heading mb-3 flex items-center gap-2">
              <Award className="w-4 h-4" />
              {isZh ? '优点' : 'Strengths'}
            </h3>
            <ul className="space-y-2">
              {evaluation.strengths.map((s, i) => (
                <li key={i} className="text-sm text-fg-secondary font-body flex items-start gap-2">
                  <span className="text-success mt-1.5">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm">
            <h3 className="text-sm font-semibold text-warning font-heading mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              {isZh ? '改进建议' : 'Areas to Improve'}
            </h3>
            <ul className="space-y-2">
              {evaluation.improvements.map((s, i) => (
                <li key={i} className="text-sm text-fg-secondary font-body flex items-start gap-2">
                  <span className="text-warning mt-1.5">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-bg-card border border-border rounded-xl p-6 shadow-theme-sm">
          <h3 className="text-sm font-semibold text-fg-secondary font-heading mb-3">
            {isZh ? '综合评价' : 'Overall Assessment'}
          </h3>
          <p className="text-sm text-fg leading-relaxed font-body">{evaluation.summaryText}</p>
        </div>

        {/* Back */}
        <div className="text-center pb-8">
          <button
            onClick={onBack}
            className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg shadow-theme-md transition-colors cursor-pointer"
          >
            {isZh ? '返回首页' : 'Back to Home'}
          </button>
        </div>
      </div>
    </div>
  );
}
