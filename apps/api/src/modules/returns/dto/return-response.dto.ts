import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReturnItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() productId!: string;
  @ApiProperty() quantity!: number;
}

export class ReturnResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() entityType!: string;
  @ApiProperty() entityId!: string;
  @ApiProperty() reason!: string;
  @ApiProperty() date!: Date;
  @ApiProperty() createdAt!: Date;

  @ApiPropertyOptional({ type: [ReturnItemResponseDto] })
  items?: ReturnItemResponseDto[];
}

export class PaginatedReturnsResponseDto {
  @ApiProperty({ type: [ReturnResponseDto] })
  data!: ReturnResponseDto[];

  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() totalPages!: number;
}
