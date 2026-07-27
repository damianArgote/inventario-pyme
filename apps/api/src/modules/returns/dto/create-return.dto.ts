import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsNumber,
  IsEnum,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateReturnItemDto {
  @ApiProperty({ description: 'Product UUID' })
  @IsUUID()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ example: 2 })
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0.0001)
  quantity!: number;
}

export class CreateReturnDto {
  @ApiProperty({
    enum: ['SALE', 'PURCHASE'],
    description: 'Type of the original entity being returned',
  })
  @IsEnum(['SALE', 'PURCHASE'])
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ description: 'UUID of the original sale or purchase' })
  @IsUUID()
  @IsNotEmpty()
  entityId!: string;

  @ApiProperty({ example: 'Defective product received' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiProperty({ type: [CreateReturnItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateReturnItemDto)
  items!: CreateReturnItemDto[];
}
