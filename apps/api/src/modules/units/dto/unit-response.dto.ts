import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UnitResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  abbreviation!: string;

  @ApiProperty()
  type!: string;

  @ApiProperty()
  isDefault!: boolean;

  @ApiProperty()
  active!: boolean;

  @ApiProperty()
  createdAt!: Date;
}

export class UnitWithCountResponseDto extends UnitResponseDto {
  @ApiProperty()
  _count?: { products: number };
}
