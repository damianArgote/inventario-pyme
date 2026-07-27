import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SalesRepository } from './repositories/sales.repository.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { UpdateSaleDto } from './dto/update-sale.dto.js';
import { QuerySalesDto } from './dto/query-sales.dto.js';

@Injectable()
export class SalesService {
  constructor(
    private readonly salesRepository: SalesRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: QuerySalesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.clientId) where.clientId = query.clientId;
    if (query.status) where.status = query.status;
    if (query.paymentType) where.paymentType = query.paymentType;

    if (query.startDate || query.endDate) {
      const dateFilter: Record<string, Date> = {};
      if (query.startDate) dateFilter.gte = new Date(query.startDate);
      if (query.endDate) dateFilter.lte = new Date(query.endDate);
      where.date = dateFilter;
    }

    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const [data, total] = await Promise.all([
      this.salesRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.salesRepository.count(where),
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
    const sale = await this.salesRepository.findById(id);
    if (!sale) {
      throw new NotFoundException(`Sale with ID "${id}" not found`);
    }
    return sale;
  }

  async create(dto: CreateSaleDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Sale must have at least one item');
    }

    // Validate credit sale requires clientId
    if (dto.paymentType === 'CREDIT' && !dto.clientId) {
      throw new BadRequestException(
        'Credit sales require a client. Provide clientId.',
      );
    }

    // Calculate total from items (quantity * unitPrice - discount)
    const total = dto.items.reduce((sum, item) => {
      const lineTotal = item.quantity * item.unitPrice;
      return sum + lineTotal - (item.discount ?? 0);
    }, 0);

    return this.salesRepository.create({
      client: dto.clientId ? { connect: { id: dto.clientId } } : undefined,
      reference: dto.reference,
      notes: dto.notes,
      paymentType: dto.paymentType as 'CASH' | 'CREDIT',
      total,
      items: {
        create: dto.items.map((item) => ({
          product: { connect: { id: item.productId } },
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount ?? 0,
          subtotal: item.quantity * item.unitPrice - (item.discount ?? 0),
        })),
      },
    });
  }

  async update(id: string, dto: UpdateSaleDto) {
    const sale = await this.findById(id);

    if (sale.status !== 'DRAFT') {
      throw new BadRequestException('Can only update sales in DRAFT status');
    }

    const updateData: Record<string, unknown> = {};

    if (dto.clientId !== undefined) {
      updateData.client = dto.clientId
        ? { connect: { id: dto.clientId } }
        : { disconnect: true };
    }
    if (dto.reference !== undefined) updateData.reference = dto.reference;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.paymentType !== undefined) updateData.paymentType = dto.paymentType;

    let total: number = Number(sale.total);

    if (dto.items) {
      if (dto.items.length === 0) {
        throw new BadRequestException('Sale must have at least one item');
      }

      // Delete existing items and recreate
      total = dto.items.reduce((sum, item) => {
        const lineTotal = (item.quantity ?? 0) * (item.unitPrice ?? 0);
        return sum + lineTotal - (item.discount ?? 0);
      }, 0);

      await this.prisma.$transaction([
        this.prisma.saleItem.deleteMany({ where: { saleId: id } }),
      ]);

      for (const item of dto.items) {
        await this.prisma.saleItem.create({
          data: {
            saleId: id,
            productId: item.productId!,
            quantity: item.quantity!,
            unitPrice: item.unitPrice ?? 0,
            discount: item.discount ?? 0,
            subtotal:
              (item.unitPrice ?? 0) * (item.quantity ?? 0) -
              (item.discount ?? 0),
          },
        });
      }
    }

    updateData.total = total;

    return this.salesRepository.update(id, updateData);
  }

  async delete(id: string): Promise<void> {
    const sale = await this.findById(id);

    if (sale.status !== 'DRAFT') {
      throw new BadRequestException('Can only delete sales in DRAFT status');
    }

    await this.salesRepository.delete(id);
  }

  async confirm(id: string, userId: string) {
    const sale = await this.findById(id);

    if (sale.status !== 'DRAFT') {
      throw new BadRequestException('Can only confirm sales in DRAFT status');
    }

    if (!sale.items || sale.items.length === 0) {
      throw new BadRequestException('Sale has no items to confirm');
    }

    // Use Prisma interactive transaction for stock + credit mutations
    const confirmed = await this.prisma.$transaction(async (tx) => {
      // Update stock for each item
      for (const item of sale.items!) {
        // Check stock availability
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true },
        });

        if (!product) {
          throw new NotFoundException(
            `Product with ID "${item.productId}" not found`,
          );
        }

        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for product "${item.productId}". Available: ${product.stock}, requested: ${item.quantity}`,
          );
        }

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            type: 'EXPENSE',
            quantity: item.quantity,
            reference: sale.reference ?? `SALE-${id.slice(0, 8)}`,
            notes: `Sale confirmed`,
            userId,
          },
        });
      }

      // Handle credit: update client balance
      if (sale.paymentType === 'CREDIT' && sale.clientId) {
        const client = await tx.client.findUnique({
          where: { id: sale.clientId },
          select: { creditLimit: true, balance: true },
        });

        if (!client) {
          throw new NotFoundException(
            `Client with ID "${sale.clientId}" not found`,
          );
        }

        const newBalance = Number(client.balance) + Number(sale.total);
        if (newBalance > Number(client.creditLimit)) {
          throw new BadRequestException(
            `Credit limit exceeded. Limit: ${client.creditLimit}, current balance: ${client.balance}, new total: ${sale.total}`,
          );
        }

        await tx.client.update({
          where: { id: sale.clientId },
          data: { balance: { increment: sale.total } },
        });
      }

      // Update sale status
      return tx.sale.update({
        where: { id },
        data: { status: 'CONFIRMED' },
      });
    });

    return confirmed;
  }

  async cancel(id: string, userId: string) {
    const sale = await this.findById(id);

    if (sale.status === 'CANCELLED') {
      throw new BadRequestException('Sale is already cancelled');
    }

    if (sale.status === 'CONFIRMED') {
      // Reverse stock changes and credit
      await this.prisma.$transaction(async (tx) => {
        for (const item of sale.items!) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });

          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              type: 'INCOME',
              quantity: item.quantity,
              reference: sale.reference ?? `SALE-CANCEL-${id.slice(0, 8)}`,
              notes: `Sale cancelled — stock reversed`,
              userId,
            },
          });
        }

        // Reverse credit balance
        if (sale.paymentType === 'CREDIT' && sale.clientId) {
          await tx.client.update({
            where: { id: sale.clientId },
            data: { balance: { decrement: sale.total } },
          });
        }

        return tx.sale.update({
          where: { id },
          data: { status: 'CANCELLED' },
        });
      });
    } else {
      // DRAFT — just update status
      await this.salesRepository.update(id, { status: 'CANCELLED' });
    }

    return this.findById(id);
  }
}
