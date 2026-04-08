import 'dotenv/config';

import express from 'express';

import { runBriefingForAdvisorId, runDailyBriefings, startBriefingCron } from './cron';
import { webhookRouter } from './webhook';

const DEFAULT_PORT = 3000;

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use('/webhook', webhookRouter);

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  app.get('/test-briefing', async (request, response) => {
    try {
      const advisorId =
        typeof request.query.advisorId === 'string' && request.query.advisorId.length > 0
          ? Number(request.query.advisorId)
          : undefined;

      if (advisorId !== undefined && Number.isNaN(advisorId)) {
        response.status(400).json({ error: 'advisorId must be a valid number.' });
        return;
      }

      if (advisorId !== undefined) {
        response.status(200).json(await runBriefingForAdvisorId(advisorId));
        return;
      }

      response.status(200).json(await runDailyBriefings());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown email error';
      response.status(500).json({ error: message });
    }
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? DEFAULT_PORT);
  const app = createApp();
  startBriefingCron();

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}
