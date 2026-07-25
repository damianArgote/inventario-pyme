import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Role } from '@prisma/client';

@Injectable()
export class RolesRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<Role[]> {
    return this.prisma.role.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string): Promise<Role | null> {
    return this.prisma.role.findUnique({ where: { id } });
  }

  async findByName(name: string): Promise<Role | null> {
    return this.prisma.role.findFirst({ where: { name } });
  }

  async create(data: {
    name: string;
    description?: string;
    permissions: string[];
    isDefault?: boolean;
  }): Promise<Role> {
    return this.prisma.role.create({ data });
  }

  async update(
    id: string,
    data: Partial<{ name: string; description: string; permissions: string[] }>,
  ): Promise<Role> {
    return this.prisma.role.update({ where: { id }, data });
  }

  async countUsers(id: string): Promise<number> {
    return this.prisma.user.count({ where: { roleId: id } });
  }

  async delete(id: string): Promise<Role> {
    return this.prisma.role.delete({ where: { id } });
  }
}
