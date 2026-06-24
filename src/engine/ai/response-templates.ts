import type { SessionStage, PersonalityProfile } from '@/types';
import { useLanguageStore } from '@/store/language-store';

interface TemplateEntry {
  stage: SessionStage;
  trait?: string;
  templates: string[];
}

// ===== EN TEMPLATES =====
const enTemplates: TemplateEntry[] = [
  {
    stage: 'discussion',
    trait: 'framework-leader',
    templates: [
      'After listening to everyone, I think we can build a more systematic framework. From the external environment perspective, {keyword1} is the biggest trend variable right now — meaning our entry point should focus on shifting user needs. From an internal capability standpoint, {keyword2} is our strongest competitive asset. If we can bridge these two, we may arrive at a highly differentiated solution. I suggest we split the remaining discussion into three parts: first align on core assumptions, then break down execution pathways, and finally run a risk assessment. This ensures depth without missing any critical dimensions.',
      'On {keyword1}, I have mapped it across three layers. The first is strategic — we need to clarify the fundamental tension in this case: is it slow growth or efficiency bottlenecks? From the materials, {keyword2} seems to be the root cause. The second layer is tactical — once we lock in the strategy, execution should center on {keyword3}. The third is risk — if our bet on {keyword2} is off, what is our fallback? The overall logical chain is fairly clear now. Does this breakdown make sense to everyone?',
      'Let me pull together the threads so far. {prevSpeakerName} made a strong point about {keyword1}, but I think we still need another layer from the {keyword2} angle. A common trap with this kind of case is diving into details before the structure is set. My suggestion: priority one is resolving the core contradiction around {keyword1}; priority two is optimizing resource allocation for {keyword2}. If we follow this logic chain, the final recommendation will be very coherent.',
      'I will try to synthesize our scattered ideas into one framework. I see two big questions: first, market opportunity assessment — what {keyword1} trends are we actually seeing? Second, organizational capability fit — can our existing {keyword2} capabilities support this direction? If we answer both well, the broad direction is set. Execution details can then be fleshed out along this spine. Did I miss anything important?',
    ],
  },
  {
    stage: 'discussion',
    trait: 'opponent',
    templates: [
      'I want to offer a counter-perspective. {prevSpeakerName}\'s point about {keyword1} makes sense on the surface, but it may not hold if we change the context. Let me offer an analogy: {analogy}. The core issue is whether we are overestimating the upside of {keyword2} while underestimating its execution complexity and potential blowback. In many real-world cases, {keyword1} looks like a growth engine on paper, but the friction during rollout is often three to four times expectations. I think before we commit, we need at minimum a stress test: if {keyword2} takes a sharp negative turn, does our plan still work?',
      'I want to challenge the consensus direction. Everyone seems to default to {keyword1} as a positive move, but if we look at recent industry cases — {example} — their outcomes on similar decisions were actually quite poor. The root cause was ignoring {keyword2} as a hidden variable. This reminds me of {analogy}. We cannot just look at surface-level opportunity; we have to dig into the vulnerabilities underneath. I suggest keeping a risk-assessment lens active even as the group moves forward, and at minimum leaving a backup path in the final plan.',
      'I am not fully aligned with the majority view here. {keyword1} looks appealing, but there is an overlooked angle — consumer inertia. Why do so many well-designed strategies fail to gain traction? Because the cost of migration from the old solution to the new one is consistently underestimated. If our plan requires habit change from users, {keyword2} is the real bottleneck. I think the final recommendation needs a dedicated section on "reducing migration friction." If we do not address this, even the most elegant framework may fail in execution.',
      'I am spotting a potential logical gap. We have been trading off {keyword1} versus {keyword2}, but has anyone questioned whether the case premise itself is worth challenging? Take {example} — their initial framework was later proven completely wrong because the market environment shifted fundamentally during the analysis period. I suggest we spend a few minutes stress-testing our baseline assumptions before racing to build on them. If the premise is flawed, everything built on top of it is meaningless.',
    ],
  },
  {
    stage: 'discussion',
    trait: 'time-keeper',
    templates: [
      'Time check — we have roughly {remainingMinutes} minutes left. The {keyword1} discussion has been thorough; I suggest we wrap it up with a quick synthesis and move to {keyword2}. If we stay on {keyword1} much longer, we risk compressing the more important topics ahead. My proposal: in the next few minutes, each person gives their one-line verdict on {keyword2} so we can align quickly. We should also reserve at least five minutes for final integration.',
      'A time milestone reminder. We are about halfway through the {keyword1} discussion, but {keyword2} is a complex topic still ahead. I suggest closing {keyword1} within the next five minutes and switching to {keyword2} immediately. If anyone has a must-add point on {keyword1}, please keep it concise. That way we ensure every core topic gets adequate coverage before the clock runs out.',
      'As time coordinator, I want to flag that we are in full flow, which is great. But procedurally, {keyword1} has taken more time than planned. I suggest a quick vote or directional check to lock in the {keyword1} conclusion, then focus energy on {keyword2}. Our goal is a complete, logically coherent recommendation within the time limit — not perfection on any single detail. Does this pacing work for the team?',
      'At this checkpoint, I want to give everyone a progress snapshot. The {keyword1} discussion has generated solid ideas — the priority now is converging them into a crisp conclusion. The next focus should be {keyword2}: execution feasibility and resource matching. If we do not discuss execution properly, the strategic discussion lacks a landing pad. I suggest one minute each to share core thoughts, then quick aggregation. This ensures a complete output for this phase.',
    ],
  },
  {
    stage: 'discussion',
    trait: 'storyteller',
    templates: [
      'I want to share a relevant case that might inspire us. {example} — they faced a situation very similar to ours. Initially they also zeroed in on {keyword1}, but the real turning point came when they shifted attention from {keyword1} to actual user experience. The team spent two weeks doing deep user interviews and found that what users cared about most was not fancy features, but whether the most basic {keyword2} was done well. That insight completely changed their product strategy. I think we could borrow this thinking — go back to the most fundamental user need first.',
      'Let me use an everyday analogy to make my point. {analogy} — it is essentially like a {metaphor}. It looks complicated on the surface, but the core logic is simple: success is not about perfecting every link, but about making one or two critical nodes excellent. Back to our case, I think {keyword1} is that "critical node." All resources and energy should tilt toward it. {keyword2} and {keyword3} can be done, but should not be the main thrust.',
      'On {keyword1}, let me share a story that stuck with me. A startup facing a market-entry decision had almost exactly our dilemma — go down the {keyword2} path or the {keyword3} path. They ultimately chose a "third way": creatively combining {keyword1} and {keyword2}. Specifically, they used a {keyword2} strategy to win a niche market and build credibility, then scaled that with {keyword1} thinking. This approach proved highly successful. I think we could explore a similar combinatorial approach.',
      'I will add a visual example. {example} — when facing the {keyword1} problem, instead of pushing product directly, they did three things. Step one: redefined the target user persona, breaking the vague "everyone" into three concrete segments. Step two: designed a minimal experience loop for each segment. Step three: ran a simple A/B test and validated core assumptions in two weeks. The efficiency was remarkable. I think we can borrow this approach — turn abstract strategy questions into testable experiments.',
    ],
  },
  {
    stage: 'discussion',
    trait: 'integrator',
    templates: [
      'Let me try to integrate what I have heard. The viewpoints seem to cluster into two directions: one emphasizes {keyword1} as the cornerstone of the entire plan — echoed by several earlier contributions; the other is more concerned with {keyword2} as the biggest variable in actual execution. These two directions are not contradictory. My suggestion: treat {keyword1} as the long-term strategic anchor and {keyword2} as the near-term priority to attack. The advantage is strategic steadiness combined with clear execution grip. Does this integration feel acceptable?',
      'After hearing everyone, the discussion direction is becoming clearer, but we are still missing a key integration step. The core themes so far are {keyword1}, {keyword2}, and {keyword3}. We broadly agree on {keyword1}; there is still misalignment on {keyword2} that needs resolving; and {keyword3} currently lacks sufficient data support. I suggest the remaining time be allocated as: five minutes to resolve the {keyword2} divergence, then quickly align on {keyword3} assumptions, and reserve five minutes for stitching the full logic chain. If time runs short, {keyword3} can be flagged as "assumptions requiring further validation" in the final presentation.',
      'I want to help structure what we have produced so far. Several key insights have emerged: on {keyword1}, the judgment is converging nicely; on {keyword2}, {prevSpeakerName}\'s angle was especially valuable and elevated the whole discussion; on {keyword3}, the direction is correct even if data is thin. What we need now is not more divergence but threading these pearls into a necklace. I volunteer to do a quick integration, and then everyone can add final touches. This ensures the presentation is logically complete and well-layered.',
    ],
  },
  {
    stage: 'discussion',
    trait: 'adjuster',
    templates: [
      'I notice we are deep into execution details for {keyword1}, but I suggest we step back and recalibrate the granularity. Are we spending too much time at the tactical level? {keyword2} — the fundamental strategic question — has not been fully aligned yet. If the direction is uncertain, all the execution discussions could be overturned later. I propose five minutes to clarify "what is our core positioning," then return to execution. Direction must be right before details matter.',
      'Pause — I am sensing a structural issue in our discussion. We have cycled between {keyword1} and {keyword2} several rounds without touching a more fundamental question: what is the "winning move" in this case? Different winning moves map to entirely different strategy paths. If it is {keyword3}-driven, the plan should lean toward efficiency; if it is experience-driven, the plan should center on {keyword1}. I suggest we align on this fundamental proposition first, or we risk circling the periphery.',
      'I have noticed the discussion is heading in a risky direction — we are starting to hyper-focus on optimizing {keyword1} while ignoring systemic coherence. A good recommendation is not a collection of optimization points but an organic whole where pieces connect logically. If the relationship between {keyword2} and {keyword3} is not clarified, the final plan will feel fragmented. I suggest two minutes each for everyone to silently think: "what is the story of our plan from the user\'s perspective?" Then resume discussion.',
    ],
  },
  // Summary templates (for evaluation usage)
  {
    stage: 'summary',
    templates: [
      'Alright, I will now deliver the final summary on behalf of the team. After forty minutes of in-depth discussion, we have formed the following core conclusions. First, at the strategic positioning level, we unanimously agree that {keyword1} is the breakthrough point, driven by the clear {keyword2} trend in the current market environment — delay could mean a very narrow window. Second, on the execution pathway, we recommend a three-phase approach: phase one focuses on {keyword3} to build initial validation; phase two uses resource concentration to achieve scale; phase three builds competitive moats. Third, we have identified three key risks: market response uncertainty, organizational capability alignment, and competitor reaction speed — each with corresponding mitigation measures. The core logic of the plan is "using {keyword1} as the entry point, {keyword2} as the accelerator, and {keyword3} as the moat." Thank you everyone for your collaboration and time.',
      'Let me present the team\'s conclusions. After thorough discussion and debate, our recommendation is built around "one core, two pillars, three initiatives." The core is {keyword1} — the single most powerful lever in this case; we judge that getting this right naturally aligns everything else. The two pillars are {keyword2} and {keyword3}, corresponding respectively to external market opportunity and internal organizational capability. The three initiatives: first, complete an MVP validation of {keyword1} within the next three months; second, simultaneously begin resource accumulation and team building for {keyword2}; third, establish a continuous competitive intelligence system to manage {keyword3} uncertainty. During our discussion, the team had healthy debate on certain execution details but reached strong alignment on strategic direction. Overall, this is a logically rigorous and practically executable recommendation. Thank you all for your time.',
    ],
  },
];

// ===== ZH TEMPLATES =====
const zhTemplates: TemplateEntry[] = [
  {
    stage: 'discussion',
    trait: 'framework-leader',
    templates: [
      '听完前面几位同学的观点，我觉得我们可以建立一个更系统的分析框架。从外部环境来看，{keyword1}是当前最大的趋势变量，这意味着我们的切入点应该聚焦在用户需求的变化上；从内部能力来看，{keyword2}是我们最核心的竞争力，如果能把这两者结合起来，可能会产生一个非常有差异化的方案。我建议我们接下来的讨论分成三块：先对齐核心假设，再拆解具体的执行路径，最后做一个风险评估。这样既能保证深度，又不会遗漏关键维度。',
      '关于{keyword1}这个问题，我梳理了一下，觉得可以从三个层面来推进。第一层是战略层面，我们需要明确这个案例的本质矛盾到底是什么——是增长乏力还是效率瓶颈？从材料来看，{keyword2}可能才是根本症结所在。第二层是战术层面，一旦确定了战略方向，具体的落地措施可以围绕{keyword3}展开。第三层是风险层面，我们还需要考虑到如果{keyword2}的判断有偏差，备选方案应该是什么。整个逻辑框架已经比较清晰了，大家觉得这样拆解合理吗？',
      '我先帮大家理一理目前的讨论脉络。关于{keyword1}，{prevSpeakerName}提到了一个很关键的点，但我认为还需要从{keyword2}的角度再补一层。很多人在面对这类案例时容易跳进细节，忽略了整体结构。我的建议是，我们先把问题的优先级排出来：第一优先级是解决{keyword1}的根本矛盾，第二优先级是优化{keyword2}的资源配置。按照这个逻辑链条往下推，最终方案的逻辑性会非常强。',
      '让我试着把现在零散的观点整合到一个框架里。我觉得这个案例的核心可以归为两个大问题：第一个是市场机会的判断——我们到底看到了怎样的{keyword1}趋势？第二个是组织能力的匹配——我们现有的{keyword2}能不能支撑这个方向？把这两个问题回答清楚，整个方案的大方向就定了。之后的具体执行细节，可以沿着这个主轴线往下细化。我这样的归纳有没有遗漏大家的什么观点？',
    ],
  },
  {
    stage: 'discussion',
    trait: 'opponent',
    templates: [
      '我可能要提一个不太一样的看法。{prevSpeakerName}刚才说的{keyword1}这个方向，从表面上看确实很有道理，但如果换一个场景来思考，就不一定成立了。我举一个类比：{analogy}。核心问题在于，我们是不是过度假设了{keyword2}的正面效应，而低估了它的执行难度和潜在反噬？在很多实际案例中，{keyword1}看似是增长引擎，实际落地时遇到的阻力往往是预期的三到四倍。所以我觉得在推进之前，至少要做一次压力测试：如果{keyword2}这个变量出现极端负面变化，我们的方案还有效吗？',
      '我想挑战一下目前的共识方向。大家似乎都默认{keyword1}是一个正面的选择，但回顾近几年的行业案例，{example}，他们在类似决策上的结果其实很不理想，核心原因就是忽略了{keyword2}这个隐藏变量。这让我想起{analogy}，我们不能只看表面的机会，还要深挖背后的脆弱点。我建议在大家继续沿着现有方向讨论的同时，我保留一个风险评估的视角，至少在最终方案里留一条backup path。',
      '我不完全赞成现在的主流意见。虽然{keyword1}看起来很吸引人，但有一个角度被忽略了——消费者行为的惰性。很多看似完美的方案为什么推不动？因为用户从旧方案迁移到新方案的成本被严重低估了。如果我们的方案需要用户改变习惯，那{keyword2}才是真正的瓶颈。我觉得在最终方案中，至少需要单独用一部分来讨论"如何降低迁移阻力"这个命题。这个问题不解决，前面的框架再漂亮也可能执行不下去。',
      '我观察到一个潜在的逻辑漏洞。我们一直在讨论{keyword1}和{keyword2}之间如何权衡，但有没有想过这个案例的前提假设本身就值得质疑？比如{example}，他们在做类似分析时，最初的框架后来被证明是完全错误的，因为市场环境在分析期间已经发生了根本变化。所以我建议我们多花几分钟来验证一下底层假设，而不是急着在现有前提下构建方案。如果前提不对，后面所有的推导都没有意义。',
    ],
  },
  {
    stage: 'discussion',
    trait: 'time-keeper',
    templates: [
      '关注一下时间，我们目前大概还剩{remainingMinutes}分钟左右，{keyword1}这部分已经讨论得比较充分了，我觉得可以做一个阶段性小结，然后快速推进到{keyword2}的讨论。如果继续在{keyword1}上深入，可能会压缩后面更重要的环节。我提议接下来几分钟，每人用一两句话给出自己对{keyword2}的核心判断，这样可以高效对齐大家的思路。时间上我觉得讨论环节我们还需要预留至少五分钟来整合最终方案。',
      '我来做一个时间节点提醒。按照我们现在讨论的节奏，{keyword1}的讨论刚刚过半，但后面还有{keyword2}这个比较复杂的议题需要解决。我建议我们把{keyword1}的讨论控制在接下来的五分钟内收尾，然后立刻切换到{keyword2}。如果大家对{keyword1}还有什么关键补充，请尽量简洁地提出来。这样我们可以保证在时间耗尽之前，所有核心议题都得到了充分的讨论。',
      '作为时间协调，我想提醒一下，我们现在的讨论正在进行中，大家表现都很积极。但从流程的角度看，{keyword1}已经花费了比预期更多的时间。我建议接下来快速做一个投票或者定向表态，把{keyword1}的核心结论定下来。然后集中精力讨论{keyword2}。毕竟我们的目标是在规定时间内产出一个完整的、逻辑自洽的方案，而不是在某个细节上追求完美。大家同意这个节奏吗？',
      '到目前这个时间节点，我需要给大家一个整体进度的反馈。关于{keyword1}的讨论已经产生了很多有价值的观点，现在最关键的是把它们收敛成一个清晰的结论。我认为接下来的重点应该是{keyword2}的执行可行性和资源匹配问题。如果我们在执行层面没有讨论清楚，前面的战略讨论就缺乏落地支撑。建议每人集中一分钟表达核心观点，然后快速汇总。这样可以确保我们在这个环节有一个完整的输出。',
    ],
  },
  {
    stage: 'discussion',
    trait: 'storyteller',
    templates: [
      '我想分享一个相关的案例，可能对我们有启发。{example}，他们当时遇到的情况和我们这个案例非常像。最初他们也是聚焦在{keyword1}这个方向，但真正让他们成功的转折点，是当他们把注意力从{keyword1}转移到了用户的真实体验上。团队花了两周时间做深度用户访谈，发现用户最在乎的根本不是那些高大上的功能，而是最基础的{keyword2}做得够不够好。这个发现完全改变了他们的产品策略。我觉得我们也可以借鉴这个思路，先回到用户最根本的需求上思考。',
      '让我用一个生活中的类比来帮大家理解我的想法。{analogy}，这其实就像一个{metaphor}，表面上看起来很复杂，但核心逻辑其实很简单——成功的关键不是追求每一个环节的完美，而是在最关键的一两个节点上做到极致。回到我们的案例，我觉得{keyword1}就是我们整个方案的"关键节点"，所有资源和精力都应该优先向这个方向倾斜。其他的{keyword2}和{keyword3}，可以做，但不应该成为主攻方向。',
      '关于{keyword1}，我给大家讲一个我印象很深的故事。有一家初创公司，在做市场进入策略的时候，面临和我们几乎一样的选择——是走{keyword2}的路线还是走{keyword3}的路线。他们最终选择了一个"第三条路"，也就是把{keyword1}和{keyword2}做一个创造性的结合。具体做法是，先用{keyword2}的策略打透一个小众市场建立口碑，然后再用{keyword1}的思路去规模化复制。这个策略后来被证明非常成功。我觉得我们的方案里也可以考虑类似的"组合思维"。',
      '我补充一个有画面感的例子。{example}，他们在面对{keyword1}这个问题时，没有直接硬推产品，而是先做了三件事：第一步，重新定义目标用户画像，把模糊的"所有人"细分成具体的三类用户；第二步，为每类用户设计了一个最小的体验闭环；第三步，用一个简单的A/B测试在两周之内验证了核心假设。这个过程的效率非常高。我觉得我们也可以借鉴这个思路，把抽象的战略问题转化成一个可执行的实验方案。',
    ],
  },
  {
    stage: 'discussion',
    trait: 'integrator',
    templates: [
      '我试着把大家刚才的讨论整合一下。目前来看，大家的观点大致可以分为两个方向：第一个方向强调{keyword1}的重要性，认为这是整个方案的基石，代表人物有之前几位同学的观点；第二个方向更关注{keyword2}，认为这是实际落地过程中的最大变量。其实这两个方向并不矛盾。我的建议是，我们可以把{keyword1}作为长期战略目标，把{keyword2}作为短期优先攻克的任务。这样做的好处是既保持了战略定力，又在执行层面有清晰的抓手。大家觉得这个整合方向可以接受吗？',
      '听完所有人的发言，我觉得整体的讨论方向越来越清晰了，但还缺少一个关键的整合。目前讨论中涉及的核心议题包括{keyword1}、{keyword2}和{keyword3}。其中{keyword1}大家基本达成共识，{keyword2}还有不同意见需要再对齐，{keyword3}暂时缺乏足够的数据支撑。我建议接下来的时间我们这样分配：花五分钟把{keyword2}的分歧解决掉，然后快速对齐{keyword3}的假设，最后留五分钟汇总整个方案的逻辑链条。如果时间不够，{keyword3}可以在最终汇报中标注为"需要进一步验证的假设"。',
      '我想帮大家做一次内容上的梳理。我们讨论到目前为止，产生了几个非常关键的观点：关于{keyword1}，大家的结论越来越趋同；关于{keyword2}，{prevSpeakerName}提出的那个角度非常有价值，把整个讨论提升了一个层次；关于{keyword3}，虽然信息还不够充分，但方向是正确的。现在需要的不是更多的发散，而是把这些珍珠串成一条项链。我建议由我来做一个快速的汇总，然后大家在这个汇总的基础上做最后的补充和修正。这样可以确保汇报时逻辑完整、层次分明。',
    ],
  },
  {
    stage: 'discussion',
    trait: 'adjuster',
    templates: [
      '我观察到现在大家主要在讨论{keyword1}的具体执行细节，但我建议我们先退一步，重新审视一下整个讨论的颗粒度。我们是不是在战术层面花的时间太多了？{keyword2}这个根本性的战略问题我们其实还没有完全对齐。如果方向不确定，后面所有的执行讨论都可能会被推翻。所以我提议花五分钟左右，先把"我们的核心定位到底是什么"这个问题讨论清楚，然后再回来细化执行方案。方向对了，细节才有意义。',
      '停一下，我发现目前的讨论有一个结构性的问题。大家在{keyword1}和{keyword2}之间已经反复讨论了好几轮，但都没有触及一个更根本的命题——这个案例的"决胜点"到底在哪里？不同的决胜点对应完全不同的策略路径。如果是{keyword3}导向的，那方案应该侧重效率；如果是体验导向的，方案就应该侧重{keyword1}。我建议我们先对这个根本命题达成一致，否则后面的讨论可能一直在外围打转。',
      '我注意到目前的讨论正在往一个比较危险的方向走——我们开始过度聚焦在{keyword1}的优化上，而忽略了整个方案的系统性。一个好的方案不应该是几个优化点的简单叠加，而应该是一个有机的整体，各个环节之间要有内在的逻辑关联。{keyword2}和{keyword3}之间的关系如果不理清，最终的方案会显得很割裂。我建议大家用两分钟各思考一下"我们的方案从用户视角来看是一个怎样的故事"，然后再继续讨论。',
    ],
  },
  {
    stage: 'summary',
    templates: [
      '好的，我现在来做一个最终的总结汇报。经过我们团队四十分钟的深入讨论，我们对这个案例形成了以下核心结论：首先，在战略定位层面，我们一致认为{keyword1}是整个方案的突破口，原因是当前的市场环境呈现出明显的{keyword2}趋势，如果不及早切入，窗口期可能非常有限。其次，在执行路径上，我们建议分三步走：第一步聚焦{keyword3}建立初步验证，第二步通过资源倾斜实现规模化，第三步构建竞争壁垒。最后，我们识别了三个关键风险：市场反应的不确定性、组织能力的匹配度、以及竞争者的反应速度。针对每个风险我们都准备了对应的缓解措施。整个方案的核心逻辑是"以{keyword1}为切入点，以{keyword2}为加速器，以{keyword3}为护城河"。感谢大家的协作和时间。',
      '让我代表团队来做本次讨论的总结。经过充分讨论和辩论，我们的方案围绕"一个核心、两个支柱、三个举措"展开。核心是{keyword1}——这是整个案例中最关键的杠杆点，我们判断只要这个点做对了，其他环节会自然理顺。两个支柱分别是{keyword2}和{keyword3}，它们分别对应外部市场机会和内部组织能力。三个举措包括：第一，在接下来的三个月内完成{keyword1}的MVP验证；第二，同时启动{keyword2}的资源储备和团队搭建；第三，建立一个持续的竞争情报监控体系来应对{keyword3}的不确定性。在讨论过程中，我们团队对某些执行细节存在不同看法，但最终在战略方向上达成了高度一致。整体而言，这是一个逻辑严密、可落地执行的方案。谢谢大家的时间。',
    ],
  },
];

export function getTemplatesForStage(
  stage: SessionStage,
  trait?: string,
  language?: 'zh' | 'en'
): TemplateEntry[] {
  const pool = (language || useLanguageStore.getState().lang) === 'zh' ? zhTemplates : enTemplates;
  return pool.filter(
    (t) => t.stage === stage && (!t.trait || t.trait === trait)
  );
}

export function getGenericTemplates(stage: SessionStage, language?: 'zh' | 'en'): string[] {
  const pool = (language || useLanguageStore.getState().lang) === 'zh' ? zhTemplates : enTemplates;
  const entry = pool.find(
    (t) => t.stage === stage && !t.trait
  );
  return entry?.templates || [];
}
