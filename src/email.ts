import { Resend } from 'resend';

import { renderBriefingTemplate } from './template';
import type { Briefing } from './types';

let cachedClient: Resend | null = null;

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getResendClient(): Resend {
  if (!cachedClient) {
    cachedClient = new Resend(getRequiredEnv('RESEND_API_KEY'));
  }

  return cachedClient;
}

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text?: string,
): Promise<string> {
  const response = await getResendClient().emails.send({
    from: getRequiredEnv('RESEND_FROM'),
    to,
    subject,
    html,
    text,
  });

  if (response.error) {
    throw new Error(`Failed to send email: ${response.error.message}`);
  }

  if (!response.data?.id) {
    throw new Error('Resend did not return an email ID.');
  }

  return response.data.id;
}

export async function sendBriefingEmail(
  to: string,
  briefings: Briefing[],
  subject = 'Daily at-risk student briefing',
): Promise<string> {
  const html = renderBriefingTemplate(briefings);
  const text = briefings
    .map(
      (briefing) =>
        `${briefing.studentName} (${briefing.riskLevel}): ${briefing.summary} Next step: ${briefing.recommendedAction}`,
    )
    .join('\n\n');

  return sendEmail(to, subject, html, text);
}
