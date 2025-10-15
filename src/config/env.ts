import dotenv from 'dotenv';
import { z } from 'zod';

// Load .env file
dotenv.config({ path: '.env' });

// Define schema for environment variables
const envSchema = z.object({
  PORT: z.string().default('4000').transform(val => parseInt(val, 10)),
  DATABASE_URL: z.string().url().nonempty('DATABASE_URL is required'),
  JWT_SECRET: z.string().nonempty('JWT_SECRET is required'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  EMAIL_USER: z.string().email().nonempty('EMAIL_USER is required'),
  EMAIL_PASS: z.string().nonempty('EMAIL_PASS is required'),
});

// Parse and validate environment variables
const env = envSchema.safeParse(process.env);

if (!env.success) {
  console.error('Environment variable validation error:', env.error.format());
  process.exit(1);
}

// Export validated environment variables
export const config = {
  port: env.data.PORT,
  databaseUrl: env.data.DATABASE_URL,
  jwtSecret: env.data.JWT_SECRET,
  jwtExpiresIn: env.data.JWT_EXPIRES_IN,
  nodeEnv: env.data.NODE_ENV,
  emailUser: env.data.EMAIL_USER,
  emailPass: env.data.EMAIL_PASS,
};