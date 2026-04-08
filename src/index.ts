import { createApp } from './app';
import { env } from './config/env';
import { startBriefingScheduler } from './modules/briefings/briefing.scheduler';

const app = createApp();

startBriefingScheduler();

app.listen(env.port, () => {
  console.log(`Server listening on http://localhost:${env.port}`);
});
