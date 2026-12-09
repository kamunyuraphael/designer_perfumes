import type { Server } from 'node:http';
import app from './app';
import { connectDB, disconnectDB } from './config/db';
import { env } from './config/env';

let server: Server | undefined;

const start = async (): Promise<void> => {
  await connectDB();
  server = app.listen(env.port, () => {
    console.log(`SpectraGuide API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
};

const shutdown = async (signal: string): Promise<void> => {
  console.log(`${signal} received, shutting down...`);
  // Stop accepting connections, let in-flight requests finish, then close the database
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  await disconnectDB();
  process.exit(0);
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  process.exit(1);
});

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
