import { createServer } from 'http';
import app from './app.ts';
import { env } from './config/env.ts';
import { pool } from './config/db.ts';

const server = createServer(app);

async function startServer(): Promise<void> {
  try {
    await pool.query('SELECT 1');
    console.log('Database connected successfully');

    app.listen(env.port, () => {
      console.log(`Server is running on port ${env.port}`);
    });
  } catch (error: unknown) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();