import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt';
import { ResponseUtil } from '../utils/response';
import { Logger } from '../utils/logger';
import { AppDataSource } from '../config/database';
import { User } from '../database/entities/User';

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      Logger.error('No token provided');
      return ResponseUtil.error(res, 'No token provided', 401);
    }

    if (!jwtConfig.secret) {
      Logger.error('JWT secret is not defined');
      return ResponseUtil.error(res, 'Server configuration error', 500);
    }

    const decoded = jwt.verify(token, jwtConfig.secret) as { userId: string; role: string };
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOneBy({ id: decoded.userId });

    if (!user) {
      Logger.error('User not found', { userId: decoded.userId });
      return ResponseUtil.error(res, 'User not found', 401);
    }

    req.user = { userId: decoded.userId, role: decoded.role };

    // Enforce password change on first login for all routes except change-password
    if (user.isFirstLogin && req.originalUrl !== '/api/auth/change-password') {
      Logger.warn('First login detected, password change required', { userId: decoded.userId, path: req.originalUrl });
      return ResponseUtil.error(res, 'Please change your password', 403);
    }

    next();
  } catch (error: any) {
    Logger.error('Authentication failed', { error: error.message, path: req.originalUrl });
    return ResponseUtil.error(res, 'Invalid token', 401);
  }
};