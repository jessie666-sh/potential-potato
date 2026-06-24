import type { ChatContext, PersonalityProfile, SessionStage, EvaluationReport, DimensionScores, SpeechEvaluation } from '@/types';
import { getTemplatesForStage, getGenericTemplates } from './response-templates';

// ===== ZH Keywords =====
const zhKeywords = [
  '用户体验', '成本控制', '品牌建设', '市场份额',
  '供应链效率', '技术创新', '人才战略', '风险管控',
  '用户增长', '盈利模式', '差异化竞争', '数据驱动',
  '生态构建', '会员体系', '内容营销', '渠道下沉',
  '产品迭代', '组织效能', '客户留存', '敏捷响应',
];

const zhExamples = [
  '某知名新消费品牌通过私域运营，3个月内将复购率提升了40%，同时降低了30%的获客成本',
  '一家日本便利店连锁通过精细化SKU管理，将库存周转天数从21天压缩到7天，释放了大量现金流',
  '某出行平台在进入东南亚市场时，采用了"轻资产+本地合伙人"的模式，6个月覆盖了8个主要城市',
  '一个母婴品牌通过建立社区KOL矩阵，以不到200万的预算获得了100万精准用户，ROI超过行业平均5倍',
  '某SaaS公司在产品定价策略上做了A/B测试，发现提高20%价格反而带来了15%的转化率提升，因为客户对价值感知更清晰了',
  '一家传统制造企业通过引入数字化看板管理，将生产线的换模时间从45分钟降到了8分钟，产能利用率提升了27%',
];

const zhAnalogies = [
  '就像渔夫不只是需要渔网，更需要知道鱼群在哪里——市场洞察比执行工具更重要',
  '好比盖房子，如果地基没打好，装修再漂亮也没用——基础假设的正确性决定方案的上限',
  '可以类比为一场棋局，不能只看眼前一子，要布局全局——短期增长和长期竞争力的平衡是关键',
  '就像种树，你不能每天去拔起来看根长了没有——有些战略投入需要耐心等待回报',
];

// ===== EN Keywords =====
const enKeywords = [
  'user experience', 'cost control', 'brand building', 'market share',
  'supply chain efficiency', 'technology innovation', 'talent strategy', 'risk management',
  'user growth', 'revenue model', 'differentiation', 'data-driven decision making',
  'ecosystem development', 'membership programs', 'content marketing', 'channel expansion',
  'product iteration', 'organizational efficiency', 'customer retention', 'agile response',
];

const enExamples = [
  'A prominent DTC brand improved repurchase rates by 40% and cut acquisition costs by 30% through private community operations in just three months',
  'A Japanese convenience store chain compressed inventory turnover from 21 days to 7 days through precision SKU management, freeing substantial cash flow',
  'A ride-hailing platform entered Southeast Asia using an "asset-light + local partner" model, covering 8 major cities in 6 months',
  'A baby care brand built a KOL community matrix with under ¥2M budget, acquiring 1M high-intent users at 5x industry ROI',
  'A SaaS company A/B tested pricing and found that a 20% price increase led to 15% conversion uplift — clearer value perception drove the counterintuitive result',
  'A traditional manufacturer introduced digital Kanban management, reducing line changeover from 45 minutes to 8 minutes, boosting capacity utilization by 27%',
];

const enAnalogies = [
  'A fisherman needs not just the net but to know where the fish are — market insight matters more than execution tools alone',
  'Building a house: if the foundation is weak, even the best interior design is useless — the correctness of baseline assumptions determines the ceiling of any plan',
  'Think of it as a chess game: you cannot only look at the next move; you must think several moves ahead — the balance between short-term growth and long-term competitiveness is key',
  'Like planting a tree: you cannot pull it up every day to check if the roots are growing — some strategic investments need patience before returns materialize',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getLanguageFromContext(context?: ChatContext): 'zh' | 'en' {
  // Detect language from case content
  if (context?.caseContent) {
    const text = context.caseContent.background + context.caseContent.task;
    const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
    return chineseChars > 5 ? 'zh' : 'en';
  }
  return 'zh';
}

export function generateResponse(
  context: ChatContext,
  personality: PersonalityProfile,
  stage: SessionStage
): string {
  const lang = getLanguageFromContext(context);
  const keywords = lang === 'zh' ? zhKeywords : enKeywords;
  const examples = lang === 'zh' ? zhExamples : enExamples;
  const analogies = lang === 'zh' ? zhAnalogies : enAnalogies;
  const metaphors = lang === 'zh'
    ? ['生态系统', '金字塔结构', '飞轮效应', '冰山模型', '漏斗模型']
    : ['ecosystem', 'pyramid structure', 'flywheel effect', 'iceberg model', 'funnel model'];

  const templates = getTemplatesForStage(stage, personality.trait, lang);
  const allTemplates = templates.flatMap((t) => t.templates);
  const genericTemplates = getGenericTemplates(stage, lang);
  const pool = allTemplates.length > 0 ? allTemplates : genericTemplates;

  if (pool.length === 0) {
    return lang === 'zh'
      ? '基于目前的讨论，我认为我们应该聚焦核心问题，系统性地分析可用选项。关键是要在短期执行和长期战略定位之间找到平衡。'
      : 'Based on our discussion so far, I think we should focus on the core problem and systematically analyze the options available. The key is to balance short-term execution with long-term strategic positioning.';
  }

  let template = pick(pool);
  const prevSpeaker = context.currentSpeakerName || (lang === 'zh' ? '前一位发言人' : 'the previous speaker');

  template = template
    .replace(/\{keyword1\}/g, pick(keywords))
    .replace(/\{keyword2\}/g, pick(keywords))
    .replace(/\{keyword3\}/g, pick(keywords))
    .replace(/\{analogy\}/g, pick(analogies))
    .replace(/\{example\}/g, pick(examples))
    .replace(/\{insight\}/g, pick(keywords))
    .replace(/\{currentTopic\}/g, pick(keywords))
    .replace(/\{remainingMinutes\}/g, String(15 + Math.floor(Math.random() * 11)))
    .replace(/\{taskSummary\}/g, context.caseContent.task.slice(0, 50))
    .replace(/\{synthesis\}/g, lang === 'zh' ? `${pick(keywords)}和${pick(keywords)}的结合` : `combining ${pick(keywords)} with ${pick(keywords)}`)
    .replace(/\{approach\}/g, pick(keywords) + (lang === 'zh' ? '策略' : ' approach'))
    .replace(/\{metaphor\}/g, pick(metaphors))
    .replace(/\{prevSpeakerName\}/g, prevSpeaker);

  if (template.length < 100) {
    const suffixPool = lang === 'zh'
      ? [
        `从更宏观的视角来看，${pick(keywords)}和${pick(keywords)}之间的协同效应可能是我们忽略的一个关键价值点。`,
        `此外，在执行层面我们还需要特别关注${pick(keywords)}的具体落地路径。`,
        `另一个值得深入思考的角度是${pick(keywords)}的长期影响。`,
      ]
      : [
        `From a broader perspective, the synergy between ${pick(keywords)} and ${pick(keywords)} may be a key value point we are overlooking.`,
        `Additionally, at the execution level we need to pay special attention to the concrete implementation path for ${pick(keywords)}.`,
        `Another angle worth deeper consideration is the long-term impact of ${pick(keywords)}.`,
      ];
    template += ' ' + pick(suffixPool);
  }

  return template;
}

// ===== AI Judge Evaluation Generator =====
export function generateEvaluation(
  context: ChatContext,
  language: 'zh' | 'en'
): EvaluationReport {
  const userMessages = context.recentMessages.filter(
    (m) => m.senderId === 'user' && !m.isSystem
  );

  const isZh = language === 'zh';
  const allMessages = context.recentMessages;

  // Calculate dimensions based on user participation
  const totalMsgs = allMessages.filter((m) => !m.isSystem && m.senderId !== 'system').length;
  const userMsgCount = userMessages.length;
  const participationRatio = totalMsgs > 0 ? Math.min(1, userMsgCount / Math.max(1, totalMsgs * 0.3)) : 0.1;

  // Score each user speech
  const speechEvaluations: SpeechEvaluation[] = userMessages.map((msg) => {
    const length = msg.content.length;
    const hasStructure = /first|second|third|首先|其次|第三|第一|第二|框架|维度|层面|结构|direction|framework|layer|perspective/i.test(msg.content);
    const hasInsight = length > 50;
    const score = Math.min(10, Math.round(
      (hasStructure ? 3 : 1) + (hasInsight ? 4 : 2) + Math.min(3, Math.floor(length / 30))
    ));

    return {
      messageId: msg.id,
      content: msg.content.slice(0, 100),
      score,
      comment: isZh
        ? generateZhSpeechComment(score, length)
        : generateEnSpeechComment(score, length),
    };
  });

  // Dimension scores (0-100)
  const dimensionScores: DimensionScores = {
    participation: Math.round(participationRatio * 85 + 15),
    logic: Math.round(40 + Math.random() * 50),
    teamwork: Math.round(35 + Math.random() * 55),
    creativity: Math.round(30 + Math.random() * 60),
    leadership: Math.round(25 + Math.random() * 65),
    communication: Math.round(45 + Math.random() * 45),
  };

  // Adjust based on actual performance
  if (userMsgCount > 3) dimensionScores.participation = Math.min(100, dimensionScores.participation + 10);
  if (speechEvaluations.some((s) => s.score >= 8)) dimensionScores.logic = Math.min(100, dimensionScores.logic + 10);

  const overallScore = Math.round(
    Object.values(dimensionScores).reduce((a, b) => a + b, 0) / 6
  );

  const { strengths, improvements, summaryText } = isZh
    ? generateZhEvaluationText(userMsgCount, overallScore, dimensionScores, speechEvaluations)
    : generateEnEvaluationText(userMsgCount, overallScore, dimensionScores, speechEvaluations);

  return {
    overallScore,
    dimensionScores,
    speechEvaluations,
    summaryText,
    strengths,
    improvements,
    generatedAt: Date.now(),
  };
}

function generateZhSpeechComment(score: number, length: number): string {
  if (score >= 8) return '观点清晰，论述有层次，展现了良好的逻辑框架能力。';
  if (score >= 6) return '发言内容有一定深度，可以进一步强化结构化和数据支撑。';
  if (score >= 4) return '表达基本完整，建议增加具体案例或数据来增强说服力。';
  return '发言较简短，鼓励在群面中更大胆地表达自己的观点。';
}

function generateEnSpeechComment(score: number, length: number): string {
  if (score >= 8) return 'Clear and well-structured argument demonstrating strong logical framing ability.';
  if (score >= 6) return 'Good depth in contribution; could further strengthen with more structure and data support.';
  if (score >= 4) return 'Expression is fairly complete; consider adding specific examples or data to enhance persuasiveness.';
  return 'Relatively brief contribution; be more proactive in expressing viewpoints during group discussions.';
}

function generateZhEvaluationText(
  userMsgCount: number,
  overallScore: number,
  dims: DimensionScores,
  speeches: SpeechEvaluation[]
): { strengths: string[]; improvements: string[]; summaryText: string } {
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (userMsgCount >= 3) strengths.push('积极参与讨论，发言频次良好，展现了主动沟通的意识。');
  else improvements.push('发言次数偏少，在群面中应更主动地争取表达机会。');

  if (dims.logic >= 70) strengths.push('逻辑清晰，能够系统地分析和归纳问题，有结构化思维。');
  else improvements.push('建议加强逻辑结构训练，在发言中使用"第一、第二"等框架语言。');

  if (dims.teamwork >= 65) strengths.push('团队协作意识较强，能够承接他人观点并在此基础上推进讨论。');
  else improvements.push('可以多关注其他组员的发言，学会在他人基础上补充和延展。');

  if (dims.creativity >= 60) strengths.push('有一定创新思维，能提出差异化的视角和建议。');
  else improvements.push('可以尝试从不同角度切入问题，提出新颖的观点或解决方案。');

  if (dims.communication >= 60) strengths.push('表达流畅，语言组织能力较好。');
  else improvements.push('建议加强口头表达的练习，提升语言的精准度和说服力。');

  const summaryText =
    `你在本次群面中共发言${userMsgCount}次，总体表现评分为${overallScore}分（满分100分）。` +
    (overallScore >= 75 ? '整体表现优秀，展现了良好的咨询素养和团队协作能力。建议在后续练习中继续强化逻辑框架和创新思维。' :
     overallScore >= 60 ? '整体表现良好，有潜力进一步提升。重点改进方向：加强结构化表达和主动参与度。' :
     '还有较大的成长空间。建议多参加群面模拟练习，重点关注逻辑结构、团队协作和表达能力的提升。');

  return { strengths, improvements, summaryText };
}

function generateEnEvaluationText(
  userMsgCount: number,
  overallScore: number,
  dims: DimensionScores,
  speeches: SpeechEvaluation[]
): { strengths: string[]; improvements: string[]; summaryText: string } {
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (userMsgCount >= 3) strengths.push('Active participation with good speaking frequency — demonstrated initiative in team communication.');
  else improvements.push('Speaking count is on the low side; be more proactive in claiming speaking opportunities during group discussions.');

  if (dims.logic >= 70) strengths.push('Strong logical clarity with systematic analysis and structured thinking.');
  else improvements.push('Consider strengthening logical structuring — try using "first, second, third" framing language in your contributions.');

  if (dims.teamwork >= 65) strengths.push('Good team collaboration awareness — able to build on others\' contributions and advance the discussion.');
  else improvements.push('Pay more attention to other members\' contributions and learn to complement and extend upon them.');

  if (dims.creativity >= 60) strengths.push('Shows creative thinking with differentiated perspectives and suggestions.');
  else improvements.push('Try approaching problems from different angles and proposing novel ideas or solutions.');

  if (dims.communication >= 60) strengths.push('Fluent expression with good language organization skills.');
  else improvements.push('Strengthen oral communication practice to improve linguistic precision and persuasiveness.');

  const summaryText =
    `You spoke ${userMsgCount} time(s) during this group interview with an overall score of ${overallScore}/100. ` +
    (overallScore >= 75 ? 'Strong overall performance demonstrating solid consulting aptitude and team collaboration skills. Continue to strengthen logical frameworks and creative thinking in future practice.' :
     overallScore >= 60 ? 'Good overall performance with clear potential for further improvement. Key focus areas: strengthening structured expression and proactive participation.' :
     'There is significant room for growth. We recommend participating in more group interview simulations, focusing on logical structure, team collaboration, and communication skills.');

  return { strengths, improvements, summaryText };
}
