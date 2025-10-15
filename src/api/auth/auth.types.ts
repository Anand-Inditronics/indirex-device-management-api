export interface RegisterDto {
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'viewer' | 'developer' | 'executive';
  company?: string;
  designation?: string;
}

export interface CreateUserDto {
  email: string;
  name: string;
  role: 'admin' | 'viewer' | 'developer' | 'executive';
  company?: string;
  designation?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface ChangePasswordDto {
  oldPassword: string;
  newPassword: string;
}

export interface UpdateUserDto {
  name?: string;
  role?: 'admin' | 'viewer' | 'developer' | 'executive';
  company?: string;
  designation?: string;
}