import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma } from '@prisma/client';

const MOVEMENT_INCLUDE = {
  product: { select: { id: true, name: true, sku: true } },
  user: { select: { id: true, name: true } },
} satisfies Prisma.InventoryMovementInclude;

type MovementWithRelations = Prisma.InventoryMovementGetPayload<{
  include: typeof MOVEMENT_INCLUDE;
}>;

@Injectable()
export class InventoryRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.InventoryMovementWhereInput;
    orderBy?: Prisma.InventoryMovementOrderByWithRelationInput;
  }): Promise<MovementWithRelations[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.inventoryMovement.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { date: 'desc' },
      include: MOVEMENT_INCLUDE,
    });
  }

  async count(where?: Prisma.InventoryMovementWhereInput): Promise<number> {
    return this.prisma.inventoryMovement.count({ where });
  }

  async findById(id: string): Promise<MovementWithRelations | null> {
    return this.prisma.inventoryMovement.findUnique({
      where: { id },
      include: MOVEMENT_INCLUDE,
    });
  }
}
