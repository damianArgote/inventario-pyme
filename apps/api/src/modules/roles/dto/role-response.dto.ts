import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RoleResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional()
  description?: string | null;

  @ApiProperty({ type: [String] })
  permissions!: string[];

  @ApiProperty()
  isDefault!: boolean;

  @ApiProperty()
  createdAt!: Date;
}
