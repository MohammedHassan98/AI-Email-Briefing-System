import { Resend } from 'resend';

import { getRequiredEnv } from '../../config/env';

let resendClient: Resend | null = null;

export function getResendClient(): Resend {
  if (!resendClient) {
    resendClient = new Resend(getRequiredEnv('RESEND_API_KEY'));
  }

  return resendClient;
}
