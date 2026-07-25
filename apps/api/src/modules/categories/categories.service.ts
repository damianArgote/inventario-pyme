import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CategoriesRepository } from './repositories/categories.repository.js';
import { Category } from '@prisma/client';

const MAX_CATEGORY_DEPTH = 3;

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    parentId?: string;
    active?: boolean;
    flat?: boolean;
  }): Promise<{
    data: Category[];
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

    if (params.parentId !== undefined) {
      where.parentId = params.parentId;
    }

    if (params.active !== undefined) {
      where.active = params.active;
    }

    const [data, total] = await Promise.all([
      this.categoriesRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { name: 'asc' },
      }),
      this.categoriesRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findTree(params: {
    search?: string;
    active?: boolean;
  }): Promise<Category[]> {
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

    const allCategories = await this.categoriesRepository.findAll({
      where,
      orderBy: { name: 'asc' },
    });

    return this.buildTree(allCategories, null);
  }

  private buildTree(
    categories: Category[],
    parentId: string | null,
  ): Category[] {
    return categories
      .filter((c) => c.parentId === parentId)
      .map((category) => ({
        ...category,
        children: this.buildTree(categories, category.id),
      }));
  }

  async findById(
    id: string,
  ): Promise<
    Category & {
      parent: Category | null;
      children: Category[];
      _count: { products: number };
    }
  > {
    const category = await this.categoriesRepository.findById(id);
    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }
    return category;
  }

  async create(data: {
    name: string;
    description?: string;
    parentId?: string;
  }): Promise<Category> {
    if (data.parentId) {
      const parent = await this.findById(data.parentId);
      const depth = await this.getDepth(data.parentId);
      if (depth >= MAX_CATEGORY_DEPTH) {
        throw new BadRequestException(
          `Cannot create category deeper than ${MAX_CATEGORY_DEPTH} levels`,
        );
      }
    }

    const existing = await this.categoriesRepository.findByNameAndParent(
      data.name,
      data.parentId ?? null,
    );
    if (existing) {
      throw new ConflictException(
        `Category "${data.name}" already exists at this level`,
      );
    }

    return this.categoriesRepository.create({
      name: data.name,
      description: data.description,
      parent: data.parentId ? { connect: { id: data.parentId } } : undefined,
    });
  }

  async update(
    id: string,
    data: Partial<{ name: string; description: string; active: boolean }>,
  ): Promise<Category> {
    await this.findById(id);

    if (data.name) {
      const category = await this.categoriesRepository.findById(id);
      const existing = await this.categoriesRepository.findByNameAndParent(
        data.name,
        category?.parentId ?? null,
      );
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Category "${data.name}" already exists at this level`,
        );
      }
    }

    return this.categoriesRepository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    const category = await this.findById(id);

    if (category.children && category.children.length > 0) {
      throw new BadRequestException(
        'Cannot delete category with children. Remove children first.',
      );
    }

    if (category._count && category._count.products > 0) {
      throw new BadRequestException(
        'Cannot delete category with products. Remove products first.',
      );
    }

    await this.categoriesRepository.softDelete(id);
  }

  private async getDepth(categoryId: string): Promise<number> {
    let depth = 0;
    let currentId: string | null = categoryId;

    while (currentId) {
      const category = await this.categoriesRepository.findById(currentId);
      if (!category || !category.parentId) break;
      depth++;
      currentId = category.parentId;
    }

    return depth;
  }
}
