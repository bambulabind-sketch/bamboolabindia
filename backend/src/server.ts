import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './database/connection.js';
import { logger } from './infrastructure/logger/logger.js';
async function main() {
  await connectDatabase();
  const server = createApp().listen(env.PORT, '127.0.0.1', () =>
    logger.info({ port: env.PORT }, 'API listening'),
  );
  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const deadline = setTimeout(() => process.exit(1), 10000).unref();
    server.close(() => {
      void disconnectDatabase().then(() => {
        clearTimeout(deadline);
        process.exit(0);
      });
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
  server.on('error', (error) => {
    logger.fatal({ err: error }, 'Server failed');
    process.exit(1);
  });
}
main().catch((error: unknown) => {
  logger.fatal({ err: error }, 'Startup failed');
  process.exit(1);
});
