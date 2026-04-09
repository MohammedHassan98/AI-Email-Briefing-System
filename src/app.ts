import express from 'express';
import type { ErrorRequestHandler } from 'express';

import { briefingRouter } from './routes/briefing.routes';
import { healthRouter } from './routes/health.routes';
import { resendWebhookRouter } from './routes/resend-webhook.routes';
import { isHttpError, getErrorMessage } from './shared/utils/error';

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const statusCode = isHttpError(error) ? error.statusCode : 500;
  const message = getErrorMessage(error, 'Unexpected server error');

  console.error(`[Error] ${statusCode} - ${message}`, error instanceof Error ? error.stack : error);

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

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(healthRouter);
  app.use(briefingRouter);
  app.use('/webhook', resendWebhookRouter);
  app.use(errorHandler);

  return app;
}
