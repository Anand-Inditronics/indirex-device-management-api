import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ResponseUtil } from '../utils/response';

export const validate = (req: Request, res: Response, next: NextFunction) => {
  try {
    let schema: z.ZodObject<any>;
    if (req.route.path.includes('register')) {
      schema = require('../api/auth/auth.validation').registerSchema;
    } else if (req.route.path.includes('/users') && req.method === 'POST') {
      schema = require('../api/auth/auth.validation').createUserSchema;
    } else if (req.route.path.includes('login')) {
      schema = require('../api/auth/auth.validation').loginSchema;
    } else if (req.route.path.includes('refresh')) {
      schema = require('../api/auth/auth.validation').refreshTokenSchema;
    } else if (req.route.path.includes('change-password')) {
      schema = require('../api/auth/auth.validation').changePasswordSchema;
    } else if (req.route.path.includes('/users') && req.method === 'PUT') {
      schema = require('../api/auth/auth.validation').updateUserSchema;
    } else {
      return next();
    }
    schema.parse(req.body);
    next();
  } catch (error: any) {
    return ResponseUtil.error(res, error.message || 'Validation failed', 400);
  }
};