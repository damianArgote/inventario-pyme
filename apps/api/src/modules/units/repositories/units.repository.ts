import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma, Unit } from '@prisma/client';

@Injectable()
export class UnitsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.UnitWhereInput;
    orderBy?: Prisma.UnitOrderByWithRelationInput;
  }): Promise<Unit[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.unit.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { name: 'asc' },
    });
  }

  async count(where?: Prisma.UnitWhereInput): Promise<number> {
    return this.prisma.unit.count({ where });
  }

  async findById(
    id: string,
  ): Promise<(Unit & { _count: { products: number } }) | null> {
    return this.prisma.unit.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    }) as Promise<(Unit & { _count: { products: number } }) | null>;
  }

  async findByName(name: string): Promise<Unit | null> {
    return this.prisma.unit.findFirst({ where: { name } });
  }

  async findByAbbreviation(abbreviation: string): Promise<Unit | null> {
    return this.prisma.unit.findFirst({ where: { abbreviation } });
  }

  async create(data: Prisma.UnitCreateInput): Promise<Unit> {
    return this.prisma.unit.create({ data });
  }

  async update(id: string, data: Prisma.UnitUpdateInput): Promise<Unit> {
    return this.prisma.unit.update({ where: { id }, data });
  }

  async delete(id: string): Promise<Unit> {
    return this.prisma.unit.delete({ where: { id } });
  }
}
