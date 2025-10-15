import { Secret } from 'jsonwebtoken';
import { config } from './env';

export const jwtConfig = {
  secret: config.jwtSecret as Secret,
  expiresIn: config.jwtExpiresIn,
};