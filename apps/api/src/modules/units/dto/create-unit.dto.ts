import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEnum,
  MaxLength,
} from 'class-validator';

export enum UnitType {
  WEIGHT = 'WEIGHT',
  VOLUME = 'VOLUME',
  LENGTH = 'LENGTH',
  UNIT = 'UNIT',
  CUSTOM = 'CUSTOM',
}

export class CreateUnitDto {
  @ApiProperty({ example: 'kilogramo' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name!: string;

  @ApiProperty({ example: 'kg' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  abbreviation!: string;

  @ApiProperty({ enum: UnitType, example: UnitType.WEIGHT })
  @IsEnum(UnitType)
  type!: UnitType;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
