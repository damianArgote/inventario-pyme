import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsIn,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';

export class QueryReportsDto {
  @ApiPropertyOptional({ description: 'Start date (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Group results by period or entity',
    enum: [
      'day',
      'week',
      'month',
      'product',
      'client',
      'supplier',
      'category',
      'brand',
    ],
  })
  @IsString()
  @IsOptional()
  @IsIn([
    'day',
    'week',
    'month',
    'product',
    'client',
    'supplier',
    'category',
    'brand',
  ])
  groupBy?: string;
}

export class QueryMovementsDto extends QueryReportsDto {
  @ApiPropertyOptional({
    description: 'Filter by movement type',
    enum: ['INCOME', 'EXPENSE', 'ADJUSTMENT', 'LOSS', 'RETURN'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['INCOME', 'EXPENSE', 'ADJUSTMENT', 'LOSS', 'RETURN'])
  type?: string;

  @ApiPropertyOptional({ description: 'Filter by product UUID' })
  @IsUUID()
  @IsOptional()
  productId?: string;
}

export class QueryTopProductsDto {
  @ApiPropertyOptional({ description: 'Start date (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}

export class ExportQueryDto {
  @ApiPropertyOptional({ description: 'Export format', enum: ['pdf', 'excel'] })
  @IsString()
  @IsOptional()
  @IsIn(['pdf', 'excel'])
  format?: string;

  @ApiPropertyOptional({ description: 'Start date (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Group results',
    enum: ['day', 'week', 'month', 'product', 'client', 'supplier'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['day', 'week', 'month', 'product', 'client', 'supplier'])
  groupBy?: string;
}
