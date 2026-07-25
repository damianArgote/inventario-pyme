import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma, Supplier } from '@prisma/client';

@Injectable()
export class SuppliersRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.SupplierWhereInput;
    orderBy?: Prisma.SupplierOrderByWithRelationInput;
  }): Promise<Supplier[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.supplier.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { name: 'asc' },
    });
  }

  async count(where?: Prisma.SupplierWhereInput): Promise<number> {
    return this.prisma.supplier.count({ where });
  }

  async findById(
    id: string,
  ): Promise<(Supplier & { _count: { purchases: number } }) | null> {
    return this.prisma.supplier.findUnique({
      where: { id },
      include: { _count: { select: { purchases: true } } },
    }) as Promise<(Supplier & { _count: { purchases: number } }) | null>;
  }

  async create(data: Prisma.SupplierCreateInput): Promise<Supplier> {
    return this.prisma.supplier.create({ data });
  }

  async update(
    id: string,
    data: Prisma.SupplierUpdateInput,
  ): Promise<Supplier> {
    return this.prisma.supplier.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<Supplier> {
    return this.prisma.supplier.update({
      where: { id },
      data: { deletedAt: new Date(), active: false },
    });
  }
}
