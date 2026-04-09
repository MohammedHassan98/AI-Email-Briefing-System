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
import { logger } from '../../shared/utils/logger';

const MAX_STUDENT_NAME_LENGTH = 120;
const MAX_RISK_LEVEL_LENGTH = 24;
const MAX_SUMMARY_LENGTH = 600;
const MAX_ACTION_LENGTH = 240;
const MAX_REPLY_NOTE_LENGTH = 280;
const MAX_RISK_REASON_LENGTH = 500;
const MAX_LAST_ACTIVITY_LENGTH = 100;
const MAX_STUDENT_NOTES_LENGTH = 1_500;

function truncate(value: string, maxLength: number): string {
  return value.length <= maxLength ? value : value.slice(0, maxLength);
}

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
  const promptStudents = students.map((student) => ({
    id: student.id,
    firstName: truncate(student.firstName, MAX_STUDENT_NAME_LENGTH / 2),
    lastName: truncate(student.lastName, MAX_STUDENT_NAME_LENGTH / 2),
    riskLevel: truncate(student.riskLevel, MAX_RISK_LEVEL_LENGTH),
    riskReason: student.riskReason ? truncate(student.riskReason, MAX_RISK_REASON_LENGTH) : null,
    lastActivityAt: student.lastActivityAt
      ? truncate(student.lastActivityAt, MAX_LAST_ACTIVITY_LENGTH)
      : null,
    notes: student.notes ? truncate(student.notes, MAX_STUDENT_NOTES_LENGTH) : null,
  }));

  return [
    'You are creating advisor-ready daily briefings for at-risk students.',
    'Return raw JSON only.',
    'Return an array of objects with this exact shape:',
    '[{"id":123,"studentName":"Jane Doe","riskLevel":"high","summary":"...","recommendedAction":"..."}]',
    'Each summary should be 1-2 sentences, concrete, and suitable for email.',
    'Each recommendedAction should be a short, direct next step for the advisor.',
    'Students:',
    JSON.stringify(promptStudents, null, 2),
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
    studentName: truncate(
      toStringValue(value.studentName ?? value.student_name),
      MAX_STUDENT_NAME_LENGTH,
    ),
    riskLevel: truncate(toStringValue(value.riskLevel ?? value.risk_level), MAX_RISK_LEVEL_LENGTH),
    summary: truncate(toStringValue(value.summary), MAX_SUMMARY_LENGTH),
    recommendedAction: truncate(
      toStringValue(value.recommendedAction ?? value.recommended_action),
      MAX_ACTION_LENGTH,
    ),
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
    note: truncate(toOptionalTrimmedString(value.note) ?? '', MAX_REPLY_NOTE_LENGTH) || undefined,
  };
}

async function createMessage(prompt: string, maxTokens: number) {
  logger.debug(`Sending request to Claude (${anthropicConfig.model}, tokens: ${maxTokens})`, {
    promptSummary: prompt.slice(0, 200) + '...',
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
  
  logger.debug('Received raw briefing response from Claude', { rawText });
  
  const parsed = JSON.parse(extractJsonArray(rawText)) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error('Claude response was not an array.');
  }

  const result = parsed.map((item) => toBriefing(item));
  logger.debug(`Successfully parsed ${result.length} briefings from Claude`);
  return result;
}

export async function interpretAdvisorReply(
  text: string,
  subject = '',
): Promise<InterpretedReply> {
  const response = await createMessage(buildReplyPrompt(text, subject), 300);
  const rawText = extractTextContent(response.content);
  
  logger.debug('Received raw classification response from Claude', { rawText });
  
  const parsed = JSON.parse(extractJsonObject(rawText)) as JsonRecord;
  const result = toInterpretedReply(parsed);
  
  logger.debug(`Classified reply as: ${result.command}${result.studentId ? ` (Student: ${result.studentId})` : ''}`);
  
  return result;
}
