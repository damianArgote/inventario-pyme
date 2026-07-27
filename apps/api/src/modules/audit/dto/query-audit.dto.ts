import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsInt,
  Min,
  Max,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class QueryAuditDto {
  @ApiPropertyOptional({ default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number;

  @ApiPropertyOptional({ example: 'products' })
  @IsString()
  @IsOptional()
  entity?: string;

  @ApiPropertyOptional({ example: 'a1b2c3d4-...' })
  @IsString()
  @IsOptional()
  entityId?: string;

  @ApiPropertyOptional({ example: 'u1b2c3d4-...' })
  @IsString()
  @IsOptional()
  userId?: string;

  @ApiPropertyOptional({ enum: ['CREATE', 'UPDATE', 'DELETE'] })
  @IsEnum(['CREATE', 'UPDATE', 'DELETE'] as const)
  @IsOptional()
  action?: 'CREATE' | 'UPDATE' | 'DELETE';

  @ApiPropertyOptional({ example: '2025-01-01T00:00:00.000Z' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ example: '2025-12-31T23:59:59.999Z' })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}
