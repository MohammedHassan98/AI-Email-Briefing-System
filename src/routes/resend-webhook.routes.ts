import { Router } from 'express';

import { handleResendWebhook } from '../controllers/resend-webhook.controller';
import { validateResendWebhookRequest } from './validators/resend-webhook.validator';

export const resendWebhookRouter = Router();

resendWebhookRouter.post('/resend', validateResendWebhookRequest, handleResendWebhook);
