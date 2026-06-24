import type { CaseContent, CaseType, CaseTypeInfo } from '@/types';
import { caseTypeRegistry } from '@/types';
import { generateCase as generateTemplateCase } from '.';
import { useLanguageStore } from '@/store/language-store';

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.openai.com/v1/chat/completions';
const MODEL = import.meta.env.VITE_API_MODEL || 'gpt-4o-mini';

const zhTypeLabels: Record<CaseType, string> = {
  'market-entry': '市场进入',
  'profitability': '盈利提升',
  'growth-strategy': '增长战略',
  'ma-integration': '并购整合',
  'product-strategy': '产品策略',
  'custom-free': '自由定制',
  'ranking': '排序决策',
  'debate': '辩论评估',
};

/**
 * 使用 AI API 根据用户自定义话题生成 Case
 */
export async function generateCustomCase(topic: string): Promise<CaseContent> {
  if (!API_KEY) {
    console.warn('API key not configured, falling back to template-based case generation');
    return generateTemplateCase();
  }

  const lang = useLanguageStore.getState().lang;
  const isZh = lang === 'zh';

  const systemPrompt = isZh
    ? `你是一个顶级咨询公司的面试出题人。请根据用户提供的话题，生成一个全新的无领导小组讨论Case。

## 用户话题：${topic}

## 输出JSON格式：
{
  "title": "公司名称和场景描述（虚构，必须独特不重复）",
  "typeLabel": "自由定制",
  "background": "详细的案例背景，包含虚构公司的具体数据（市场规模、营收、增长率等），2-3段，中文描述",
  "task": "明确的小组讨论任务，中文描述",
  "hints": ["思考提示1（中文）", "思考提示2（中文）", "思考提示3（中文）"]
}

## 要求：
1. 紧密围绕用户提供的话题方向
2. 虚构一家全新的公司，公司名称要有创意，绝不重复
3. 背景信息必须具体，包含可量化的数据
4. 任务要明确且有拆解空间
5. 提供2-3条有价值的思考提示
6. 输出纯JSON，不要包含markdown代码块标记`
    : `You are a case interviewer at a top consulting firm. Generate a completely new group discussion case based on the user's topic.

## User Topic: ${topic}

## JSON Output Format:
{
  "title": "Fictional company name and scenario (must be unique)",
  "typeLabel": "Custom",
  "background": "Detailed case background with specific data (market size, revenue, growth rates, etc.), 2-3 paragraphs",
  "task": "Clear group discussion task",
  "hints": ["Hint 1", "Hint 2", "Hint 3"]
}

## Requirements:
1. Stay closely aligned with the user's topic direction
2. Create a completely fictional company with a creative, unique name
3. Background must include specific, quantifiable data
4. Task must be clear with room for structured analysis
5. Provide 2-3 valuable thought-provoking hints
6. Output pure JSON without markdown code block markers`;

  const userPrompt = isZh
    ? '请生成一个全新的、与用户话题紧密相关的无领导小组讨论Case。输出纯JSON格式，不要使用markdown代码块。'
    : 'Generate a completely new case closely related to the user topic for a group discussion interview. Output pure JSON format without markdown code blocks.';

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
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 800,
        temperature: 1.0,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`API error ${response.status}`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;

    if (!rawContent) {
      throw new Error('Empty response from API');
    }

    const jsonStr = rawContent
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .trim();

    const parsed = JSON.parse(jsonStr);

    return {
      id: `case-${Date.now()}`,
      title: parsed.title || `${topic}`,
      type: 'custom-free',
      typeLabel: parsed.typeLabel || (isZh ? '自由定制' : 'Custom'),
      background: parsed.background || '',
      task: parsed.task || '',
      hints: Array.isArray(parsed.hints) ? parsed.hints : [],
      timeAllocation: {
        reading: 300,
        presentation: 0,
        discussion: 1500,
        summary: 300,
      },
    };
  } catch (e) {
    console.warn('Custom AI case generation failed, falling back to templates:', e);
    return generateTemplateCase();
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * 使用 AI API 生成一个全新的 Case
 * 失败时自动降级到模板引擎
 */
export async function generateAICase(caseType?: CaseType): Promise<CaseContent> {
  if (!API_KEY) {
    console.warn('API key not configured, falling back to template-based case generation');
    return generateTemplateCase(caseType);
  }

  const lang = useLanguageStore.getState().lang;
  const isZh = lang === 'zh';

  const typeInfo = caseType
    ? caseTypeRegistry.find((t) => t.type === caseType)
    : caseTypeRegistry[Math.floor(Math.random() * caseTypeRegistry.length)];

  const selectedType = typeInfo?.type || 'market-entry';
  const typeLabel = isZh ? (zhTypeLabels[selectedType] || selectedType) : (typeInfo?.label || 'Market Entry');
  const exampleTitle = typeInfo?.exampleTitle || '';

  const systemPrompt = isZh
    ? ZhCaseSystemPrompt(selectedType, typeLabel, exampleTitle)
    : EnCaseSystemPrompt(selectedType, typeLabel, exampleTitle);

  const userPrompt = isZh
    ? '请生成一个全新的、与以往完全不同的无领导小组讨论Case。输出纯JSON格式，不要使用markdown代码块。'
    : 'Generate a completely new and unique case for a group discussion interview. Output pure JSON format without markdown code blocks.';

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
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 800,
        temperature: 1.0, // High temperature for diversity
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`API error ${response.status}`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;

    if (!rawContent) {
      throw new Error('Empty response from API');
    }

    // Parse JSON from response (handle markdown code blocks)
    const jsonStr = rawContent
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .trim();

    const parsed = JSON.parse(jsonStr);

    return {
      id: `case-${Date.now()}`,
      title: parsed.title || `${typeLabel} Case`,
      type: selectedType,
      typeLabel: parsed.typeLabel || typeLabel,
      background: parsed.background || '',
      task: parsed.task || '',
      hints: Array.isArray(parsed.hints) ? parsed.hints : [],
      timeAllocation: {
        reading: 300,
        presentation: 0,
        discussion: 1500,
        summary: 300,
      },
    };
  } catch (e) {
    console.warn('AI case generation failed, falling back to templates:', e);
    return generateTemplateCase(caseType);
  } finally {
    clearTimeout(timeoutId);
  }
}

function ZhCaseSystemPrompt(caseType: CaseType, typeLabel: string, exampleTitle: string): string {
  return `你是一个顶级咨询公司的面试出题人。请根据以下要求生成一个全新的无领导小组讨论Case。

Case类型：${typeLabel}（${caseType}）
参考示例（不要照抄）：${exampleTitle}

## 输出JSON格式：
{
  "title": "公司名称和场景描述（虚构，必须独特不重复）",
  "typeLabel": "${typeLabel}",
  "background": "详细的案例背景，包含虚构公司的具体数据（市场规模、营收、增长率等），2-3段，中文描述",
  "task": "明确的小组讨论任务，中文描述",
  "hints": ["思考提示1（中文）", "思考提示2（中文）", "思考提示3（中文）"]
}

## 要求：
1. 虚构一家全新的公司，公司名称要有创意，绝不重复
2. 背景信息必须具体，包含可量化的数据
3. 任务要明确且有拆解空间
4. 提供2-3条有价值的思考提示
5. 确保每次生成的Case都完全不同
6. 输出纯JSON，不要包含markdown代码块标记`;
}

function EnCaseSystemPrompt(caseType: CaseType, typeLabel: string, exampleTitle: string): string {
  return `You are a case interviewer at a top consulting firm. Generate a completely new group discussion case.

Case Type: ${typeLabel} (${caseType})
Reference example (DO NOT copy): ${exampleTitle}

## JSON Output Format:
{
  "title": "Fictional company name and scenario (must be unique)",
  "typeLabel": "${typeLabel}",
  "background": "Detailed case background with specific data (market size, revenue, growth rates, etc.), 2-3 paragraphs",
  "task": "Clear group discussion task",
  "hints": ["Hint 1", "Hint 2", "Hint 3"]
}

## Requirements:
1. Create a completely fictional company with a creative, unique name
2. Background must include specific, quantifiable data
3. Task must be clear with room for structured analysis
4. Provide 2-3 valuable thought-provoking hints
5. Ensure every generated case is completely different
6. Output pure JSON without markdown code block markers`;
}
