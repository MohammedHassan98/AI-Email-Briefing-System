import type { RequestHandler } from 'express';

import { HttpError } from '../../shared/errors/http-error';
import {
  getClientIp,
  getSingleHeaderValue,
  logSecurityEvent,
  timingSafeStringEqual,
} from '../../shared/utils/security';
import { logger } from '../../shared/utils/logger';

interface RateLimitOptions {
  key: string;
  windowMs: number;
  max: number;
  message: string;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

function extractAdminToken(request: Parameters<RequestHandler>[0]): string | undefined {
  const authorization = getSingleHeaderValue(request, 'authorization');

  if (authorization?.startsWith('Bearer ')) {
    return authorization.slice('Bearer '.length).trim();
  }

  return (
    getSingleHeaderValue(request, 'x-admin-token') ??
    getSingleHeaderValue(request, 'x-api-key') ??
    undefined
  );
}

export const applySecurityHeaders: RequestHandler = (request, response, next) => {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.setHeader('Pragma', 'no-cache');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  response.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  );

  const isSecureTransport =
    request.secure || getSingleHeaderValue(request, 'x-forwarded-proto') === 'https';

  if (isSecureTransport) {
    response.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  logger.debug(`Security headers applied for ${request.method} ${request.originalUrl}`);
  next();
};

export const requireBriefingAdminToken: RequestHandler = (request, _response, next) => {
  const configuredToken = process.env.BRIEFING_ADMIN_TOKEN?.trim();

  if (!configuredToken) {
    logSecurityEvent('briefing_admin_token_missing', request);
    next(
      new HttpError(
        503,
        'The briefing trigger endpoint is disabled until BRIEFING_ADMIN_TOKEN is configured.',
      ),
    );
    return;
  }

  const providedToken = extractAdminToken(request);

  if (!providedToken) {
    logSecurityEvent('briefing_admin_token_missing_from_request', request);
    next(new HttpError(401, 'Missing admin token.'));
    return;
  }

  if (!timingSafeStringEqual(providedToken, configuredToken)) {
    logger.warn(`Invalid admin token attempt from ${getClientIp(request)}`);
    logSecurityEvent('briefing_admin_token_invalid', request);
    next(new HttpError(403, 'Invalid admin token.'));
    return;
  }

  logger.debug('Admin token verified successfully');
  next();
};

export function createRateLimitMiddleware(options: RateLimitOptions): RequestHandler {
  return (request, response, next) => {
    const now = Date.now();
    const key = `${options.key}:${getClientIp(request)}`;
    const existing = rateLimitStore.get(key);

    if (!existing || existing.resetAt <= now) {
      rateLimitStore.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    existing.count += 1;
    rateLimitStore.set(key, existing);

    response.setHeader('Retry-After', Math.max(1, Math.ceil((existing.resetAt - now) / 1000)));

    if (existing.count > options.max) {
      logger.warn(`Rate limit exceeded for ${key} on bucket ${options.key}`);
      logSecurityEvent('rate_limit_exceeded', request, {
        bucket: options.key,
        windowMs: options.windowMs,
        max: options.max,
      });
      next(new HttpError(429, options.message));
      return;
    }

    next();
  };
}
