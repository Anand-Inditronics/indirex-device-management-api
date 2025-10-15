import { Repository } from "typeorm";
import { User } from "../../database/entities/User";
import { RefreshToken } from "../../database/entities/RefreshToken";
import { AppDataSource } from "../../config/database";
import bcrypt from "bcrypt";
import { jwtConfig } from "../../config/jwt";
import jwt, { SignOptions } from "jsonwebtoken";
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  ChangePasswordDto,
  UpdateUserDto,
  CreateUserDto,
} from "../../api/auth/auth.types";
import { Logger } from "../../utils/logger";
import { randomBytes } from "crypto";
import { sendTemporaryPasswordEmail } from "../../utils/email";

export class AuthService {
  private userRepository: Repository<User>;
  private refreshTokenRepository: Repository<RefreshToken>;

  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
    this.refreshTokenRepository = AppDataSource.getRepository(RefreshToken);
  }

  async register(dto: RegisterDto, sendEmail: boolean = false): Promise<User> {
    const { email, password, name, role, company, designation } = dto;
    const existingUser = await this.userRepository.findOneBy({ email });
    if (existingUser) {
      Logger.error("User already exists", { email });
      throw new Error("User already exists");
    }

    let finalPassword = password;
    if (sendEmail) {
      finalPassword = randomBytes(8).toString("hex");
    }
    const hashedPassword = await bcrypt.hash(finalPassword, 10);
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      name,
      role,
      company,
      designation,
      isFirstLogin: sendEmail,
    });
    await this.userRepository.save(user);

    if (sendEmail) {
      await sendTemporaryPasswordEmail(email, name, finalPassword);
    }

    Logger.info("User created", { email, role });
    return user;
  }

  async createUser(dto: CreateUserDto): Promise<User> {
    const registerDto: RegisterDto = {
      ...dto,
      password: "", // Will be overridden by register method
    };
    return this.register(registerDto, true);
  }

  async login(
    dto: LoginDto
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    isFirstLogin: boolean;
  }> {
    const { email, password } = dto;
    const user = await this.userRepository.findOneBy({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      Logger.error("Invalid credentials", { email });
      throw new Error("Invalid credentials");
    }

    if (!jwtConfig.secret) {
      Logger.error("JWT secret is not defined");
      throw new Error("JWT secret is not defined");
    }

    const payload = { userId: user.id, role: user.role };
    const accessTokenOptions: SignOptions = {
      expiresIn: jwtConfig.expiresIn as jwt.SignOptions["expiresIn"],
    };
    const accessToken = jwt.sign(payload, jwtConfig.secret, accessTokenOptions);

    const refreshTokenString = randomBytes(32).toString("hex");
    const refreshTokenExpiresAt = new Date();
    refreshTokenExpiresAt.setDate(refreshTokenExpiresAt.getDate() + 30);
    const refreshToken = this.refreshTokenRepository.create({
      token: refreshTokenString,
      expiresAt: refreshTokenExpiresAt,
      user,
    });
    await this.refreshTokenRepository.save(refreshToken);

    Logger.info("JWT tokens generated", { email });
    return {
      accessToken,
      refreshToken: refreshTokenString,
      isFirstLogin: user.isFirstLogin,
    };
  }

  async refreshToken(
    dto: RefreshTokenDto
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const { refreshToken } = dto;
    const token = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
      relations: ["user"],
    });

    if (!token || token.expiresAt < new Date()) {
      Logger.error("Invalid or expired refresh token", { refreshToken });
      throw new Error("Invalid or expired refresh token");
    }

    if (!jwtConfig.secret) {
      Logger.error("JWT secret is not defined");
      throw new Error("JWT secret is not defined");
    }

    const payload = { userId: token.user.id, role: token.user.role };
    const accessTokenOptions: SignOptions = {
      expiresIn: jwtConfig.expiresIn as jwt.SignOptions["expiresIn"],
    };
    const newAccessToken = jwt.sign(
      payload,
      jwtConfig.secret,
      accessTokenOptions
    );

    const newRefreshTokenString = randomBytes(32).toString("hex");
    const refreshTokenExpiresAt = new Date();
    refreshTokenExpiresAt.setDate(refreshTokenExpiresAt.getDate() + 30);
    const newRefreshToken = this.refreshTokenRepository.create({
      token: newRefreshTokenString,
      expiresAt: refreshTokenExpiresAt,
      user: token.user,
    });

    await this.refreshTokenRepository.delete({ id: token.id });
    await this.refreshTokenRepository.save(newRefreshToken);

    Logger.info("Tokens refreshed", { userId: token.user.id });
    return { accessToken: newAccessToken, refreshToken: newRefreshTokenString };
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const { oldPassword, newPassword } = dto;
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user || !(await bcrypt.compare(oldPassword, user.password))) {
      Logger.error("Invalid old password", { userId });
      throw new Error("Invalid old password");
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.isFirstLogin = false;
    await this.userRepository.save(user);
    Logger.info("Password changed", { userId });
  }

  async updateUser(userId: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      Logger.error("User not found", { userId });
      throw new Error("User not found");
    }

    Object.assign(user, dto);
    await this.userRepository.save(user);
    Logger.info("User updated", { userId, updates: dto });
    return user;
  }

  async deleteUser(userId: string): Promise<void> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      Logger.error("User not found", { userId });
      throw new Error("User not found");
    }

    await this.refreshTokenRepository.delete({ user: { id: userId } });
    await this.userRepository.delete(userId);
    Logger.info("User deleted", { userId });
  }

  async listUsers(
    page: number = 1,
    limit: number = 10,
    search?: string,
    role?: string
  ): Promise<{ users: User[]; total: number }> {
    const queryBuilder = this.userRepository
      .createQueryBuilder("user")
      .skip((page - 1) * limit)
      .take(limit);

    if (search) {
      queryBuilder.where("user.email LIKE :search OR user.name LIKE :search", {
        search: `%${search}%`,
      });
    }

    if (role) {
      queryBuilder.andWhere("user.role = :role", { role });
    }

    const [users, total] = await queryBuilder.getManyAndCount();
    Logger.info("Users listed", { page, limit, search, role });
    return { users, total };
  }
}
