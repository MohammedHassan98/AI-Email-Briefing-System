import type { RequestHandler } from 'express';
import type qs from 'qs';

import { normalizeInboundReply } from '../../modules/webhooks/reply-classifier.service';
import type { ResendWebhookRouteLocals } from '../../shared/types/http';

export const validateResendWebhookRequest: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  qs.ParsedQs,
  ResendWebhookRouteLocals
> = (request, response, next) => {
  try {
    response.locals.inboundReply = normalizeInboundReply(request.body);
    next();
  } catch (error) {
    next(error);
  }
};
