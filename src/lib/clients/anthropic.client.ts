import Anthropic from '@anthropic-ai/sdk';

import { env, getRequiredEnv } from '../../config/env';

let anthropicClient: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({
      apiKey: getRequiredEnv('CLAUDE_API_KEY'),
      baseURL: process.env.ANTHROPIC_BASE_URL,
    });
  }

  return anthropicClient;
}

export const anthropicConfig = {
  model: env.claudeModel,
} as const;
