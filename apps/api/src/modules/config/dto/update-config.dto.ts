import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength, IsObject } from 'class-validator';

export class UpdateConfigDto {
  @ApiPropertyOptional({ example: 'Mi Empresa S.A.' })
  @IsString()
  @IsOptional()
  @MaxLength(200)
  businessName?: string;

  @ApiPropertyOptional({ example: 'https://logo.example.com/mi-empresa.png' })
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiPropertyOptional({
    example: { rates: [21, 10.5], includedInPrice: false },
  })
  @IsObject()
  @IsOptional()
  taxConfig?: Record<string, unknown>;

  @ApiPropertyOptional({
    example: { code: 'ARS', symbol: '$', name: 'Peso Argentino' },
  })
  @IsObject()
  @IsOptional()
  currency?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 'Av. Corrientes 1234, Buenos Aires' })
  @IsString()
  @IsOptional()
  @MaxLength(300)
  address?: string;

  @ApiPropertyOptional({ example: '+54 11 1234-5678' })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: 'contacto@miempresa.com' })
  @IsString()
  @IsOptional()
  @MaxLength(200)
  email?: string;

  @ApiPropertyOptional({
    example: { taxId: '30-71234567-9', registration: 'IGJ', taxType: 'IVA' },
  })
  @IsObject()
  @IsOptional()
  fiscalData?: Record<string, unknown>;
}
