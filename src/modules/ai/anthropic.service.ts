import type { ContentBlock } from '@anthropic-ai/sdk/resources/messages/messages';

import { anthropicConfig, getAnthropicClient } from '../../lib/clients/anthropic.client';
import { Briefing, InterpretedReply, Student } from '../../shared/types/domain';
import { JsonRecord } from '../../shared/utils/coercion';
import { extractJsonArray, extractJsonObject } from '../../shared/utils/json';
import { logger } from '../../shared/utils/logger';
import {
  buildBriefingPrompt,
  buildFullBriefingPrompt,
  buildReplyPrompt,
  toBriefing,
  toInterpretedReply,
} from './ai-utils';

function extractTextContent(content: ContentBlock[]): string {
  return content
    .filter(
      (block): block is Extract<ContentBlock, { type: 'text' }> =>
        block.type === 'text' && typeof block.text === 'string',
    )
    .map((block) => block.text)
    .join('\n')
    .trim();
}

async function createMessage(prompt: string, maxTokens: number) {
  logger.debug(`Sending request to Anthropic (${anthropicConfig.model}, tokens: ${maxTokens})`, {
    promptSummary: prompt,
  });

  return getAnthropicClient().messages.create({
    model: anthropicConfig.model,
    max_tokens: maxTokens,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });
}

export async function generateBriefings(students: Student[]): Promise<Briefing[]> {
  if (students.length === 0) {
    return [];
  }

  const response = await createMessage(buildBriefingPrompt(students), 1200);
  const rawText = extractTextContent(response.content);

  logger.debug('Received raw briefing response from Anthropic', { rawText });

  const parsed = JSON.parse(extractJsonArray(rawText)) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error('Anthropic response was not an array.');
  }

  const result = parsed.map((item) => toBriefing(item));
  logger.debug(`Successfully parsed ${result.length} briefings from Anthropic`);
  return result;
}

export async function interpretAdvisorReply(
  text: string,
  subject = '',
): Promise<InterpretedReply> {
  const response = await createMessage(buildReplyPrompt(text, subject), 300);
  const rawText = extractTextContent(response.content);

  logger.debug('Received raw classification response from Anthropic', { rawText });

  const parsed = JSON.parse(extractJsonObject(rawText)) as JsonRecord;
  const result = toInterpretedReply(parsed);

  logger.debug(`Classified reply as: ${result.command}${result.studentId ? ` (Student: ${result.studentId})` : ''}`);

  return result;
}

export async function generateFullBriefing(student: Student): Promise<string> {
  const response = await createMessage(buildFullBriefingPrompt(student), 1500);
  return extractTextContent(response.content);
}
