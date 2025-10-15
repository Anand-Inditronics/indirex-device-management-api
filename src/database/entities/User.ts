import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { RefreshToken } from './RefreshToken';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column()
  name!: string;

  @Column({
    type: 'enum',
    enum: ['admin', 'viewer', 'developer', 'executive'],
    default: 'viewer',
  })
  role!: string;

  @Column({ nullable: true })
  company?: string;

  @Column({ nullable: true })
  designation?: string;

  @Column({ default: true })
  isFirstLogin!: boolean;

  @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.user)
  refreshTokens!: RefreshToken[];
}