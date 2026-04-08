import express from 'express';
import type { ErrorRequestHandler } from 'express';

import { briefingRouter } from './modules/briefings/briefing.routes';
import { healthRouter } from './modules/health/health.routes';
import { resendWebhookRouter } from './modules/webhooks/resend-webhook.routes';
import { isHttpError, getErrorMessage } from './shared/utils/error';

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const statusCode = isHttpError(error) ? error.statusCode : 500;

  response.status(statusCode).json({
    error: getErrorMessage(error, 'Unexpected server error'),
  });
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
