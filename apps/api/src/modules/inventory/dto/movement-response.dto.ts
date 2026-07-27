import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MovementProductResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() sku!: string;
}

export class MovementUserResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}

export class MovementResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() productId!: string;
  @ApiProperty() type!: string;
  @ApiProperty() quantity!: number;
  @ApiPropertyOptional() reference?: string | null;
  @ApiPropertyOptional() notes?: string | null;
  @ApiProperty() userId!: string;
  @ApiProperty() date!: Date;

  @ApiPropertyOptional({ type: MovementProductResponseDto })
  product?: MovementProductResponseDto;

  @ApiPropertyOptional({ type: MovementUserResponseDto })
  user?: MovementUserResponseDto;
}

export class PaginatedMovementsResponseDto {
  @ApiProperty({ type: [MovementResponseDto] })
  data!: MovementResponseDto[];

  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() totalPages!: number;
}
