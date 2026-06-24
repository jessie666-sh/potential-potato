import type { CaseContent, CaseType } from '@/types';
import { useLanguageStore } from '@/store/language-store';

interface CaseTemplate {
  type: CaseType;
  typeLabel: string;
  titleTemplate: string;
  background: string;
  task: string;
  hints: string[];
}

// ===== EN TEMPLATES =====
const enCaseTemplates: CaseTemplate[] = [
  {
    type: 'market-entry',
    typeLabel: 'Market Entry',
    titleTemplate: 'Coffee Chain Entering Southeast Asia',
    background: 'Background: "CloudCafe", a leading domestic coffee chain with 1,200 stores and ¥2.8B annual revenue, faces slowing domestic growth at 5%. The company plans to enter Southeast Asia, targeting Bangkok, Ho Chi Minh City, and Jakarta. First-year investment budget is ¥50M with a 3-year breakeven target. Southeast Asia coffee market grows at 12% annually but already has strong competitors like Starbucks and local brands.',
    task: 'Develop a Southeast Asia market entry strategy for CloudCafe, including priority city selection, entry mode (direct/franchise/JV), and localization plan.',
    hints: ['Consider consumption levels and cultural differences across cities', 'Focus on supply chain setup and talent localization'],
  },
  {
    type: 'market-entry',
    typeLabel: 'Market Entry',
    titleTemplate: 'EV Brand Entering European Market',
    background: 'Background: Domestic EV brand "SpeedEV" sells 150,000 units annually in China at ¥150K-250K price range. It plans to enter Europe (Germany, Norway, Netherlands priority) facing 10% EU tariffs, strict environmental regulations, and mature consumers. Budget: €200M. European EV penetration has reached 25%; incumbents like VW and BMW are accelerating electrification.',
    task: 'Develop SpeedEV\'s European market entry strategy including brand positioning, pricing strategy, and channel selection.',
    hints: ['Consider whether to keep the original brand name or create a European sub-brand', 'Weigh dealership network vs. direct-to-consumer experience stores'],
  },
  {
    type: 'profitability',
    typeLabel: 'Profitability',
    titleTemplate: 'Hotpot Chain Profit Decline Diagnosis',
    background: 'Background: "SpiceHouse" operates 80 directly-owned premium hotpot restaurants with ¥1.2B annual revenue. Net profit margin dropped from 12% to 4% in two years; same-store sales declined 8%. Major costs: ingredients 35%, labor 25%, rent 18%. Menu prices are near ceiling, cannot easily raise further. Competitors are cutting costs through supply chain integration.',
    task: 'Diagnose the root causes of SpiceHouse\'s profit decline and propose a 3-month actionable profit improvement plan.',
    hints: ['Analyze both revenue side (table turnover, average spend) and cost side (supply chain, labor efficiency)', 'Digital tools may play a key role'],
  },
  {
    type: 'profitability',
    typeLabel: 'Profitability',
    titleTemplate: 'SaaS Company Path to Profitability',
    background: 'Background: B2B SaaS company "CloudPlan" (5 years old) offers CRM for SMBs. ARR ¥80M, growing 35% annually, but 40% net loss rate. Customer acquisition cost (CAC) takes 18 months to recover; annual churn rate 25%. Headcount: 280 (55% R&D, 30% sales). Cash runway: 14 months.',
    task: 'Develop an 18-month plan for CloudPlan to reach breakeven, covering both revenue growth and cost optimization.',
    hints: ['Focus on LTV/CAC ratio improvement', 'Consider tiered pricing, customer success team buildout'],
  },
  {
    type: 'growth-strategy',
    typeLabel: 'Growth Strategy',
    titleTemplate: 'EdTech Platform Finding Second Growth Curve',
    background: 'Background: K12 online education platform "LearnVast" has 6M registered users. 1-on-1 tutoring generates 70% of revenue. After regulatory changes, academic tutoring business shrank dramatically, forcing a pivot. Remaining businesses: enrichment education (¥80M ARR), adult vocational training (¥30M ARR), B2B corporate training (early stage). Must find a new growth engine within 12 months.',
    task: 'Develop a transformation growth strategy for LearnVast, clarifying core business direction and resource allocation priorities.',
    hints: ['Consider vocational skills training, corporate digital learning, or senior education', 'Assess market size and competitive landscape for each segment'],
  },
  {
    type: 'growth-strategy',
    typeLabel: 'Growth Strategy',
    titleTemplate: 'Traditional Retailer Omnichannel Growth',
    background: 'Background: Regional supermarket chain "WellMart" operates 60 hypermarkets in East China with ¥4.5B annual revenue but only 2% growth over 3 years. Online sales are under 5% vs. industry average 15%. Core customers are families aged 35-55; younger demographic (25-35) represents only 18%. Self-built app has under 5,000 DAU; no delivery infrastructure.',
    task: 'Develop an omnichannel growth strategy for WellMart, clarifying online-offline synergy and growth targets.',
    hints: ['Instant retail (30-min delivery) is the fastest-growing supermarket channel', 'Consider partnerships with platforms like Meituan or JD Daojia'],
  },
  {
    type: 'ma-integration',
    typeLabel: 'M&A Integration',
    titleTemplate: 'Tech Giant Integrating AI Startup Post-Acquisition',
    background: 'Background: A ¥50B enterprise software group "Titan Tech" acquired an AI NLP startup "Lingxi Intelligence" (50 employees, ¥30M ARR) for ¥800M. The acquisition aims to capture AI talent and technology for integration into the group\'s enterprise product suite. However, Lingxi\'s team is accustomed to a flat, freewheeling startup culture, creating friction with the group\'s hierarchical management style. Core talent attrition risk is estimated at 40%.',
    task: 'Develop an integration plan for Lingxi, focusing on cultural alignment, talent retention, and technology integration.',
    hints: ['Balance "preserving innovation vitality" with "integrating into group systems"', 'Consider phased integration rather than one-shot'],
  },
  {
    type: 'product-strategy',
    typeLabel: 'Product Strategy',
    titleTemplate: 'DTC Beauty Brand Product Line Planning',
    background: 'Background: Emerging skincare brand "CreekWood" (3 years old) built its identity on ingredient transparency. A single serum product generates 80% of ¥120M annual revenue, posing concentration risk. Core users: women aged 25-35 in Tier-1/2 cities, 38% repurchase rate. Brand plans to launch 3-5 new products by year-end with a ¥50M combined R&D and marketing budget.',
    task: 'Plan CreekWood\'s product line expansion strategy, determining category priorities, pricing architecture, and launch cadence.',
    hints: ['Consider extending from existing user needs (moisturizer, eye cream) vs. new demographics (men\'s skincare)', 'Assess market size and competitive intensity per product'],
  },
  {
    type: 'product-strategy',
    typeLabel: 'Product Strategy',
    titleTemplate: 'Life Services App for Young Solo Dwellers',
    background: 'Background: Over 30M young solo dwellers (ages 22-35) live in Tier-1 Chinese cities. Key pain points: cooking inconvenience (high delivery dependency), home repair difficulty, social isolation, safety concerns. Existing apps serve single functions with no integrated solution. Goal: design a comprehensive solo-living assistant app. Core challenge: diverse needs and low willingness to pay.',
    task: 'Design the app\'s product plan, defining core features, user segmentation, and business model.',
    hints: ['Start with 1-2 functions users need daily rather than trying to do everything', 'Consider community operations and premium value-added services'],
  },
  {
    type: 'custom-free',
    typeLabel: 'Custom',
    titleTemplate: 'Custom Topic Discussion',
    background: 'Background: A complex business/organizational challenge that requires structured analysis and collaborative problem-solving from a diverse team of professionals.',
    task: 'Analyze the custom topic, develop a structured approach, and reach team consensus on key recommendations.',
    hints: ['Define the scope and key dimensions of the problem', 'Consider both short-term and long-term implications'],
  },
  {
    type: 'ranking',
    typeLabel: 'Ranking',
    titleTemplate: 'Second Headquarters City Selection Ranking',
    background: 'Background: A multinational tech company plans to establish a second HQ in China. Candidate cities: Chengdu, Hangzhou, Wuhan, Nanjing, Changsha, Xi\'an. Evaluation criteria: talent supply (30%), business environment (25%), cost of living (20%), transportation convenience (15%), government support (10%). The company needs to select and rank the top 3 cities from 6 candidates.',
    task: 'Select the top 3 cities for the second HQ from the 6 candidates, rank them by priority, and justify the ranking.',
    hints: ['Define specific sub-indicators and weights for each dimension', 'Consider 3-5 year development trends, not just current data'],
  },
  {
    type: 'ranking',
    typeLabel: 'Ranking',
    titleTemplate: 'Annual Strategic Initiatives Prioritization',
    background: 'Background: A consumer goods group with ¥6B annual revenue has 10 strategic initiatives proposed by the CEO, but resources allow focus on only 4. Initiatives include: digital transformation (¥50M investment), overseas expansion, brand rejuvenation, supply chain vertical integration, organizational flattening, ESG system buildout, private traffic operations, product line expansion, M&A target screening, and talent pipeline development.',
    task: 'Select 4 highest-priority initiatives from the 10, rank them, and justify the selection.',
    hints: ['Assess each initiative on urgency, impact, feasibility, and resource requirements', 'Consider interdependencies and synergy effects between initiatives'],
  },
  {
    type: 'debate',
    typeLabel: 'Debate',
    titleTemplate: 'Should AI Replace Human Decision-Making in Critical Domains?',
    background: 'Background: As AI rapidly advances, it demonstrates superhuman decision-making in areas from credit approval to medical diagnosis, resume screening to judicial sentencing. Proponents argue AI eliminates bias and boosts efficiency; opponents worry about algorithmic opacity, accountability, and ethical risks. A tech ethics committee must submit policy recommendations to the government.',
    task: 'Discuss whether AI should independently make major decisions in finance, healthcare, and judicial domains, and form a team consensus.',
    hints: ['Differentiate risk tolerance across domains (financial approval vs. medical diagnosis vs. judicial sentencing)', 'Consider an "AI-assisted + human review" transitional model'],
  },
  {
    type: 'debate',
    typeLabel: 'Debate',
    titleTemplate: 'Big Tech High Salary vs. Startup Equity',
    background: 'Background: A top-tier university graduate faces a two-offer dilemma. Option A: major internet company, ¥450K annual salary + ¥100K signing bonus, clear career path but intense workload (996 culture). Option B: Series A AI startup, ¥24K monthly salary + 1% equity (company valued at ¥200M), core team member, but high uncertainty. A recommendation report is needed.',
    task: 'Discuss whether the graduate should choose the big tech company or the startup, weighing short-term compensation, long-term development, and personal growth.',
    hints: ['Quantify expected total compensation over a 3-5 year horizon for comparison', 'Startup equity value must account for success probability and liquidity discount'],
  },
];

// ===== ZH TEMPLATES =====
const zhCaseTemplates: CaseTemplate[] = [
  {
    type: 'market-entry',
    typeLabel: '市场进入',
    titleTemplate: '连锁咖啡品牌进入东南亚市场',
    background: '背景：国内知名连锁咖啡品牌"云咖"在国内拥有1200家门店，年营收28亿元。国内市场增速放缓至5%，决定开拓东南亚市场。目标首选：泰国曼谷、越南胡志明市、印尼雅加达。公司计划首年投入5000万元，3年内实现盈亏平衡。东南亚咖啡市场年增速12%，但已有星巴克、本地品牌等强势竞争对手。',
    task: '请为云咖制定东南亚市场进入策略，包括首选城市、进入模式（直营/加盟/合资）和本地化方案。',
    hints: ['需考虑各城市消费水平、文化习惯差异', '关注供应链搭建和人才本地化'],
  },
  {
    type: 'market-entry',
    typeLabel: '市场进入',
    titleTemplate: '新能源车企进入欧洲市场策略',
    background: '背景：国产新能源汽车品牌"驰电"在国内年销15万台，定价15-25万元区间。现计划进入欧洲市场（德国、挪威、荷兰优先），面临欧盟关税壁垒（10%）、严格的环保法规和成熟的消费者。预算2亿欧元。欧洲新能源渗透率已达25%，本土品牌大众、宝马正在加速电动化。',
    task: '制定驰电的欧洲市场进入策略，包括品牌定位、定价策略和渠道选择。',
    hints: ['考虑是否保留原有品牌名还是创建欧洲子品牌', '经销网络 vs 直营体验店模式需权衡'],
  },
  {
    type: 'profitability',
    typeLabel: '盈利提升',
    titleTemplate: '连锁火锅品牌利润下滑诊断',
    background: '背景："蜀味轩"是一家拥有80家直营门店的中高端火锅连锁，年营收12亿元。近两年净利润率从12%降至4%，同店销售额下降8%。主要成本：食材35%、人力25%、租金18%。菜品价格已接近市场天花板，无法轻易提价。竞对正在通过供应链整合降低成本。',
    task: '诊断蜀味轩利润下滑的核心原因，提出3个月内可落地的利润提升方案。',
    hints: ['从收入端（翻台率、客单价）和成本端（供应链、人效）双线分析', '数字化手段可能在其中发挥关键作用'],
  },
  {
    type: 'profitability',
    typeLabel: '盈利提升',
    titleTemplate: 'SaaS企业从亏损到盈利的转型',
    background: '背景：B2B SaaS公司"云策科技"成立5年，主打中小企业CRM产品。年经常性收入（ARR）8000万元，年增长35%，但净亏损率达40%。获客成本（CAC）18个月才能回收，客户流失率年化25%。公司现有员工280人，研发人员占比55%，销售占30%。账上现金可维持14个月运营。',
    task: '制定云策科技在18个月内实现盈亏平衡的方案，包括收入增长和成本优化两个方向。',
    hints: ['关注客户生命周期价值（LTV）与获客成本（CAC）的比值', '考虑产品分层定价、客户成功体系建设'],
  },
  {
    type: 'growth-strategy',
    typeLabel: '增长战略',
    titleTemplate: '在线教育平台寻找第二增长曲线',
    background: '背景：K12在线教育平台"学海无边"拥有600万注册用户，主要营收来自1对1辅导业务（占收入70%）。"双减"政策后，学科辅导业务大幅萎缩，公司被迫转型。剩余业务：素质教育（年营收8000万）、成人职业教育（年营收3000万）、To B企业培训（起步阶段）。需在12个月内找到新增长极。',
    task: '为学海无边制定转型增长战略，明确核心业务方向和资源分配优先级。',
    hints: ['可考虑职业技能培训、企业数字化学习、银发教育等方向', '需评估各赛道的市场规模和竞争格局'],
  },
  {
    type: 'growth-strategy',
    typeLabel: '增长战略',
    titleTemplate: '传统零售企业的全渠道增长',
    background: '背景：区域性商超品牌"万佳汇"在华东拥有60家大卖场，年营收45亿元，但近3年增速仅2%。线上销售占比不足5%，远低于行业15%的平均水平。核心客群35-55岁家庭用户，年轻客群流失严重，25-35岁用户占比仅18%。公司已自建APP但日活不足5000，配送体系尚未建立。',
    task: '为万佳汇制定全渠道增长战略，明确线上线下的协同方式和增长目标。',
    hints: ['即时零售（30分钟达）是当前商超增长最快的赛道', '可考虑与美团/京东到家等平台的合作策略'],
  },
  {
    type: 'ma-integration',
    typeLabel: '并购整合',
    titleTemplate: '科技巨头收购AI初创后的整合',
    background: '背景：某市值500亿的软件集团"天元科技"以8亿元收购了一家AI自然语言处理初创公司"灵犀智能"（50人团队，年营收3000万）。收购目的在于获取AI人才和技术能力，融入集团的企业软件产品线。但灵犀团队习惯了扁平自由的创业文化，与集团层级分明的管理风格存在冲突，核心人员流失风险高达40%。',
    task: '制定灵犀智能的整合方案，重点解决文化融合、人才保留和技术整合三大问题。',
    hints: ['需要在"保持创新活力"和"融入集团体系"之间找平衡', '考虑阶段性整合而非一步到位'],
  },
  {
    type: 'product-strategy',
    typeLabel: '产品策略',
    titleTemplate: '新消费品牌产品线规划',
    background: '背景：新锐护肤品牌"栖溪"成立3年，以"成分透明"为品牌理念，目前主打一款精华液（占收入80%），年营收1.2亿元。面临产品线单一的风险。用户以25-35岁一二线城市女性为主，复购率38%。品牌计划在年底前推出3-5款新品，研发和营销预算共5000万元。',
    task: '为栖溪规划产品线扩展策略，确定品类优先级、定价体系和上市节奏。',
    hints: ['考虑从现有用户需求延伸（面霜、眼霜）vs 开拓新人群（男士护肤）', '需评估每款产品的市场规模和竞争强度'],
  },
  {
    type: 'product-strategy',
    typeLabel: '产品策略',
    titleTemplate: '为独居青年设计生活服务App',
    background: '背景：一线城市独居青年（22-35岁）超3000万，主要痛点：烹饪麻烦（外卖依赖度高）、家居维修困难、社交孤独、安全顾虑。现有App多为单一功能，缺乏整合方案。目标设计一款综合性的独居生活助手，核心挑战在于需求的多样性和用户付费意愿不高。',
    task: '设计该App的产品方案，明确核心功能、目标用户分层和商业模式。',
    hints: ['可以从"用户每天必用的1-2个功能"切入，而非大而全', '考虑社区化运营和增值服务'],
  },
  {
    type: 'custom-free',
    typeLabel: '自由定制',
    titleTemplate: '自定义主题讨论',
    background: '背景：一个复杂的商业/组织挑战，需要多元化的专业团队进行结构化分析和协作解决。',
    task: '分析自定义主题，制定结构化方案，达成团队共识并给出关键建议。',
    hints: ['明确问题的范围和关键维度', '同时考虑短期和长期影响'],
  },
  {
    type: 'ranking',
    typeLabel: '排序决策',
    titleTemplate: '新一线城市总部选址排序',
    background: '背景：某跨国科技公司计划在华设立第二总部，候选城市：成都、杭州、武汉、南京、长沙、西安。评估维度：人才供给（30%）、营商环境（25%）、生活成本（20%）、交通便利度（15%）、政府支持力度（10%）。公司需要从6个候选城市中选出前3名并排序。',
    task: '请从6个候选城市中选出3个作为第二总部的优先选址，按优先级排序并说明理由。',
    hints: ['需为每个维度设置具体的子指标和权重', '不应仅看当前数据，还需考虑未来3-5年的发展趋势'],
  },
  {
    type: 'ranking',
    typeLabel: '排序决策',
    titleTemplate: '企业年度战略举措优先级排序',
    background: '背景：某消费品集团年营收60亿元，CEO提出了10项年度战略举措，但资源和精力只能聚焦4项。举措包括：数字化转型（预计投入5000万）、海外市场拓展、品牌年轻化升级、供应链垂直整合、组织架构扁平化、ESG体系建设、私域流量运营、产品线扩展、并购标的筛选、人才梯队建设。',
    task: '从10项举措中选出4项最优先执行，按优先级排序并说明理由。',
    hints: ['需要评估每项举措的紧迫性、影响力、可行性和资源需求', '考虑举措之间的依赖关系和协同效应'],
  },
  {
    type: 'debate',
    typeLabel: '辩论评估',
    titleTemplate: 'AI应否在关键领域替代人工决策？',
    background: '背景：随着AI技术的快速发展，从信贷审批到医疗诊断，从简历筛选到司法量刑，AI正在越来越多领域展现超越人类的决策能力。支持方认为AI可消除偏见、提升效率；反对方担忧算法黑箱、责任归属和伦理风险。某科技伦理委员会需要就此问题向政府提交建议报告。',
    task: '请就"AI是否应在金融、医疗、司法等关键领域独立做出重大决策"展开讨论，形成团队共识意见。',
    hints: ['需区分不同领域（金融审批 vs 医疗诊断 vs 司法判决）的风险容忍度', '可考虑"AI辅助+人工复核"的过渡方案'],
  },
  {
    type: 'debate',
    typeLabel: '辩论评估',
    titleTemplate: '大厂高薪 vs 创业公司期权',
    background: '背景：某985高校应届毕业生面临两个offer选择难题。Option A：某互联网大厂，年薪45万+10万签字费，晋升路径清晰但工作强度大（996）；Option B：某A轮AI创业公司，月薪2万+1%期权，公司估值2亿，核心团队成员，但不确定性高。需要给出一份建议报告。',
    task: '就该毕业生应选择大厂还是创业公司展开讨论，综合短期收益、长期发展和个人成长来形成建议。',
    hints: ['量化分析3-5年的预期总收益对比', '创业公司的期权价值需要考虑成功概率和流动性折价'],
  },
];

function getTemplatePool(): CaseTemplate[] {
  const lang = useLanguageStore.getState().lang;
  return lang === 'zh' ? zhCaseTemplates : enCaseTemplates;
}

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** 随机生成一个 case */
export function generateRandomCase(): CaseContent {
  const pool = getTemplatePool();
  const template = pool[Math.floor(Math.random() * pool.length)];
  return buildCaseFromTemplate(template);
}

/** 按类型生成 case */
export function generateCaseByType(caseType: CaseType): CaseContent {
  const pool = getTemplatePool();
  const candidates = pool.filter((t) => t.type === caseType);
  if (candidates.length === 0) {
    const template = pool[Math.floor(Math.random() * pool.length)];
    return buildCaseFromTemplate(template);
  }
  const template = candidates[Math.floor(Math.random() * candidates.length)];
  return buildCaseFromTemplate(template);
}

function buildCaseFromTemplate(template: CaseTemplate): CaseContent {
  return {
    id: `case-${Date.now()}`,
    title: template.titleTemplate,
    type: template.type,
    typeLabel: template.typeLabel,
    background: template.background,
    task: template.task,
    hints: shuffleArray(template.hints),
    timeAllocation: {
      reading: 300,
      presentation: 0,
      discussion: 1500,
      summary: 300,
    },
  };
}
