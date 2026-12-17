import mysql from 'mysql2/promise';
import { env } from '@/config/env';
import { logger } from '@/config/logger';

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  waitForConnections: true,
  queueLimit: 0,
  dateStrings: true, // return DATE/DATETIME columns as strings, not JS Date objects
});

export async function connectDatabase(): Promise<void> {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    logger.info(`MySQL connected: ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
  } catch (err) {
    logger.error(`MySQL connection error: ${(err as Error).message}`);
    process.exit(1);
  }
}

export async function disconnectDatabase(): Promise<void> {
  await pool.end();
  logger.info('MySQL connection pool closed.');
}
