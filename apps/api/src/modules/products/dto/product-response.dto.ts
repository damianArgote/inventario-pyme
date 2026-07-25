import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProductImageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() url!: string;
  @ApiPropertyOptional() alt?: string | null;
  @ApiProperty() sort!: number;
  @ApiProperty() createdAt!: Date;
}

export class ProductCategoryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}

export class ProductBrandResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}

export class ProductSupplierResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}

export class ProductUnitResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() abbreviation!: string;
}

export class ProductResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional() description?: string | null;
  @ApiProperty() sku!: string;
  @ApiPropertyOptional() barcode?: string | null;
  @ApiProperty() categoryId!: string;
  @ApiPropertyOptional() brandId?: string | null;
  @ApiPropertyOptional() supplierId?: string | null;
  @ApiPropertyOptional() unitId?: string | null;
  @ApiProperty() cost!: number;
  @ApiProperty() price!: number;
  @ApiProperty() stock!: number;
  @ApiProperty() minStock!: number;
  @ApiPropertyOptional() image?: string | null;
  @ApiProperty() active!: boolean;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;

  @ApiPropertyOptional({ type: ProductCategoryResponseDto })
  category?: ProductCategoryResponseDto;

  @ApiPropertyOptional({ type: ProductBrandResponseDto })
  brand?: ProductBrandResponseDto | null;

  @ApiPropertyOptional({ type: ProductSupplierResponseDto })
  supplier?: ProductSupplierResponseDto | null;

  @ApiPropertyOptional({ type: ProductUnitResponseDto })
  unit?: ProductUnitResponseDto | null;

  @ApiPropertyOptional({ type: [ProductImageResponseDto] })
  images?: ProductImageResponseDto[];
}

export class PaginatedProductsResponseDto {
  @ApiProperty({ type: [ProductResponseDto] })
  data!: ProductResponseDto[];

  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() totalPages!: number;
}
