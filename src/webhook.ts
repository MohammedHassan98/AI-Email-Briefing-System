import { Router } from 'express';

import { interpretReply } from './claude';
import { sendEmail } from './email';
import { getAdvisorByEmail, logAdvisorAction } from './supabase';
import type { AdvisorCommand, InterpretedReply } from './types';

type JsonRecord = Record<string, unknown>;

const DIRECT_COMMANDS: AdvisorCommand[] = ['CALL', 'REF', 'DONE', '1', '2', '3'];

interface InboundReply {
  fromEmail: string;
  subject: string;
  text: string;
}

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null;
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function parseEmailAddress(value: string): string {
  const match = value.match(/<?([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})>?/i);

  if (!match) {
    throw new Error(`Could not parse an email address from "${value}"`);
  }

  return match[1].toLowerCase();
}

function normalizeInboundReply(body: unknown): InboundReply {
  const root = isJsonRecord(body) ? body : {};
  const payload = isJsonRecord(root.data) ? root.data : root;

  const from =
    asOptionalString(payload.from) ??
    asOptionalString(payload.from_email) ??
    asOptionalString(payload.sender) ??
    asOptionalString(root.from);
  const subject = asOptionalString(payload.subject) ?? asOptionalString(root.subject) ?? '';
  const text =
    asOptionalString(payload.text) ??
    asOptionalString(payload.text_body) ??
    asOptionalString(payload.plain_text) ??
    asOptionalString(root.text) ??
    asOptionalString(root.text_body);

  if (!from || !text) {
    throw new Error('Webhook payload is missing the sender or text body.');
  }

  return {
    fromEmail: parseEmailAddress(from),
    subject,
    text,
  };
}

function extractStudentId(...sources: string[]): number | undefined {
  for (const source of sources) {
    const match = source.match(/\b(\d{1,10})\b/);

    if (match) {
      return Number(match[1]);
    }
  }

  return undefined;
}

function parseDirectCommand(text: string, subject: string): InterpretedReply | null {
  const trimmed = text.trim();
  const token = trimmed.split(/\s+/)[0]?.toUpperCase();

  if (!token || !DIRECT_COMMANDS.includes(token as AdvisorCommand)) {
    return null;
  }

  return {
    command: token as AdvisorCommand,
    studentId: extractStudentId(trimmed, subject),
    note: 'Parsed directly from advisor reply.',
  };
}

function buildConfirmationHtml(command: AdvisorCommand, studentId?: number, note?: string): string {
  const studentLine = studentId ? `<p><strong>Student ID:</strong> ${studentId}</p>` : '';
  const noteLine = note ? `<p><strong>Notes:</strong> ${note}</p>` : '';

  return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a;">
      <h1 style="font-size:22px;">Action received</h1>
      <p>Your reply has been logged successfully.</p>
      <p><strong>Command:</strong> ${command}</p>
      ${studentLine}
      ${noteLine}
    </div>
  `;
}

export const webhookRouter = Router();

webhookRouter.post('/resend', async (request, response) => {
  try {
    const inboundReply = normalizeInboundReply(request.body);
    const advisor = await getAdvisorByEmail(inboundReply.fromEmail);

    if (!advisor) {
      response.status(404).json({ error: `No advisor record found for ${inboundReply.fromEmail}` });
      return;
    }

    const parsedReply =
      parseDirectCommand(inboundReply.text, inboundReply.subject) ??
      (await interpretReply(inboundReply.text, inboundReply.subject));

    await logAdvisorAction(advisor.id, parsedReply.command, parsedReply.studentId);

    await sendEmail(
      advisor.email,
      `Confirmation: ${parsedReply.command} logged`,
      buildConfirmationHtml(parsedReply.command, parsedReply.studentId, parsedReply.note),
      `Logged ${parsedReply.command}${parsedReply.studentId ? ` for student ${parsedReply.studentId}` : ''}.`,
    );

    response.status(200).json({
      status: 'processed',
      advisorId: advisor.id,
      command: parsedReply.command,
      studentId: parsedReply.studentId ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown webhook error';
    response.status(500).json({ error: message });
  }
});
