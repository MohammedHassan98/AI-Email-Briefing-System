import { Router } from 'express';

import { handleResendWebhook } from '../controllers/resend-webhook.controller';
import { createRateLimitMiddleware } from './middleware/security.middleware';
import { validateResendWebhookRequest } from './validators/resend-webhook.validator';

export const resendWebhookRouter = Router();

const resendWebhookRateLimit = createRateLimitMiddleware({
  key: 'resend-webhook',
  windowMs: 60_000,
  max: 60,
  message: 'Too many webhook requests. Please try again later.',
});

resendWebhookRouter.post(
  '/resend',
  resendWebhookRateLimit,
  validateResendWebhookRequest,
  handleResendWebhook,
);
