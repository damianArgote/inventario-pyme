import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ReturnsRepository } from './repositories/returns.repository.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateReturnDto } from './dto/create-return.dto.js';
import { QueryReturnsDto } from './dto/query-returns.dto.js';

@Injectable()
export class ReturnsService {
  constructor(
    private readonly returnsRepository: ReturnsRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: QueryReturnsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.entityType) where.entityType = query.entityType;

    if (query.startDate || query.endDate) {
      const dateFilter: Record<string, Date> = {};
      if (query.startDate) dateFilter.gte = new Date(query.startDate);
      if (query.endDate) dateFilter.lte = new Date(query.endDate);
      where.date = dateFilter;
    }

    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const [data, total] = await Promise.all([
      this.returnsRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.returnsRepository.count(where),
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
    const returnRecord = await this.returnsRepository.findById(id);
    if (!returnRecord) {
      throw new NotFoundException(`Return with ID "${id}" not found`);
    }
    return returnRecord;
  }

  async create(dto: CreateReturnDto, userId: string) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Return must have at least one item');
    }

    // Validate that the original entity exists and was CONFIRMED
    if (dto.entityType === 'SALE') {
      const sale = await this.prisma.sale.findUnique({
        where: { id: dto.entityId },
        select: { status: true },
      });
      if (!sale) {
        throw new NotFoundException(`Sale with ID "${dto.entityId}" not found`);
      }
      if (sale.status !== 'CONFIRMED') {
        throw new BadRequestException(
          'Can only return items from CONFIRMED sales',
        );
      }
    } else {
      const purchase = await this.prisma.purchase.findUnique({
        where: { id: dto.entityId },
        select: { status: true },
      });
      if (!purchase) {
        throw new NotFoundException(
          `Purchase with ID "${dto.entityId}" not found`,
        );
      }
      if (purchase.status !== 'CONFIRMED') {
        throw new BadRequestException(
          'Can only return items from CONFIRMED purchases',
        );
      }
    }

    // Use Prisma interactive transaction for stock + return creation
    const result = await this.prisma.$transaction(async (tx) => {
      // Create the return record
      const returnRecord = await tx.return.create({
        data: {
          entityType: dto.entityType as 'SALE' | 'PURCHASE',
          entityId: dto.entityId,
          reason: dto.reason,
          items: {
            create: dto.items.map((item) => ({
              product: { connect: { id: item.productId } },
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // Update stock and create inventory movements for each item
      for (const item of dto.items) {
        if (dto.entityType === 'SALE') {
          // Sale return: stock goes back in (add)
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        } else {
          // Purchase return: stock goes out (subtract)
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            type: 'RETURN',
            quantity:
              dto.entityType === 'SALE' ? item.quantity : -item.quantity,
            reference: `RETURN-${returnRecord.id.slice(0, 8)}`,
            notes: `${dto.entityType} return — ${dto.reason}`,
            userId,
          },
        });
      }

      return returnRecord;
    });

    return result;
  }
}
