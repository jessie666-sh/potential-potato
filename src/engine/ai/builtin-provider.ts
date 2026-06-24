import type { AIProvider, ChatContext, PersonalityProfile, SessionStage } from '@/types';
import { generateResponse } from './response-generator';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRandomDelay(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export class BuiltInProvider implements AIProvider {
  async generateResponse(
    context: ChatContext,
    personality: PersonalityProfile,
    stage: SessionStage
  ): Promise<string> {
    const delayMs = getRandomDelay(
      personality.responseDelay[0],
      personality.responseDelay[1]
    );
    await delay(delayMs);
    return generateResponse(context, personality, stage);
  }

  async generatePresentationResponse(
    context: ChatContext,
    personality: PersonalityProfile
  ): Promise<string> {
    const delayMs = getRandomDelay(
      personality.responseDelay[0],
      personality.responseDelay[1]
    );
    await delay(delayMs);
    return generateResponse(context, personality, 'summary');
  }

  async generateSummaryResponse(
    context: ChatContext,
    personality: PersonalityProfile
  ): Promise<string> {
    const delayMs = getRandomDelay(800, 1500);
    await delay(delayMs);
    return generateResponse(context, personality, 'summary');
  }
}

export function createProvider(): AIProvider {
  return new BuiltInProvider();
}
