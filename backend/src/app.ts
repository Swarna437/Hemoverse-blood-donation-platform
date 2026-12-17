import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from '@/config/env';
import { morganStream } from '@/config/logger';
import { apiLimiter } from '@/middleware/rateLimiter';
import { errorHandler } from '@/middleware/error.middleware';
import { notFound } from '@/middleware/notFound.middleware';
import { swaggerSpec } from '@/swagger/swagger';
import routes from '@/routes';

const app: Application = express();

// --- Security & core middleware ---
app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigins,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (!env.isTest) {
  app.use(morgan(env.isProduction ? 'combined' : 'dev', { stream: morganStream }));
}

// --- Rate limiting (applied to the whole API) ---
app.use(env.API_PREFIX, apiLimiter);

// --- Health check ---
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'lifedrop-backend', timestamp: new Date().toISOString() });
});

// --- API docs ---
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'LifeDrop API Docs' }));
app.get('/docs.json', (_req: Request, res: Response) => res.json(swaggerSpec));

// --- Versioned API routes ---
app.use(env.API_PREFIX, routes);

// --- Error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

export default app;
