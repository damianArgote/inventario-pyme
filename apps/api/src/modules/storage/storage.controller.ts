import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { StorageService } from './storage.service.js';
import {
  CreatePresignedUrlDto,
  PresignedUrlResponseDto,
} from './dto/presigned-url.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';

@ApiTags('Storage')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('presigned-url')
  @RequirePermissions('storage:write')
  @ApiOperation({
    summary: 'Generate a presigned URL for uploading a file to R2',
  })
  createPresignedUrl(
    @Body() dto: CreatePresignedUrlDto,
  ): Promise<PresignedUrlResponseDto> {
    return this.storageService.generatePutUrl(dto.key, dto.contentType);
  }

  @Get('presigned-url/:key(*)')
  @RequirePermissions('storage:read')
  @ApiOperation({
    summary: 'Generate a presigned URL for downloading a file from R2',
  })
  getPresignedUrl(@Param('key') key: string): Promise<PresignedUrlResponseDto> {
    return this.storageService.generateGetUrl(key);
  }
}
