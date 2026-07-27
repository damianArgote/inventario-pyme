import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReturnsService } from './returns.service.js';
import { CreateReturnDto } from './dto/create-return.dto.js';
import { QueryReturnsDto } from './dto/query-returns.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ParseUuidPipe } from '../../common/pipes/parse-uuid.pipe.js';

@ApiTags('Returns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('returns')
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Get()
  @RequirePermissions('returns:read')
  @ApiOperation({ summary: 'List returns (filterable by entityType, date)' })
  findAll(@Query() query: QueryReturnsDto) {
    return this.returnsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('returns:read')
  @ApiOperation({ summary: 'Get return with items' })
  findOne(@Param('id', ParseUuidPipe) id: string) {
    return this.returnsService.findById(id);
  }

  @Post()
  @RequirePermissions('returns:write')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a return (for SALE or PURCHASE)' })
  create(@Body() dto: CreateReturnDto, @CurrentUser('id') userId: string) {
    return this.returnsService.create(dto, userId);
  }
}
