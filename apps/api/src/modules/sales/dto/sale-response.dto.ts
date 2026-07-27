import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SaleClientResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional() taxId?: string | null;
}

export class SaleItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() productId!: string;
  @ApiProperty() quantity!: number;
  @ApiProperty() unitPrice!: number;
  @ApiProperty() discount!: number;
  @ApiProperty() subtotal!: number;
}

export class SaleResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() date!: Date;
  @ApiPropertyOptional() clientId?: string | null;
  @ApiPropertyOptional() reference?: string | null;
  @ApiPropertyOptional() notes?: string | null;
  @ApiProperty() status!: string;
  @ApiProperty() paymentType!: string;
  @ApiProperty() total!: number;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;

  @ApiPropertyOptional({ type: SaleClientResponseDto })
  client?: SaleClientResponseDto | null;

  @ApiPropertyOptional({ type: [SaleItemResponseDto] })
  items?: SaleItemResponseDto[];
}

export class PaginatedSalesResponseDto {
  @ApiProperty({ type: [SaleResponseDto] })
  data!: SaleResponseDto[];

  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() totalPages!: number;
}
