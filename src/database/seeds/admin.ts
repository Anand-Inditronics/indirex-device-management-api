import { AppDataSource } from '../../config/database';
import { User } from '../entities/User';
import bcrypt from 'bcrypt';
import { Logger } from '../../utils/logger';

export const seedAdmin = async () => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const existingAdmin = await userRepository.findOneBy({ email: 'admin@inditronics.com' });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('Admin123!', 10);
      const admin = userRepository.create({
        email: 'admin@inditronics.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'admin',
        company: 'Inditronics',
        designation: 'Administrator',
        isFirstLogin: false,
      });
      await userRepository.save(admin);
      Logger.info('Admin user seeded successfully', { email: admin.email });
    } else {
      Logger.info('Admin user already exists', { email: 'admin@inditronics.com' });
    }
  } catch (error: any) {
    Logger.error('Failed to seed admin user', { error: error.message });
    throw error;
  }
};