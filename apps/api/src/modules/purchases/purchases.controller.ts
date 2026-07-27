import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PurchasesService } from './purchases.service.js';
import { CreatePurchaseDto } from './dto/create-purchase.dto.js';
import { UpdatePurchaseDto } from './dto/update-purchase.dto.js';
import { QueryPurchasesDto } from './dto/query-purchases.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ParseUuidPipe } from '../../common/pipes/parse-uuid.pipe.js';

@ApiTags('Purchases')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Get()
  @RequirePermissions('purchases:read')
  @ApiOperation({
    summary: 'List purchases (paginated, filterable by supplier/date/status)',
  })
  findAll(@Query() query: QueryPurchasesDto) {
    return this.purchasesService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('purchases:read')
  @ApiOperation({ summary: 'Get purchase with items and supplier' })
  findOne(@Param('id', ParseUuidPipe) id: string) {
    return this.purchasesService.findById(id);
  }

  @Post()
  @RequirePermissions('purchases:write')
  @ApiOperation({ summary: 'Create a purchase (status: DRAFT)' })
  create(@Body() dto: CreatePurchaseDto) {
    return this.purchasesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('purchases:write')
  @ApiOperation({ summary: 'Update a purchase (only if DRAFT)' })
  update(
    @Param('id', ParseUuidPipe) id: string,
    @Body() dto: UpdatePurchaseDto,
  ) {
    return this.purchasesService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('purchases:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel/delete a purchase (only if DRAFT)' })
  remove(@Param('id', ParseUuidPipe) id: string) {
    return this.purchasesService.delete(id);
  }

  @Post(':id/confirm')
  @RequirePermissions('purchases:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Confirm purchase — updates stock and creates inventory movements',
  })
  confirm(
    @Param('id', ParseUuidPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.purchasesService.confirm(id, userId);
  }

  @Post(':id/cancel')
  @RequirePermissions('purchases:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel purchase — reverses stock if previously confirmed',
  })
  cancel(
    @Param('id', ParseUuidPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.purchasesService.cancel(id, userId);
  }
}
