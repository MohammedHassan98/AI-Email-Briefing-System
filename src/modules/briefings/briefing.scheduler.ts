import cron, { ScheduledTask } from 'node-cron';

import { env } from '../../config/env';
import { getErrorMessage } from '../../shared/utils/error';
import { runDailyBriefings } from './briefing.service';

let scheduledTask: ScheduledTask | null = null;

export function startBriefingScheduler(): ScheduledTask {
  if (!scheduledTask) {
    scheduledTask = cron.schedule(
      env.schedule.dailyBriefing,
      () => {
        void runDailyBriefings().catch((error: unknown) => {
          console.error(`Daily briefing job failed: ${getErrorMessage(error)}`);
        });
      },
      {
        timezone: env.schedule.timezone,
      },
    );
  }

  return scheduledTask;
}
