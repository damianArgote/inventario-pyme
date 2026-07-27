import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma } from '@prisma/client';

const RETURN_INCLUDE = {
  items: true,
} satisfies Prisma.ReturnInclude;

type ReturnWithRelations = Prisma.ReturnGetPayload<{
  include: typeof RETURN_INCLUDE;
}>;

@Injectable()
export class ReturnsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ReturnWhereInput;
    orderBy?: Prisma.ReturnOrderByWithRelationInput;
  }): Promise<ReturnWithRelations[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.return.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { createdAt: 'desc' },
      include: RETURN_INCLUDE,
    });
  }

  async count(where?: Prisma.ReturnWhereInput): Promise<number> {
    return this.prisma.return.count({ where });
  }

  async findById(id: string): Promise<ReturnWithRelations | null> {
    return this.prisma.return.findUnique({
      where: { id },
      include: RETURN_INCLUDE,
    });
  }
}
