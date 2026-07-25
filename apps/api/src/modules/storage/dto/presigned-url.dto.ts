import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  MaxLength,
} from 'class-validator';

export class CreatePresignedUrlDto {
  @ApiProperty({ example: 'products/abc-123/image.jpg' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  key!: string;

  @ApiPropertyOptional({
    example: 'image/jpeg',
    description: 'MIME type of the file to upload',
  })
  @IsString()
  @IsOptional()
  contentType?: string;

  @ApiPropertyOptional({
    example: 'put',
    enum: ['put', 'get'],
    default: 'put',
    description: 'Type of presigned URL to generate',
  })
  @IsString()
  @IsIn(['put', 'get'])
  @IsOptional()
  operation?: 'put' | 'get';
}

export class PresignedUrlResponseDto {
  @ApiProperty({ description: 'Presigned URL for the operation' })
  url!: string;

  @ApiProperty({ description: 'Object key in R2 storage' })
  key!: string;

  @ApiProperty({ description: 'URL expiration time (ISO 8601)' })
  expiresAt!: string;
}
