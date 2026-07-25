import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma, Category } from '@prisma/client';

@Injectable()
export class CategoriesRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.CategoryWhereInput;
    orderBy?: Prisma.CategoryOrderByWithRelationInput;
  }): Promise<Category[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.category.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { name: 'asc' },
      include: { parent: true, children: true },
    });
  }

  async count(where?: Prisma.CategoryWhereInput): Promise<number> {
    return this.prisma.category.count({ where });
  }

  async findById(
    id: string,
  ): Promise<
    | (Category & {
        parent: Category | null;
        children: Category[];
        _count: { products: number };
      })
    | null
  > {
    return this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
        _count: { select: { products: true } },
      },
    }) as Promise<
      | (Category & {
          parent: Category | null;
          children: Category[];
          _count: { products: number };
        })
      | null
    >;
  }

  async findByNameAndParent(
    name: string,
    parentId: string | null,
  ): Promise<Category | null> {
    return this.prisma.category.findFirst({
      where: {
        name,
        parentId: parentId ?? null,
        deletedAt: null,
      },
    });
  }

  async create(data: Prisma.CategoryCreateInput): Promise<Category> {
    return this.prisma.category.create({
      data,
      include: { parent: true, children: true },
    });
  }

  async update(
    id: string,
    data: Prisma.CategoryUpdateInput,
  ): Promise<Category> {
    return this.prisma.category.update({
      where: { id },
      data,
      include: { parent: true, children: true },
    });
  }

  async softDelete(id: string): Promise<Category> {
    return this.prisma.category.update({
      where: { id },
      data: { deletedAt: new Date(), active: false },
      include: { parent: true, children: true },
    });
  }
}
