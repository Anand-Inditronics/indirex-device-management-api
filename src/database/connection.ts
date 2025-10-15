import { AppDataSource } from '../config/database';
import { Logger } from '../utils/logger';

export const initializeDatabase = async () => {
  try {
    await AppDataSource.initialize();
    Logger.info('Database connected successfully');
  } catch (error: any) {
    Logger.error('Database connection error', { error: error.message });
    throw error;
  }
};