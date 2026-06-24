import { generateRandomCase, generateCaseByType } from './case-templates';
import type { CaseContent, CaseType } from '@/types';

export function generateCase(caseType?: CaseType): CaseContent {
  if (caseType) {
    return generateCaseByType(caseType);
  }
  return generateRandomCase();
}

export { generateRandomCase, generateCaseByType };
export { generateAICase } from './ai-case-generator';
