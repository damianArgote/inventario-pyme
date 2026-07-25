import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma, Product } from '@prisma/client';

const PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true } },
  brand: { select: { id: true, name: true } },
  supplier: { select: { id: true, name: true } },
  unit: { select: { id: true, name: true, abbreviation: true } },
  images: { orderBy: { sort: 'asc' as const } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof PRODUCT_INCLUDE;
}>;

@Injectable()
export class ProductsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ProductWhereInput;
    orderBy?: Prisma.ProductOrderByWithRelationInput;
  }): Promise<ProductWithRelations[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.product.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { createdAt: 'desc' },
      include: PRODUCT_INCLUDE,
    });
  }

  async count(where?: Prisma.ProductWhereInput): Promise<number> {
    return this.prisma.product.count({ where });
  }

  async findById(id: string): Promise<ProductWithRelations | null> {
    return this.prisma.product.findUnique({
      where: { id },
      include: PRODUCT_INCLUDE,
    });
  }

  async findBySku(sku: string): Promise<Product | null> {
    return this.prisma.product.findUnique({ where: { sku } });
  }

  async findByBarcode(barcode: string): Promise<ProductWithRelations | null> {
    return this.prisma.product.findUnique({
      where: { barcode },
      include: PRODUCT_INCLUDE,
    });
  }

  async findLowStock(): Promise<ProductWithRelations[]> {
    const lowStockProducts = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM products
      WHERE active = true
        AND "deletedAt" IS NULL
        AND stock <= "minStock"
      ORDER BY stock ASC
    `;

    if (lowStockProducts.length === 0) return [];

    const ids = lowStockProducts.map((p) => p.id);
    return this.prisma.product.findMany({
      where: { id: { in: ids } },
      include: PRODUCT_INCLUDE,
      orderBy: { stock: 'asc' },
    });
  }

  async create(data: Prisma.ProductCreateInput): Promise<ProductWithRelations> {
    return this.prisma.product.create({
      data,
      include: PRODUCT_INCLUDE,
    });
  }

  async update(
    id: string,
    data: Prisma.ProductUpdateInput,
  ): Promise<ProductWithRelations> {
    return this.prisma.product.update({
      where: { id },
      data,
      include: PRODUCT_INCLUDE,
    });
  }

  async softDelete(id: string): Promise<ProductWithRelations> {
    return this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date(), active: false },
      include: PRODUCT_INCLUDE,
    });
  }

  async hasPendingPurchases(id: string): Promise<boolean> {
    const count = await this.prisma.purchaseItem.count({
      where: {
        productId: id,
        purchase: { status: { not: 'CANCELLED' } },
      },
    });
    return count > 0;
  }

  async hasPendingSales(id: string): Promise<boolean> {
    const count = await this.prisma.saleItem.count({
      where: {
        productId: id,
        sale: { status: { not: 'CANCELLED' } },
      },
    });
    return count > 0;
  }

  async findLastSku(): Promise<string | null> {
    const last = await this.prisma.product.findFirst({
      where: { sku: { startsWith: 'PROD-' } },
      orderBy: { sku: 'desc' },
      select: { sku: true },
    });
    return last?.sku ?? null;
  }

  // ─── Image operations ──────────────────────────────────

  async addImage(data: {
    productId: string;
    url: string;
    alt?: string;
    sort: number;
  }) {
    return this.prisma.productImage.create({
      data: {
        productId: data.productId,
        url: data.url,
        alt: data.alt,
        sort: data.sort,
      },
    });
  }

  async findProductImages(productId: string) {
    return this.prisma.productImage.findMany({
      where: { productId },
      orderBy: { sort: 'asc' },
    });
  }

  async deleteImage(imageId: string) {
    return this.prisma.productImage.delete({ where: { id: imageId } });
  }

  async reorderImages(updates: { id: string; sort: number }[]): Promise<void> {
    await this.prisma.$transaction(
      updates.map((u) =>
        this.prisma.productImage.update({
          where: { id: u.id },
          data: { sort: u.sort },
        }),
      ),
    );
  }
}
