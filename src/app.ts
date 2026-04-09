import express from 'express';
import type { ErrorRequestHandler, Request } from 'express';

import { briefingRouter } from './routes/briefing.routes';
import { healthRouter } from './routes/health.routes';
import { resendWebhookRouter } from './routes/resend-webhook.routes';
import { applySecurityHeaders } from './routes/middleware/security.middleware';
import { isHttpError, getErrorMessage } from './shared/utils/error';
import { logger } from './shared/utils/logger';

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const isPayloadTooLarge =
    typeof error === 'object' && error !== null && 'type' in error
      ? (error as { type?: string }).type === 'entity.too.large'
      : false;
  const isMalformedJson =
    error instanceof SyntaxError &&
    typeof error === 'object' &&
    error !== null &&
    'body' in error;
  const statusCode = isHttpError(error) ? error.statusCode : isPayloadTooLarge ? 413 : 500;
  const internalMessage = getErrorMessage(error, 'Unexpected server error');
  const message = isHttpError(error)
    ? error.message
    : isPayloadTooLarge
      ? 'Request payload is too large.'
      : isMalformedJson
        ? 'Malformed JSON payload.'
        : 'Unexpected server error';

  logger.error(`[Global Error Handler] ${statusCode} - ${internalMessage}`, error);

  const body: Record<string, unknown> = {
    status: statusCode,
    message,
  };

  if (process.env['NODE_ENV'] !== 'production' && error instanceof Error) {
    body['stack'] = error.stack;
  }

  response.status(statusCode).json(body);
};

export function createApp() {
  const app = express();

  const storeRawBody = (request: Request, _response: unknown, buffer: Buffer) => {
    if (buffer.length > 0) {
      (request as Request & { rawBody?: string }).rawBody = buffer.toString('utf8');
    }
  };

  app.disable('x-powered-by');
  app.use(applySecurityHeaders);
  app.use(
    express.json({
      limit: '100kb',
      verify: storeRawBody,
    }),
  );
  app.use(
    express.urlencoded({
      extended: true,
      limit: '20kb',
      verify: storeRawBody,
    }),
  );

  app.use((request, _response, next) => {
    logger.debug(`${request.method} ${request.originalUrl}`);
    next();
  });

  app.use(healthRouter);
  app.use(briefingRouter);
  app.use('/webhook', resendWebhookRouter);
  app.use(errorHandler);

  return app;
}
