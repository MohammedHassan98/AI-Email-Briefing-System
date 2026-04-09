import type { RequestHandler } from 'express';

import { normalizeInboundReply } from '../../modules/webhooks/reply-classifier.service';
import type { ResendWebhookRouteLocals } from '../../shared/types/http';

export const validateResendWebhookRequest: RequestHandler<
  Record<string, never>,
  unknown,
  unknown,
  Record<string, never>,
  ResendWebhookRouteLocals
> = (request, response, next) => {
  try {
    response.locals.inboundReply = normalizeInboundReply(request.body);
    next();
  } catch (error) {
    next(error);
  }
};
