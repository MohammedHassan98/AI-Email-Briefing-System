import Anthropic from '@anthropic-ai/sdk';

import type { Briefing, InterpretedReply, Student } from './types';

const DEFAULT_MODEL = 'claude-opus-4-6';

let cachedClient: Anthropic | null = null;

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getClaudeClient(): Anthropic {
  if (!cachedClient) {
    cachedClient = new Anthropic({
      apiKey: getRequiredEnv('CLAUDE_API_KEY'),
    });
  }

  return cachedClient;
}

type JsonRecord = Record<string, unknown>;

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '');
}

function asNumber(value: unknown): number {
  return typeof value === 'number' ? value : Number(value ?? 0);
}

function extractText(content: Array<{ type: string; text?: string }>): string {
  return content
    .filter(
      (block): block is { type: 'text'; text: string } =>
        block.type === 'text' && typeof block.text === 'string',
    )
    .map((block) => block.text)
    .join('\n')
    .trim();
}

function extractJsonPayload(rawText: string): string {
  const start = rawText.indexOf('[');
  const end = rawText.lastIndexOf(']');

  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Claude response did not contain a JSON array: ${rawText}`);
  }

  return rawText.slice(start, end + 1);
}

function extractJsonObject(rawText: string): string {
  const start = rawText.indexOf('{');
  const end = rawText.lastIndexOf('}');

  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Claude response did not contain a JSON object: ${rawText}`);
  }

  return rawText.slice(start, end + 1);
}

function normalizeBriefings(payload: unknown): Briefing[] {
  if (!Array.isArray(payload)) {
    throw new Error('Claude response was not an array.');
  }

  return payload.map((item) => {
    if (!isJsonRecord(item)) {
      throw new Error('Claude response included an invalid briefing object.');
    }

    return {
      id: asNumber(item.id),
      studentName: asString(item.studentName ?? item.student_name),
      riskLevel: asString(item.riskLevel ?? item.risk_level),
      summary: asString(item.summary),
      recommendedAction: asString(item.recommendedAction ?? item.recommended_action),
    };
  });
}

function buildPrompt(students: Student[]): string {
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

export async function generateBriefing(students: Student[]): Promise<Briefing[]> {
  if (students.length === 0) {
    return [];
  }

  const response = await getClaudeClient().messages.create({
    model: process.env.CLAUDE_MODEL ?? DEFAULT_MODEL,
    max_tokens: 1200,
    messages: [
      {
        role: 'user',
        content: buildPrompt(students),
      },
    ],
  });

  const rawText = extractText(response.content);
  const parsed = JSON.parse(extractJsonPayload(rawText)) as unknown;

  return normalizeBriefings(parsed);
}

export async function interpretReply(text: string, subject = ''): Promise<InterpretedReply> {
  const response = await getClaudeClient().messages.create({
    model: process.env.CLAUDE_MODEL ?? DEFAULT_MODEL,
    max_tokens: 300,
    messages: [
      {
        role: 'user',
        content: [
          'You classify short advisor email replies.',
          'Return raw JSON only.',
          'Use this exact shape:',
          '{"command":"CALL|REF|DONE|1|2|3|OTHER","studentId":123,"note":"short explanation"}',
          'If no student ID is present, use null for studentId.',
          `Subject: ${subject}`,
          `Reply text: ${text}`,
        ].join('\n'),
      },
    ],
  });

  const rawText = extractText(response.content);
  const parsed = JSON.parse(extractJsonObject(rawText)) as unknown;

  if (!isJsonRecord(parsed)) {
    throw new Error('Claude reply classification response was not an object.');
  }

  const command = asString(parsed.command).toUpperCase();

  if (!['CALL', 'REF', 'DONE', '1', '2', '3', 'OTHER'].includes(command)) {
    throw new Error(`Claude returned an unsupported command: ${command}`);
  }

  const studentId =
    parsed.studentId === null || parsed.studentId === undefined
      ? undefined
      : asNumber(parsed.studentId);

  return {
    command: command as InterpretedReply['command'],
    studentId,
    note: asString(parsed.note),
  };
}
