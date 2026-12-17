import winston from 'winston';
import { env } from '@/config/env';

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

const devFormat = combine(
  colorize(),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, stack }) => {
    return stack ? `${ts} [${level}] ${message}\n${stack}` : `${ts} [${level}] ${message}`;
  })
);

const prodFormat = combine(timestamp(), errors({ stack: true }), json());

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: env.isProduction ? prodFormat : devFormat,
  transports: [new winston.transports.Console()],
  exitOnError: false,
});

/**
 * Adapter so morgan (HTTP request logging middleware) writes through the
 * same winston logger/transports instead of directly to stdout.
 */
export const morganStream = {
  write: (message: string) => logger.http(message.trim()),
};
