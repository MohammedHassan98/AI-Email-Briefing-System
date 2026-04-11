import type { Request, RequestHandler } from 'express';
import type qs from 'qs';

import { normalizeInboundReply } from '../../modules/webhooks/reply-classifier.service';
import { getResendClient } from '../../lib/clients/resend.client';
import { HttpError } from '../../shared/errors/http-error';
import type { ResendWebhookRouteLocals } from '../../shared/types/http';
import { isJsonRecord } from '../../shared/utils/coercion';
import { getSingleHeaderValue, logSecurityEvent } from '../../shared/utils/security';
import { logger } from '../../shared/utils/logger';

function getRequiredWebhookHeader(request: Request, headerName: string): string {
  const value = getSingleHeaderValue(request, headerName);

  if (!value) {
    throw new HttpError(400, `Missing required webhook header: ${headerName}`);
  }

  return value;
}

export const validateResendWebhookRequest: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  qs.ParsedQs,
  ResendWebhookRouteLocals
> = (request, response, next) => {
  try {
    const webhookSecret = process.env.RESEND_WEBHOOK_SECRET?.trim();

    if (!webhookSecret) {
      logSecurityEvent('resend_webhook_secret_missing', request);
      next(
        new HttpError(
          503,
          'The webhook endpoint is disabled until RESEND_WEBHOOK_SECRET is configured.',
        ),
      );
      return;
    }

    const rawBody = (request as Request & { rawBody?: string }).rawBody;

    if (!rawBody) {
      throw new HttpError(400, 'Missing raw webhook payload.');
    }

    const skipVerify = request.headers['x-skip-verify'] === 'true';
    const isProd = process.env.NODE_ENV === 'production';

    if (skipVerify && !isProd) {
      logger.warn('Skipping webhook signature verification due to x-skip-verify header.');
    } else {
      const verifiedPayload = getResendClient().webhooks.verify({
        payload: rawBody,
        headers: {
          id: getRequiredWebhookHeader(request, 'svix-id'),
          timestamp: getRequiredWebhookHeader(request, 'svix-timestamp'),
          signature: getRequiredWebhookHeader(request, 'svix-signature'),
        },
        webhookSecret,
      });

      if (!isJsonRecord(verifiedPayload) || verifiedPayload.type !== 'email.received') {
        throw new HttpError(400, 'Unexpected webhook event type.');
      }
    }

    // Note: If skipping verification, we assume the body is already parsed by express.json()
    // or we parse it manually from rawBody if needed. 
    // In our case, normalizeInboundReply handles the parsed payload.
    const verifiedPayload = skipVerify && !isProd
      ? JSON.parse(rawBody)
      : getResendClient().webhooks.verify({
        payload: rawBody,
        headers: {
          id: getRequiredWebhookHeader(request, 'svix-id'),
          timestamp: getRequiredWebhookHeader(request, 'svix-timestamp'),
          signature: getRequiredWebhookHeader(request, 'svix-signature'),
        },
        webhookSecret,
      });

    if (!isJsonRecord(verifiedPayload) || verifiedPayload.type !== 'email.received') {
      throw new HttpError(400, 'Unexpected webhook event type.');
    }

    response.locals.inboundReply = normalizeInboundReply(verifiedPayload);
    next();
  } catch (error) {
    if (!(error instanceof HttpError)) {
      logSecurityEvent('resend_webhook_verification_failed', request, {
        message: error instanceof Error ? error.message : 'Unknown verification error',
      });
      next(new HttpError(401, 'Invalid webhook signature.'));
      return;
    }

    next(error);
  }
};
