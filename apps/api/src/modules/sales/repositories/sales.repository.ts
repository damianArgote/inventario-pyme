import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma } from '@prisma/client';

const SALE_INCLUDE = {
  client: { select: { id: true, name: true, taxId: true } },
  items: true,
} satisfies Prisma.SaleInclude;

type SaleWithRelations = Prisma.SaleGetPayload<{
  include: typeof SALE_INCLUDE;
}>;

@Injectable()
export class SalesRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.SaleWhereInput;
    orderBy?: Prisma.SaleOrderByWithRelationInput;
  }): Promise<SaleWithRelations[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.sale.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { createdAt: 'desc' },
      include: SALE_INCLUDE,
    });
  }

  async count(where?: Prisma.SaleWhereInput): Promise<number> {
    return this.prisma.sale.count({ where });
  }

  async findById(id: string): Promise<SaleWithRelations | null> {
    return this.prisma.sale.findUnique({
      where: { id },
      include: SALE_INCLUDE,
    });
  }

  async create(data: Prisma.SaleCreateInput): Promise<SaleWithRelations> {
    return this.prisma.sale.create({
      data,
      include: SALE_INCLUDE,
    });
  }

  async update(
    id: string,
    data: Prisma.SaleUpdateInput,
  ): Promise<SaleWithRelations> {
    return this.prisma.sale.update({
      where: { id },
      data,
      include: SALE_INCLUDE,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.sale.delete({ where: { id } });
  }
}
