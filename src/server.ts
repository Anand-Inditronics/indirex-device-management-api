import 'reflect-metadata'; // Must be imported first
import app from './app';
import { initializeDatabase } from './database/connection';
import { config } from './config/env';
import { Logger } from './utils/logger';
import { seedAdmin } from './database/seeds/admin';
import { seedMeters } from './database/seeds/meter';
const startServer = async () => {
  try {
    await initializeDatabase();
    await seedAdmin();
    await seedMeters();
    app.listen(config.port, () => {
      Logger.info(`Server running on port ${config.port}`);
    });
  } catch (error: any) {
    Logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
};

startServer();