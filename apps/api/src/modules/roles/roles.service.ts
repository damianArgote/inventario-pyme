import {
  Injectable,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { RolesRepository } from './repositories/roles.repository.js';
import { Role } from '@prisma/client';
import { ALL_PERMISSIONS } from '@inventario-pymes/shared';

@Injectable()
export class RolesService {
  constructor(private readonly rolesRepository: RolesRepository) {}

  async findAll(): Promise<Role[]> {
    return this.rolesRepository.findAll();
  }

  async findById(id: string): Promise<Role> {
    const role = await this.rolesRepository.findById(id);
    if (!role) {
      throw new NotFoundException(`Role with ID "${id}" not found`);
    }
    return role;
  }

  async create(data: {
    name: string;
    description?: string;
    permissions: string[];
  }): Promise<Role> {
    const existing = await this.rolesRepository.findByName(data.name);
    if (existing) {
      throw new ConflictException(`Role "${data.name}" already exists`);
    }

    this.validatePermissions(data.permissions);

    return this.rolesRepository.create({
      name: data.name,
      description: data.description,
      permissions: data.permissions,
    });
  }

  async update(
    id: string,
    data: Partial<{ name: string; description: string; permissions: string[] }>,
  ): Promise<Role> {
    await this.findById(id);

    if (data.name) {
      const existing = await this.rolesRepository.findByName(data.name);
      if (existing && existing.id !== id) {
        throw new ConflictException(`Role "${data.name}" already exists`);
      }
    }

    if (data.permissions) {
      this.validatePermissions(data.permissions);
    }

    return this.rolesRepository.update(id, data);
  }

  async delete(id: string): Promise<Role> {
    const role = await this.findById(id);

    if (role.isDefault) {
      throw new BadRequestException('Cannot delete a default role');
    }

    const userCount = await this.rolesRepository.countUsers(id);
    if (userCount > 0) {
      throw new BadRequestException(
        `Cannot delete role "${role.name}": ${userCount} user(s) are assigned to it`,
      );
    }

    return this.rolesRepository.delete(id);
  }

  private validatePermissions(permissions: string[]): void {
    const invalid = permissions.filter((p) => !ALL_PERMISSIONS.includes(p));
    if (invalid.length > 0) {
      throw new BadRequestException(
        `Invalid permissions: ${invalid.join(', ')}`,
      );
    }
  }
}
