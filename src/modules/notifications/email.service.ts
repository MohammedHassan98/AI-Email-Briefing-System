import { getRequiredEnv } from '../../config/env';
import { getResendClient } from '../../lib/clients/resend.client';
import { logger } from '../../shared/utils/logger';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<string> {
  logger.debug(`Relaying email to Resend: ${payload.to} (${payload.subject})`);

  const response = await getResendClient().emails.send({
    from: getRequiredEnv('RESEND_FROM'),
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
    text: payload.text,
  });

  if (response.error) {
    throw new Error(`Failed to send email: ${response.error.message}`);
  }

  if (!response.data?.id) {
    throw new Error('Resend did not return an email ID.');
  }

  return response.data.id;
}
