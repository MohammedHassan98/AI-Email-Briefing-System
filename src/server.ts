import 'dotenv/config';

import express from 'express';

const DEFAULT_PORT = 3000;

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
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
