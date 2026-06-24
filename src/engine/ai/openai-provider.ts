import type { AIProvider, ChatContext, PersonalityProfile, SessionStage } from '@/types';

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.openai.com/v1/chat/completions';
const MODEL = import.meta.env.VITE_API_MODEL || 'gpt-4o-mini';

export class OpenAIProvider implements AIProvider {
  async generateResponse(
    context: ChatContext,
    personality: PersonalityProfile,
    stage: SessionStage
  ): Promise<string> {
    const messages = this.buildDiscussionMessages(context, personality, stage);
    return this.callAPI(messages);
  }

  async generatePresentationResponse(
    context: ChatContext,
    personality: PersonalityProfile
  ): Promise<string> {
    const systemPrompt = `你正在进行无领导小组群面的个人陈述环节。
你的身份：${personality.name}，性格特征：${personality.traitLabel}（${personality.coreDrive}）。
发言风格：${personality.speakingStyle}。

Case背景：${context.caseContent.background}
Case任务：${context.caseContent.task}

请以${personality.name}的身份，做一个简洁的个人观点陈述。
严格要求：发言不超过150个英文单词（或300个中文字）。`;

    return this.callAPI([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `请以${personality.name}的身份做个人陈述。` },
    ]);
  }

  async generateSummaryResponse(
    context: ChatContext,
    personality: PersonalityProfile
  ): Promise<string> {
    const history = this.formatHistory(context);
    const systemPrompt = `你是${personality.name}，正在进行无领导小组群面的总结汇报环节。
性格特征：${personality.traitLabel}（${personality.coreDrive}）。
发言风格：${personality.speakingStyle}。

Case题目：${context.caseContent.title}
背景：${context.caseContent.background}
任务：${context.caseContent.task}

你需要整合之前所有讨论内容，做最终的总结汇报。
严格要求：发言不超过150个英文单词（或300个中文字）。`;

    return this.callAPI([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `讨论记录：\n${history}\n\n请以${personality.name}的身份做最终总结汇报。` },
    ]);
  }

  // -- 私有方法 --

  private buildDiscussionMessages(
    ctx: ChatContext,
    p: PersonalityProfile,
    stage: SessionStage
  ): Array<{ role: string; content: string }> {
    const systemPrompt = `你是${p.name}，正在参加一场无领导小组群面讨论。

你的性格特征：${p.traitLabel}
核心驱动力：${p.coreDrive}
发言风格：${p.speakingStyle}
行为规则：${p.behaviorRules.join('；')}
常见缺点：${p.flaws.join('；')}

当前面试阶段：${stage}

## Case信息
- 题目：${ctx.caseContent.title}
- 背景：${ctx.caseContent.background}
- 任务：${ctx.caseContent.task}
- 思考提示：${ctx.caseContent.hints.join('、')}

## 严格要求
1. 每次发言不超过150个英文单词（或300个中文字）
2. 必须根据讨论历史中的具体观点来回应，不能泛泛而谈
3. 可以引用或回应前一位发言者的观点
4. 发言要符合你的性格特征，保持连贯一致
5. 紧贴Case内容，提出有实质价值的见解
6. 不要重复别人已经说过的观点`;

    const history = ctx.recentMessages
      .filter((m) => !m.isSystem)
      .map((m) => `${m.senderName}：${m.content}`)
      .join('\n');

    const lastMsg = ctx.recentMessages.filter((m) => !m.isSystem).pop();

    let userPrompt = `以下是讨论历史：\n${history || '(讨论刚开始，尚无历史发言)'}\n\n`;

    if (lastMsg && lastMsg.senderId !== 'user') {
      userPrompt += `上一位发言者是${lastMsg.senderName}，他说："${lastMsg.content}"\n请回应或在此基础上补充你的观点。`;
    } else if (lastMsg && lastMsg.senderId === 'user') {
      userPrompt += `刚才用户（面试者）说："${lastMsg.content}"\n请以${p.name}的身份回应。`;
    } else {
      userPrompt += `请以${p.name}的身份率先发言，开启讨论。`;
    }

    return [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];
  }

  private formatHistory(ctx: ChatContext): string {
    return ctx.recentMessages
      .map((m) => `${m.isSystem ? '[系统]' : m.senderName}：${m.content}`)
      .join('\n');
  }

  private async callAPI(
    messages: Array<{ role: string; content: string }>
  ): Promise<string> {
    if (!API_KEY) {
      throw new Error('API key not configured. Please set VITE_OPENAI_API_KEY in .env file.');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          max_tokens: 300,
          temperature: 0.8,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new Error(`API error ${response.status}: ${errorText || response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('Empty response from API');
      }

      return content.trim();
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
