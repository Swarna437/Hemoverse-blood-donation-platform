import app from '@/app';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { connectDatabase, disconnectDatabase } from '@/config/database';

async function start(): Promise<void> {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    logger.info(`LifeDrop API running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`API base:   http://localhost:${env.PORT}${env.API_PREFIX}`);
    logger.info(`Swagger UI: http://localhost:${env.PORT}/docs`);
  });

  const shutdown = (signal: string) => {
    logger.info(`${signal} received. Shutting down gracefully…`);
    server.close(async () => {
      await disconnectDatabase();
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (err: Error) => {
    logger.error(`Unhandled rejection: ${err.message}`, { stack: err.stack });
    server.close(() => process.exit(1));
  });

  process.on('uncaughtException', (err: Error) => {
    logger.error(`Uncaught exception: ${err.message}`, { stack: err.stack });
    process.exit(1);
  });
}

start();
