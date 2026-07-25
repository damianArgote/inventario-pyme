import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma, Brand } from '@prisma/client';

@Injectable()
export class BrandsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.BrandWhereInput;
    orderBy?: Prisma.BrandOrderByWithRelationInput;
  }): Promise<Brand[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.brand.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { name: 'asc' },
    });
  }

  async count(where?: Prisma.BrandWhereInput): Promise<number> {
    return this.prisma.brand.count({ where });
  }

  async findById(
    id: string,
  ): Promise<(Brand & { _count: { products: number } }) | null> {
    return this.prisma.brand.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    }) as Promise<(Brand & { _count: { products: number } }) | null>;
  }

  async findByName(name: string): Promise<Brand | null> {
    return this.prisma.brand.findFirst({
      where: { name, deletedAt: null },
    });
  }

  async create(data: Prisma.BrandCreateInput): Promise<Brand> {
    return this.prisma.brand.create({ data });
  }

  async update(id: string, data: Prisma.BrandUpdateInput): Promise<Brand> {
    return this.prisma.brand.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<Brand> {
    return this.prisma.brand.update({
      where: { id },
      data: { deletedAt: new Date(), active: false },
    });
  }
}
