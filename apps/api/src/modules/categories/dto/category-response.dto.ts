import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional()
  description?: string | null;

  @ApiPropertyOptional()
  parentId?: string | null;

  @ApiProperty()
  active!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class CategoryTreeResponseDto extends CategoryResponseDto {
  @ApiPropertyOptional({ type: [CategoryTreeResponseDto] })
  children?: CategoryTreeResponseDto[];

  @ApiPropertyOptional()
  _count?: { products: number };
}
