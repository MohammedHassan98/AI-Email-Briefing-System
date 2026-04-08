import 'dotenv/config';

import express from 'express';

import { sendBriefingEmail } from './email';
import type { Briefing } from './types';
import { webhookRouter } from './webhook';

const DEFAULT_PORT = 3000;
const SAMPLE_BRIEFINGS: Briefing[] = [
  {
    id: 101,
    studentName: 'Jordan Lee',
    riskLevel: 'high',
    summary:
      'Attendance dropped sharply over the last two weeks, and the student has not replied to recent outreach.',
    recommendedAction: 'Call the student today and confirm whether transportation or scheduling is the blocker.',
  },
  {
    id: 208,
    studentName: 'Taylor Morgan',
    riskLevel: 'medium',
    summary:
      'Two major assignments are overdue, but the student remains active in course discussions and may respond well to early intervention.',
    recommendedAction: 'Send a check-in email and offer a short meeting to build a catch-up plan.',
  },
];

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
      const to =
        typeof request.query.to === 'string' && request.query.to.length > 0
          ? request.query.to
          : process.env.TEST_EMAIL_TO;

      if (!to) {
        response.status(400).json({
          error: 'Provide a recipient with ?to=email@example.com or set TEST_EMAIL_TO in the environment.',
        });
        return;
      }

      const messageId = await sendBriefingEmail(to, SAMPLE_BRIEFINGS, 'Test advisor briefing');

      response.status(200).json({
        status: 'sent',
        messageId,
        recipient: to,
        briefingCount: SAMPLE_BRIEFINGS.length,
      });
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

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}
