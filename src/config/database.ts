import { DataSource } from 'typeorm';
import { User } from '../database/entities/User';
import { RefreshToken } from '../database/entities/RefreshToken';
import { config } from './env';
import { Meter } from '../database/entities/Meter';
import { OTA } from '../database/entities/OTA';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: config.databaseUrl,
  entities: [User, RefreshToken,Meter,OTA],
  synchronize: true, // Set to false in production
  logging: false,
  ssl: {
    rejectUnauthorized: false, // Required for Neon
  },
});