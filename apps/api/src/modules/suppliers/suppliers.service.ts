import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SuppliersRepository } from './repositories/suppliers.repository.js';
import { Supplier } from '@prisma/client';

@Injectable()
export class SuppliersService {
  constructor(private readonly suppliersRepository: SuppliersRepository) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    city?: string;
    active?: boolean;
  }): Promise<{
    data: Supplier[];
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
        { contactName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { city: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    if (params.city) {
      where.city = { contains: params.city, mode: 'insensitive' };
    }

    if (params.active !== undefined) {
      where.active = params.active;
    }

    const [data, total] = await Promise.all([
      this.suppliersRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { name: 'asc' },
      }),
      this.suppliersRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(
    id: string,
  ): Promise<Supplier & { _count: { purchases: number } }> {
    const supplier = await this.suppliersRepository.findById(id);
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID "${id}" not found`);
    }
    return supplier;
  }

  async create(data: {
    name: string;
    contactName?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    notes?: string;
  }): Promise<Supplier> {
    return this.suppliersRepository.create(data);
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      contactName: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      notes: string;
      active: boolean;
    }>,
  ): Promise<Supplier> {
    await this.findById(id);
    return this.suppliersRepository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    const supplier = await this.findById(id);

    if (supplier._count && supplier._count.purchases > 0) {
      throw new BadRequestException(
        'Cannot delete supplier with purchases. Remove purchases first.',
      );
    }

    await this.suppliersRepository.softDelete(id);
  }
}
