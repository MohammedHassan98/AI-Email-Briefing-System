import type { ContentBlock } from '@anthropic-ai/sdk/resources/messages/messages';

import { anthropicConfig, getAnthropicClient } from '../../lib/clients/anthropic.client';
import {
  Briefing,
  InterpretedReply,
  Student,
  isAdvisorCommand,
} from '../../shared/types/domain';
import {
  JsonRecord,
  isJsonRecord,
  toNumberValue,
  toOptionalTrimmedString,
  toStringValue,
} from '../../shared/utils/coercion';
import { extractJsonArray, extractJsonObject } from '../../shared/utils/json';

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

function buildBriefingPrompt(students: Student[]): string {
  return [
    'You are creating advisor-ready daily briefings for at-risk students.',
    'Return raw JSON only.',
    'Return an array of objects with this exact shape:',
    '[{"id":123,"studentName":"Jane Doe","riskLevel":"high","summary":"...","recommendedAction":"..."}]',
    'Each summary should be 1-2 sentences, concrete, and suitable for email.',
    'Each recommendedAction should be a short, direct next step for the advisor.',
    'Students:',
    JSON.stringify(students, null, 2),
  ].join('\n');
}

function buildReplyPrompt(text: string, subject: string): string {
  return [
    'You classify short advisor email replies.',
    'Return raw JSON only.',
    'Use this exact shape:',
    '{"command":"CALL|REF|DONE|1|2|3|OTHER","studentId":123,"note":"short explanation"}',
    'If no student ID is present, use null for studentId.',
    `Subject: ${subject}`,
    `Reply text: ${text}`,
  ].join('\n');
}

function toBriefing(value: unknown): Briefing {
  if (!isJsonRecord(value)) {
    throw new Error('Claude response included an invalid briefing object.');
  }

  return {
    id: toNumberValue(value.id),
    studentName: toStringValue(value.studentName ?? value.student_name),
    riskLevel: toStringValue(value.riskLevel ?? value.risk_level),
    summary: toStringValue(value.summary),
    recommendedAction: toStringValue(value.recommendedAction ?? value.recommended_action),
  };
}

function toInterpretedReply(value: unknown): InterpretedReply {
  if (!isJsonRecord(value)) {
    throw new Error('Claude reply classification response was not an object.');
  }

  const command = toStringValue(value.command).toUpperCase();

  if (!isAdvisorCommand(command)) {
    throw new Error(`Claude returned an unsupported command: ${command}`);
  }

  return {
    command,
    studentId:
      value.studentId === null || value.studentId === undefined
        ? undefined
        : toNumberValue(value.studentId),
    note: toOptionalTrimmedString(value.note),
  };
}

async function createMessage(prompt: string, maxTokens: number) {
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
  const parsed = JSON.parse(extractJsonArray(rawText)) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error('Claude response was not an array.');
  }

  return parsed.map((item) => toBriefing(item));
}

export async function interpretAdvisorReply(
  text: string,
  subject = '',
): Promise<InterpretedReply> {
  const response = await createMessage(buildReplyPrompt(text, subject), 300);
  const rawText = extractTextContent(response.content);
  const parsed = JSON.parse(extractJsonObject(rawText)) as JsonRecord;

  return toInterpretedReply(parsed);
}
