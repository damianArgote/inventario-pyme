import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ClientResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional()
  email?: string | null;

  @ApiPropertyOptional()
  phone?: string | null;

  @ApiPropertyOptional()
  address?: string | null;

  @ApiPropertyOptional()
  city?: string | null;

  @ApiPropertyOptional()
  taxId?: string | null;

  @ApiProperty()
  creditLimit!: number;

  @ApiProperty()
  balance!: number;

  @ApiPropertyOptional()
  notes?: string | null;

  @ApiProperty()
  active!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class ClientWithSalesResponseDto extends ClientResponseDto {
  @ApiProperty()
  _count?: { sales: number };

  @ApiProperty()
  salesTotal?: number;
}
