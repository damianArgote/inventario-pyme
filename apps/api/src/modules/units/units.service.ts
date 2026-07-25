import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { UnitsRepository } from './repositories/units.repository.js';
import { Unit } from '@prisma/client';

@Injectable()
export class UnitsService {
  constructor(private readonly unitsRepository: UnitsRepository) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
  }): Promise<{
    data: Unit[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 50;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (params.type) {
      where.type = params.type;
    }

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { abbreviation: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.unitsRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { name: 'asc' },
      }),
      this.unitsRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<Unit & { _count: { products: number } }> {
    const unit = await this.unitsRepository.findById(id);
    if (!unit) {
      throw new NotFoundException(`Unit with ID "${id}" not found`);
    }
    return unit;
  }

  async create(data: {
    name: string;
    abbreviation: string;
    type: string;
    isDefault?: boolean;
  }): Promise<Unit> {
    const existingName = await this.unitsRepository.findByName(data.name);
    if (existingName) {
      throw new ConflictException(
        `Unit with name "${data.name}" already exists`,
      );
    }

    const existingAbbr = await this.unitsRepository.findByAbbreviation(
      data.abbreviation,
    );
    if (existingAbbr) {
      throw new ConflictException(
        `Unit with abbreviation "${data.abbreviation}" already exists`,
      );
    }

    return this.unitsRepository.create({
      name: data.name,
      abbreviation: data.abbreviation,
      type: data.type as 'WEIGHT' | 'VOLUME' | 'LENGTH' | 'UNIT' | 'CUSTOM',
      isDefault: data.isDefault ?? false,
    });
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      abbreviation: string;
      type: string;
      isDefault: boolean;
      active: boolean;
    }>,
  ): Promise<Unit> {
    await this.findById(id);

    if (data.name) {
      const existing = await this.unitsRepository.findByName(data.name);
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Unit with name "${data.name}" already exists`,
        );
      }
    }

    if (data.abbreviation) {
      const existing = await this.unitsRepository.findByAbbreviation(
        data.abbreviation,
      );
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Unit with abbreviation "${data.abbreviation}" already exists`,
        );
      }
    }

    const updateData: Record<string, unknown> = { ...data };
    if (data.type) {
      updateData.type = data.type;
    }

    return this.unitsRepository.update(id, updateData);
  }

  async delete(id: string): Promise<void> {
    const unit = await this.findById(id);

    if (unit._count && unit._count.products > 0) {
      throw new BadRequestException(
        'Cannot delete unit in use by products. Reassign products first.',
      );
    }

    await this.unitsRepository.delete(id);
  }
}
