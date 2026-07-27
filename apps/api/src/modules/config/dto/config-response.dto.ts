import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ConfigResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  businessName!: string;

  @ApiPropertyOptional()
  logo?: string | null;

  @ApiProperty()
  taxConfig!: Record<string, unknown>;

  @ApiProperty()
  currency!: Record<string, unknown>;

  @ApiPropertyOptional()
  address?: string | null;

  @ApiPropertyOptional()
  phone?: string | null;

  @ApiPropertyOptional()
  email?: string | null;

  @ApiProperty()
  fiscalData!: Record<string, unknown>;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
