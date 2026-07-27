import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma } from '@prisma/client';

const PURCHASE_INCLUDE = {
  supplier: { select: { id: true, name: true } },
  items: true,
} satisfies Prisma.PurchaseInclude;

type PurchaseWithRelations = Prisma.PurchaseGetPayload<{
  include: typeof PURCHASE_INCLUDE;
}>;

@Injectable()
export class PurchasesRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.PurchaseWhereInput;
    orderBy?: Prisma.PurchaseOrderByWithRelationInput;
  }): Promise<PurchaseWithRelations[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.purchase.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { createdAt: 'desc' },
      include: PURCHASE_INCLUDE,
    });
  }

  async count(where?: Prisma.PurchaseWhereInput): Promise<number> {
    return this.prisma.purchase.count({ where });
  }

  async findById(id: string): Promise<PurchaseWithRelations | null> {
    return this.prisma.purchase.findUnique({
      where: { id },
      include: PURCHASE_INCLUDE,
    });
  }

  async create(
    data: Prisma.PurchaseCreateInput,
  ): Promise<PurchaseWithRelations> {
    return this.prisma.purchase.create({
      data,
      include: PURCHASE_INCLUDE,
    });
  }

  async update(
    id: string,
    data: Prisma.PurchaseUpdateInput,
  ): Promise<PurchaseWithRelations> {
    return this.prisma.purchase.update({
      where: { id },
      data,
      include: PURCHASE_INCLUDE,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.purchase.delete({ where: { id } });
  }

  // Stock mutation helpers — always called inside $transaction
  async updateProductStock(
    tx: Prisma.TransactionClient,
    productId: string,
    quantityChange: number,
  ) {
    return tx.product.update({
      where: { id: productId },
      data: {
        stock: { increment: quantityChange },
      },
    });
  }

  async createInventoryMovement(
    tx: Prisma.TransactionClient,
    data: Prisma.InventoryMovementCreateInput,
  ) {
    return tx.inventoryMovement.create({ data });
  }
}
