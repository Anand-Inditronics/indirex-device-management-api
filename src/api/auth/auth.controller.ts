import { Request, Response } from 'express';
import { AuthService } from '../../services/auth/auth.service';
import { registerSchema, loginSchema, refreshTokenSchema, changePasswordSchema, updateUserSchema, createUserSchema } from './auth.validation';
import { RegisterDto, LoginDto, RefreshTokenDto, ChangePasswordDto, UpdateUserDto, CreateUserDto } from './auth.types';
import { ResponseUtil } from '../../utils/response';
import { Logger } from '../../utils/logger';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async register(req: Request, res: Response) {
    try {
      const validatedData = registerSchema.parse(req.body) as RegisterDto;
      const user = await this.authService.register(validatedData);
      Logger.info('User registered successfully', { email: validatedData.email });
      return ResponseUtil.success(res, user, 'User registered successfully', 201);
    } catch (error: any) {
      Logger.error('Registration failed', { error: error.message, email: req.body.email });
      return ResponseUtil.error(res, error.message || 'Registration failed', 400);
    }
  }

  async login(req: Request, res: Response) {
    try {
      const validatedData = loginSchema.parse(req.body) as LoginDto;
      const tokens = await this.authService.login(validatedData);
      Logger.info('User logged in successfully', { email: validatedData.email });
      return ResponseUtil.success(res, tokens, 'Login successful');
    } catch (error: any) {
      Logger.error('Login failed', { error: error.message, email: req.body.email });
      return ResponseUtil.error(res, error.message || 'Invalid credentials', 401);
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const validatedData = refreshTokenSchema.parse(req.body) as RefreshTokenDto;
      const tokens = await this.authService.refreshToken(validatedData);
      Logger.info('Tokens refreshed successfully', { refreshToken: validatedData.refreshToken });
      return ResponseUtil.success(res, tokens, 'Tokens refreshed successfully');
    } catch (error: any) {
      Logger.error('Token refresh failed', { error: error.message });
      return ResponseUtil.error(res, error.message || 'Invalid or expired refresh token', 401);
    }
  }

  async changePassword(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new Error('User not authenticated');
      }
      const validatedData = changePasswordSchema.parse(req.body) as ChangePasswordDto;
      await this.authService.changePassword(userId, validatedData);
      Logger.info('Password changed successfully', { userId });
      return ResponseUtil.success(res, null, 'Password changed successfully');
    } catch (error: any) {
      Logger.error('Password change failed', { error: error.message });
      return ResponseUtil.error(res, error.message || 'Password change failed', 400);
    }
  }

  async createUser(req: Request, res: Response) {
    try {
      if (req.user?.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required');
      }
      const validatedData = createUserSchema.parse(req.body) as CreateUserDto;
      const user = await this.authService.createUser(validatedData);
      Logger.info('User created by admin', { email: validatedData.email });
      return ResponseUtil.success(res, user, 'User created successfully', 201);
    } catch (error: any) {
      Logger.error('User creation failed', { error: error.message, email: req.body.email });
      return ResponseUtil.error(res, error.message || 'User creation failed', 400);
    }
  }

  async updateUser(req: Request, res: Response) {
    try {
      if (req.user?.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required');
      }
      const userId = req.params.id;
      const validatedData = updateUserSchema.parse(req.body) as UpdateUserDto;
      const user = await this.authService.updateUser(userId, validatedData);
      Logger.info('User updated by admin', { userId });
      return ResponseUtil.success(res, user, 'User updated successfully');
    } catch (error: any) {
      Logger.error('User update failed', { error: error.message, userId: req.params.id });
      return ResponseUtil.error(res, error.message || 'User update failed', 400);
    }
  }

  async deleteUser(req: Request, res: Response) {
    try {
      if (req.user?.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required');
      }
      const userId = req.params.id;
      await this.authService.deleteUser(userId);
      Logger.info('User deleted by admin', { userId });
      return ResponseUtil.success(res, null, 'User deleted successfully');
    } catch (error: any) {
      Logger.error('User deletion failed', { error: error.message, userId: req.params.id });
      return ResponseUtil.error(res, error.message || 'User deletion failed', 400);
    }
  }

  async listUsers(req: Request, res: Response) {
    try {
      if (req.user?.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required');
      }
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;
      const role = req.query.role as string | undefined;
      const result = await this.authService.listUsers(page, limit, search, role);
      Logger.info('Users listed by admin', { page, limit, search, role });
      return ResponseUtil.success(res, result, 'Users retrieved successfully');
    } catch (error: any) {
      Logger.error('User list retrieval failed', { error: error.message });
      return ResponseUtil.error(res, error.message || 'User list retrieval failed', 400);
    }
  }
}