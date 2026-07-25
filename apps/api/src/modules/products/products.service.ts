import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ProductsRepository } from './repositories/products.repository.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async findAll(query: QueryProductsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { sku: { contains: query.search, mode: 'insensitive' } },
        { barcode: { contains: query.search } },
      ];
    }

    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.brandId) where.brandId = query.brandId;
    if (query.supplierId) where.supplierId = query.supplierId;
    if (query.unitId) where.unitId = query.unitId;
    if (query.active !== undefined) where.active = query.active;

    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const [data, total] = await Promise.all([
      this.productsRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.productsRepository.count(where),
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
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async findByBarcode(barcode: string) {
    const product = await this.productsRepository.findByBarcode(barcode);
    if (!product) {
      throw new NotFoundException(
        `Product with barcode "${barcode}" not found`,
      );
    }
    return product;
  }

  async findLowStock() {
    return this.productsRepository.findLowStock();
  }

  async create(dto: CreateProductDto) {
    // Validate SKU uniqueness
    const sku = dto.sku ?? (await this.generateSku());
    const existingSku = await this.productsRepository.findBySku(sku);
    if (existingSku) {
      throw new ConflictException(`Product with SKU "${sku}" already exists`);
    }

    // Validate barcode uniqueness
    if (dto.barcode) {
      const existing = await this.productsRepository.findByBarcode(dto.barcode);
      if (existing) {
        throw new ConflictException(
          `Product with barcode "${dto.barcode}" already exists`,
        );
      }
    }

    // Business rule: price should be >= cost (warning, not blocking)
    if (dto.price < dto.cost) {
      // We still create — this is a warning, not a block
    }

    // Build images with sort order
    const images = dto.images?.map((img, index) => ({
      url: img.url,
      alt: img.alt,
      sort: img.sort ?? index,
    }));

    return this.productsRepository.create({
      name: dto.name,
      description: dto.description,
      sku,
      barcode: dto.barcode,
      cost: dto.cost,
      price: dto.price,
      minStock: dto.minStock ?? 0,
      category: { connect: { id: dto.categoryId } },
      ...(dto.brandId ? { brand: { connect: { id: dto.brandId } } } : {}),
      ...(dto.supplierId
        ? { supplier: { connect: { id: dto.supplierId } } }
        : {}),
      ...(dto.unitId ? { unit: { connect: { id: dto.unitId } } } : {}),
      ...(images && images.length > 0
        ? {
            images: {
              create: images,
            },
          }
        : {}),
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findById(id);

    // Validate barcode uniqueness if changing
    if (dto.barcode) {
      const existing = await this.productsRepository.findByBarcode(dto.barcode);
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Product with barcode "${dto.barcode}" already exists`,
        );
      }
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.barcode !== undefined) data.barcode = dto.barcode;
    if (dto.cost !== undefined) data.cost = dto.cost;
    if (dto.price !== undefined) data.price = dto.price;
    if (dto.minStock !== undefined) data.minStock = dto.minStock;

    // Handle relation updates
    if (dto.categoryId !== undefined) {
      data.category = { connect: { id: dto.categoryId } };
    }
    if (dto.brandId !== undefined) {
      data.brand = dto.brandId
        ? { connect: { id: dto.brandId } }
        : { disconnect: true };
    }
    if (dto.supplierId !== undefined) {
      data.supplier = dto.supplierId
        ? { connect: { id: dto.supplierId } }
        : { disconnect: true };
    }
    if (dto.unitId !== undefined) {
      data.unit = dto.unitId
        ? { connect: { id: dto.unitId } }
        : { disconnect: true };
    }

    return this.productsRepository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);

    const hasPendingPurchases =
      await this.productsRepository.hasPendingPurchases(id);
    if (hasPendingPurchases) {
      throw new BadRequestException(
        'Cannot delete product with pending purchases. Cancel or complete them first.',
      );
    }

    const hasPendingSales = await this.productsRepository.hasPendingSales(id);
    if (hasPendingSales) {
      throw new BadRequestException(
        'Cannot delete product with pending sales. Cancel or complete them first.',
      );
    }

    await this.productsRepository.softDelete(id);
  }

  // ─── Image operations ──────────────────────────────────

  async addImage(
    productId: string,
    data: { url: string; alt?: string; sort?: number },
  ) {
    await this.findById(productId);

    const images = await this.productsRepository.findProductImages(productId);
    const maxSort =
      images.length > 0 ? Math.max(...images.map((img) => img.sort)) : -1;

    return this.productsRepository.addImage({
      productId,
      url: data.url,
      alt: data.alt,
      sort: data.sort ?? maxSort + 1,
    });
  }

  async removeImage(productId: string, imageId: string): Promise<void> {
    await this.findById(productId);
    await this.productsRepository.deleteImage(imageId);
  }

  async reorderImages(
    productId: string,
    updates: { id: string; sort: number }[],
  ): Promise<void> {
    await this.findById(productId);
    await this.productsRepository.reorderImages(updates);
  }

  // ─── Private helpers ───────────────────────────────────

  private async generateSku(): Promise<string> {
    const lastSku = await this.productsRepository.findLastSku();
    if (!lastSku) {
      return 'PROD-00001';
    }
    const lastNumber = parseInt(lastSku.replace('PROD-', ''), 10);
    const nextNumber = lastNumber + 1;
    return `PROD-${String(nextNumber).padStart(5, '0')}`;
  }
}
