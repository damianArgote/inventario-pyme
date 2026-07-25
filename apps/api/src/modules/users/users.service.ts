import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { UsersRepository } from './repositories/users.repository.js';
import * as bcrypt from 'bcrypt';
import { User } from '@prisma/client';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    roleId?: string;
    active?: boolean;
  }): Promise<{
    data: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    if (params.roleId) {
      where.roleId = params.roleId;
    }

    if (params.active !== undefined) {
      where.active = params.active;
    }

    const [data, total] = await Promise.all([
      this.usersRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.usersRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async create(data: {
    name: string;
    email: string;
    password: string;
    roleId: string;
    avatar?: string;
  }): Promise<User> {
    const existing = await this.findByEmail(data.email);
    if (existing) {
      throw new ConflictException(
        `User with email "${data.email}" already exists`,
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

    return this.usersRepository.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: { connect: { id: data.roleId } },
      avatar: data.avatar,
    });
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      password: string;
      roleId: string;
      avatar: string;
      active: boolean;
    }>,
  ): Promise<User> {
    await this.findById(id);

    if (data.email) {
      const existing = await this.findByEmail(data.email);
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `User with email "${data.email}" already exists`,
        );
      }
    }

    const updateData: Record<string, unknown> = { ...data };
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
    }
    if (data.roleId) {
      updateData.role = { connect: { id: data.roleId } };
      delete updateData.roleId;
    }

    return this.usersRepository.update(id, updateData);
  }

  async delete(id: string, currentUserId: string): Promise<void> {
    if (id === currentUserId) {
      throw new BadRequestException('Cannot delete your own account');
    }

    await this.findById(id);
    await this.usersRepository.softDelete(id);
  }
}
