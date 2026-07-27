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
import { SalesService } from './sales.service.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { UpdateSaleDto } from './dto/update-sale.dto.js';
import { QuerySalesDto } from './dto/query-sales.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ParseUuidPipe } from '../../common/pipes/parse-uuid.pipe.js';

@ApiTags('Sales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @RequirePermissions('sales:read')
  @ApiOperation({
    summary:
      'List sales (paginated, filterable by client/date/status/paymentType)',
  })
  findAll(@Query() query: QuerySalesDto) {
    return this.salesService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('sales:read')
  @ApiOperation({ summary: 'Get sale with items and client' })
  findOne(@Param('id', ParseUuidPipe) id: string) {
    return this.salesService.findById(id);
  }

  @Post()
  @RequirePermissions('sales:write')
  @ApiOperation({ summary: 'Create a sale (status: DRAFT)' })
  create(@Body() dto: CreateSaleDto) {
    return this.salesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('sales:write')
  @ApiOperation({ summary: 'Update a sale (only if DRAFT)' })
  update(@Param('id', ParseUuidPipe) id: string, @Body() dto: UpdateSaleDto) {
    return this.salesService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('sales:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel/delete a sale (only if DRAFT)' })
  remove(@Param('id', ParseUuidPipe) id: string) {
    return this.salesService.delete(id);
  }

  @Post(':id/confirm')
  @RequirePermissions('sales:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Confirm sale — updates stock, checks credit limit, and creates inventory movements',
  })
  confirm(
    @Param('id', ParseUuidPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.salesService.confirm(id, userId);
  }

  @Post(':id/cancel')
  @RequirePermissions('sales:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel sale — reverses stock and credit if previously confirmed',
  })
  cancel(
    @Param('id', ParseUuidPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.salesService.cancel(id, userId);
  }
}
