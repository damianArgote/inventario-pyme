import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PurchasesRepository } from './repositories/purchases.repository.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreatePurchaseDto } from './dto/create-purchase.dto.js';
import { UpdatePurchaseDto } from './dto/update-purchase.dto.js';
import { QueryPurchasesDto } from './dto/query-purchases.dto.js';

@Injectable()
export class PurchasesService {
  constructor(
    private readonly purchasesRepository: PurchasesRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: QueryPurchasesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.supplierId) where.supplierId = query.supplierId;
    if (query.status) where.status = query.status;

    if (query.startDate || query.endDate) {
      const dateFilter: Record<string, Date> = {};
      if (query.startDate) dateFilter.gte = new Date(query.startDate);
      if (query.endDate) dateFilter.lte = new Date(query.endDate);
      where.date = dateFilter;
    }

    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const [data, total] = await Promise.all([
      this.purchasesRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.purchasesRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const purchase = await this.purchasesRepository.findById(id);
    if (!purchase) {
      throw new NotFoundException(`Purchase with ID "${id}" not found`);
    }
    return purchase;
  }

  async create(dto: CreatePurchaseDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Purchase must have at least one item');
    }

    // Calculate total from items
    const total = dto.items.reduce(
      (sum, item) => sum + item.quantity * item.unitCost,
      0,
    );

    return this.purchasesRepository.create({
      supplier: { connect: { id: dto.supplierId } },
      reference: dto.reference,
      notes: dto.notes,
      total,
      items: {
        create: dto.items.map((item) => ({
          product: { connect: { id: item.productId } },
          quantity: item.quantity,
          unitCost: item.unitCost,
          subtotal: item.quantity * item.unitCost,
        })),
      },
    });
  }

  async update(id: string, dto: UpdatePurchaseDto) {
    const purchase = await this.findById(id);

    if (purchase.status !== 'DRAFT') {
      throw new BadRequestException(
        'Can only update purchases in DRAFT status',
      );
    }

    // If items are being replaced, recalculate total
    let total: number = Number(purchase.total);
    const updateData: Record<string, unknown> = {};

    if (dto.supplierId !== undefined) {
      updateData.supplier = { connect: { id: dto.supplierId } };
    }
    if (dto.reference !== undefined) updateData.reference = dto.reference;
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    if (dto.items) {
      if (dto.items.length === 0) {
        throw new BadRequestException('Purchase must have at least one item');
      }

      // Delete existing items and recreate
      total = dto.items.reduce(
        (sum, item) => sum + (item.quantity ?? 0) * (item.unitCost ?? 0),
        0,
      );

      await this.prisma.$transaction([
        this.prisma.purchaseItem.deleteMany({ where: { purchaseId: id } }),
      ]);

      // Create new items
      for (const item of dto.items) {
        await this.prisma.purchaseItem.create({
          data: {
            purchaseId: id,
            productId: item.productId!,
            quantity: item.quantity!,
            unitCost: item.unitCost!,
            subtotal: (item.quantity ?? 0) * (item.unitCost ?? 0),
          },
        });
      }
    }

    updateData.total = total;

    return this.purchasesRepository.update(id, updateData);
  }

  async delete(id: string): Promise<void> {
    const purchase = await this.findById(id);

    if (purchase.status !== 'DRAFT') {
      throw new BadRequestException(
        'Can only delete purchases in DRAFT status',
      );
    }

    await this.purchasesRepository.delete(id);
  }

  async confirm(id: string, userId: string) {
    const purchase = await this.findById(id);

    if (purchase.status !== 'DRAFT') {
      throw new BadRequestException(
        'Can only confirm purchases in DRAFT status',
      );
    }

    if (!purchase.items || purchase.items.length === 0) {
      throw new BadRequestException('Purchase has no items to confirm');
    }

    // Use Prisma interactive transaction for stock mutations
    const confirmed = await this.prisma.$transaction(async (tx) => {
      // Update stock for each item
      for (const item of purchase.items!) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });

        // Create inventory movement
        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            type: 'INCOME',
            quantity: item.quantity,
            reference: purchase.reference ?? `PURCHASE-${id.slice(0, 8)}`,
            notes: `Purchase confirmed`,
            userId,
          },
        });
      }

      // Update purchase status
      return tx.purchase.update({
        where: { id },
        data: { status: 'CONFIRMED' },
      });
    });

    return confirmed;
  }

  async cancel(id: string, userId: string) {
    const purchase = await this.findById(id);

    if (purchase.status === 'CANCELLED') {
      throw new BadRequestException('Purchase is already cancelled');
    }

    if (purchase.status === 'CONFIRMED') {
      // Reverse stock changes
      await this.prisma.$transaction(async (tx) => {
        for (const item of purchase.items!) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });

          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              type: 'EXPENSE',
              quantity: item.quantity,
              reference:
                purchase.reference ?? `PURCHASE-CANCEL-${id.slice(0, 8)}`,
              notes: `Purchase cancelled — stock reversed`,
              userId,
            },
          });
        }

        return tx.purchase.update({
          where: { id },
          data: { status: 'CANCELLED' },
        });
      });
    } else {
      // DRAFT — just update status
      await this.purchasesRepository.update(id, { status: 'CANCELLED' });
    }

    return this.findById(id);
  }
}
