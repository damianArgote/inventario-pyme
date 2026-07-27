import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuditUserDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  email!: string;
}

export class AuditResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  entity!: string;

  @ApiProperty()
  entityId!: string;

  @ApiProperty({ enum: ['CREATE', 'UPDATE', 'DELETE'] })
  action!: string;

  @ApiProperty()
  userId!: string;

  @ApiPropertyOptional()
  before?: Record<string, unknown> | null;

  @ApiPropertyOptional()
  after?: Record<string, unknown> | null;

  @ApiProperty()
  timestamp!: Date;

  @ApiPropertyOptional()
  user?: AuditUserDto;
}
