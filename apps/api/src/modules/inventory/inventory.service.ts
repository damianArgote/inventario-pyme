import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InventoryRepository } from './repositories/inventory.repository.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateMovementDto } from './dto/create-movement.dto.js';
import { QueryMovementsDto } from './dto/query-movements.dto.js';

@Injectable()
export class InventoryService {
  constructor(
    private readonly inventoryRepository: InventoryRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: QueryMovementsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.productId) where.productId = query.productId;
    if (query.type) where.type = query.type;
    if (query.userId) where.userId = query.userId;

    if (query.startDate || query.endDate) {
      const dateFilter: Record<string, Date> = {};
      if (query.startDate) dateFilter.gte = new Date(query.startDate);
      if (query.endDate) dateFilter.lte = new Date(query.endDate);
      where.date = dateFilter;
    }

    const sortBy = query.sortBy ?? 'date';
    const sortOrder = query.sortOrder ?? 'desc';

    const [data, total] = await Promise.all([
      this.inventoryRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.inventoryRepository.count(where),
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
    const movement = await this.inventoryRepository.findById(id);
    if (!movement) {
      throw new NotFoundException(
        `Inventory movement with ID "${id}" not found`,
      );
    }
    return movement;
  }

  async create(dto: CreateMovementDto, userId: string) {
    // Validate LOSS must be negative
    if (dto.type === 'LOSS' && dto.quantity > 0) {
      throw new BadRequestException(
        'LOSS movements must have a negative quantity (subtract stock)',
      );
    }

    // Use Prisma interactive transaction for stock update + movement creation
    const result = await this.prisma.$transaction(async (tx) => {
      // Update product stock
      const product = await tx.product.findUnique({
        where: { id: dto.productId },
        select: { stock: true, name: true },
      });

      if (!product) {
        throw new NotFoundException(
          `Product with ID "${dto.productId}" not found`,
        );
      }

      const newStock = Number(product.stock) + dto.quantity;
      if (newStock < 0) {
        throw new BadRequestException(
          `Insufficient stock for "${product.name}". Current: ${product.stock}, change: ${dto.quantity}`,
        );
      }

      await tx.product.update({
        where: { id: dto.productId },
        data: { stock: { increment: dto.quantity } },
      });

      // Create inventory movement
      return tx.inventoryMovement.create({
        data: {
          productId: dto.productId,
          type: dto.type as 'ADJUSTMENT' | 'LOSS',
          quantity: dto.quantity,
          reference: dto.reference,
          notes: dto.notes,
          userId,
        },
        include: {
          product: { select: { id: true, name: true, sku: true } },
          user: { select: { id: true, name: true } },
        },
      });
    });

    return result;
  }
}
