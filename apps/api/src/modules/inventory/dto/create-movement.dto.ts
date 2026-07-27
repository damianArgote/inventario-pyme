import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsNumber,
  IsEnum,
  MaxLength,
} from 'class-validator';

export class CreateMovementDto {
  @ApiProperty({ description: 'Product UUID' })
  @IsUUID()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({
    enum: ['ADJUSTMENT', 'LOSS'],
    description:
      'Movement type — INCOME and EXPENSE are created automatically by Purchases/Sales',
  })
  @IsEnum(['ADJUSTMENT', 'LOSS'])
  @IsNotEmpty()
  type!: string;

  @ApiProperty({
    example: -5,
    description:
      'Quantity change. Positive = add stock, negative = subtract. LOSS should always be negative.',
  })
  @IsNumber({ maxDecimalPlaces: 4 })
  quantity!: number;

  @ApiPropertyOptional({ example: 'ADJ-2026-001' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  reference?: string;

  @ApiPropertyOptional({ example: 'Damaged goods write-off' })
  @IsString()
  @IsOptional()
  notes?: string;
}
