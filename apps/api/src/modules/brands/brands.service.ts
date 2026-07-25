import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BrandsRepository } from './repositories/brands.repository.js';
import { Brand } from '@prisma/client';

@Injectable()
export class BrandsService {
  constructor(private readonly brandsRepository: BrandsRepository) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    active?: boolean;
  }): Promise<{
    data: Brand[];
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
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    if (params.active !== undefined) {
      where.active = params.active;
    }

    const [data, total] = await Promise.all([
      this.brandsRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { name: 'asc' },
      }),
      this.brandsRepository.count(where),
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
  ): Promise<Brand & { _count: { products: number } }> {
    const brand = await this.brandsRepository.findById(id);
    if (!brand) {
      throw new NotFoundException(`Brand with ID "${id}" not found`);
    }
    return brand;
  }

  async create(data: {
    name: string;
    description?: string;
    logo?: string;
  }): Promise<Brand> {
    const existing = await this.brandsRepository.findByName(data.name);
    if (existing) {
      throw new ConflictException(
        `Brand with name "${data.name}" already exists`,
      );
    }

    return this.brandsRepository.create(data);
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      logo: string;
      active: boolean;
    }>,
  ): Promise<Brand> {
    await this.findById(id);

    if (data.name) {
      const existing = await this.brandsRepository.findByName(data.name);
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Brand with name "${data.name}" already exists`,
        );
      }
    }

    return this.brandsRepository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    const brand = await this.findById(id);

    if (brand._count && brand._count.products > 0) {
      throw new BadRequestException(
        'Cannot delete brand with products. Remove products first.',
      );
    }

    await this.brandsRepository.softDelete(id);
  }
}
