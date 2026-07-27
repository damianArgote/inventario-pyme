import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PurchaseSupplierResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}

export class PurchaseItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() productId!: string;
  @ApiProperty() quantity!: number;
  @ApiProperty() unitCost!: number;
  @ApiProperty() subtotal!: number;
}

export class PurchaseResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() date!: Date;
  @ApiProperty() supplierId!: string;
  @ApiPropertyOptional() reference?: string | null;
  @ApiPropertyOptional() notes?: string | null;
  @ApiProperty() status!: string;
  @ApiProperty() total!: number;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;

  @ApiPropertyOptional({ type: PurchaseSupplierResponseDto })
  supplier?: PurchaseSupplierResponseDto;

  @ApiPropertyOptional({ type: [PurchaseItemResponseDto] })
  items?: PurchaseItemResponseDto[];
}

export class PaginatedPurchasesResponseDto {
  @ApiProperty({ type: [PurchaseResponseDto] })
  data!: PurchaseResponseDto[];

  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() totalPages!: number;
}
