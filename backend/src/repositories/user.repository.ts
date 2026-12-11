import { prisma } from '../lib/prisma';

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  role?: 'USER' | 'ADMIN';
}

export class UserRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async create(data: CreateUserData) {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role ?? 'USER',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }
}

export const userRepository = new UserRepository();
