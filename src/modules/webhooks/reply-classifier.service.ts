import { HttpError } from '../../shared/errors/http-error';
import {
  InterpretedReply,
  isDirectAdvisorCommand,
} from '../../shared/types/domain';
import type { InboundReply } from '../../shared/types/http';
import {
  JsonRecord,
  isJsonRecord,
  toOptionalTrimmedString,
} from '../../shared/utils/coercion';
import { escapeHtml } from '../../shared/utils/html';
import { interpretAdvisorReply } from '../ai/ai.service';
import { logger } from '../../shared/utils/logger';

function parseEmailAddress(value: string): string {
  const match = value.match(/<?([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})>?/i);

  if (!match) {
    throw new HttpError(400, `Could not parse an email address from "${value}"`);
  }

  return match[1].toLowerCase();
}

function getFirstNonEmptyString(source: JsonRecord, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = toOptionalTrimmedString(source[key]);

    if (value) {
      return value;
    }
  }

  return undefined;
}

function stripQuotes(text: string): string {
  const lines = text.split(/\r?\n/);
  const cleanLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.startsWith('>') ||
      /^(On\s.*wrote:)$/i.test(trimmed) ||
      /^---+\s*Original Message\s*---+$/i.test(trimmed) ||
      /^From:/i.test(trimmed)
    ) {
      break;
    }
    cleanLines.push(line);
  }

  return cleanLines.join('\n').trim();
}

function extractStudentId(text: string): number | undefined {
  const commandIdMatch = text.match(/^\s*[A-Z0-9]+\s+(\d{1,10})\b/i);
  if (commandIdMatch) {
    return Number(commandIdMatch[1]);
  }

  const matches = text.match(/\b(\d{1,10})\b/);

  return matches ? Number(matches[1]) : undefined;
}

function parseDirectReplyCommand(text: string, subject: string): InterpretedReply | null {
  const cleanText = stripQuotes(text);
  const token = cleanText.split(/\s+/)[0]?.toUpperCase();

  if (!token || !isDirectAdvisorCommand(token)) {
    return null;
  }

  return {
    command: token,
    studentId: extractStudentId(cleanText) ?? extractStudentId(subject),
    note: 'Parsed directly from advisor reply.',
  };
}

export function normalizeInboundReply(body: unknown): InboundReply {
  const root = isJsonRecord(body) ? body : {};
  const payload = isJsonRecord(root.data) ? root.data : root;

  const from =
    getFirstNonEmptyString(payload, ['from', 'from_email', 'sender']) ??
    getFirstNonEmptyString(root, ['from']);
  const subject =
    getFirstNonEmptyString(payload, ['subject']) ?? getFirstNonEmptyString(root, ['subject']) ?? '';
  const text =
    getFirstNonEmptyString(payload, ['text', 'text_body', 'plain_text']) ??
    getFirstNonEmptyString(root, ['text', 'text_body']);

  if (!from || !text) {
    throw new HttpError(400, 'Webhook payload is missing the sender or text body.');
  }

  return {
    fromEmail: parseEmailAddress(from),
    subject,
    text,
  };
}

export async function classifyReply(reply: InboundReply): Promise<InterpretedReply> {
  logger.debug(`Classifying inbound reply from ${reply.fromEmail}`, { subject: reply.subject });

  const directCommand = parseDirectReplyCommand(reply.text, reply.subject);
  if (directCommand) {
    logger.debug(`Direct command parsed: ${directCommand.command}`);
    return directCommand;
  }

  logger.debug('No direct command found. Falling back to AI classification.');
  return interpretAdvisorReply(reply.text, reply.subject);
}

export function buildConfirmationEmail(reply: InterpretedReply): {
  subject: string;
  html: string;
  text: string;
} {
  const escapedCommand = escapeHtml(reply.command);
  const studentLine = reply.studentId ? `<p><strong>Student ID:</strong> ${reply.studentId}</p>` : '';
  const noteLine = reply.note
    ? `<p><strong>Notes:</strong> ${escapeHtml(reply.note)}</p>`
    : '';
  const textStudentLine = reply.studentId ? `\nStudent ID: ${reply.studentId}` : '';
  const textNoteLine = reply.note ? `\nNotes: ${reply.note}` : '';

  return {
    subject: `Confirmation: ${reply.command} logged`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a;">
        <h1 style="font-size:22px;">Action received</h1>
        <p>Your reply has been logged successfully.</p>
        <p><strong>Command:</strong> ${escapedCommand}</p>
        ${studentLine}
        ${noteLine}
      </div>
    `,
    text: `Logged ${reply.command}.${textStudentLine}${textNoteLine}`.trim(),
  };
}
