import { env, getRequiredEnv } from '../../config/env';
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

async function createChatCompletion(prompt: string, maxTokens: number) {
  const apiKey = getRequiredEnv('OPENROUTER_API_KEY');
  const model = env.openrouterModel;

  logger.debug(`Sending request to OpenRouter (${model}, tokens: ${maxTokens})`, {
    promptSummary: prompt,
  });

  const body: any = {
    model: model,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    max_tokens: maxTokens,
  };

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://github.com/MohammedHassan98/ai-email-briefing-system',
      'X-Title': 'AI Email Briefing System',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  return response.json();
}

function extractTextFromCompletion(completion: any): string {
  if (completion.error) {
    const errorDetails = JSON.stringify(completion.error, null, 2);
    logger.error('OpenRouter returned an error in the response body', { error: errorDetails });
    throw new Error(`OpenRouter API error in body: ${errorDetails}`);
  }

  const content = completion.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    logger.error('OpenRouter response missing content', { completion: JSON.stringify(completion, null, 2) });
    throw new Error('OpenRouter response did not contain expected text content.');
  }
  return content.trim();
}

export async function generateBriefings(students: Student[]): Promise<Briefing[]> {
  if (students.length === 0) {
    return [];
  }

  const completion = await createChatCompletion(buildBriefingPrompt(students), 1200);
  const rawText = extractTextFromCompletion(completion);

  logger.debug('Received raw briefing response from OpenRouter', { rawText });

  const parsed = JSON.parse(extractJsonArray(rawText)) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error('OpenRouter response was not an array.');
  }

  const result = parsed.map((item) => toBriefing(item));
  logger.debug(`Successfully parsed ${result.length} briefings from OpenRouter`);
  return result;
}

export async function interpretAdvisorReply(
  text: string,
  subject = '',
): Promise<InterpretedReply> {
  const completion = await createChatCompletion(buildReplyPrompt(text, subject), 300);
  const rawText = extractTextFromCompletion(completion);

  logger.debug('Received raw classification response from OpenRouter', { rawText });

  const parsed = JSON.parse(extractJsonObject(rawText)) as JsonRecord;
  const result = toInterpretedReply(parsed);

  logger.debug(`Classified reply as: ${result.command}${result.studentId ? ` (Student: ${result.studentId})` : ''}`);

  return result;
}

export async function generateFullBriefing(student: Student): Promise<string> {
  const completion = await createChatCompletion(buildFullBriefingPrompt(student), 1500);
  return extractTextFromCompletion(completion);
}
