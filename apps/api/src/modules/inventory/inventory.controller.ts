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
import { InventoryService } from './inventory.service.js';
import { CreateMovementDto } from './dto/create-movement.dto.js';
import { QueryMovementsDto } from './dto/query-movements.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ParseUuidPipe } from '../../common/pipes/parse-uuid.pipe.js';

@ApiTags('Inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @RequirePermissions('inventory:read')
  @ApiOperation({
    summary:
      'List inventory movements (paginated, filterable by product/type/date/user)',
  })
  findAll(@Query() query: QueryMovementsDto) {
    return this.inventoryService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('inventory:read')
  @ApiOperation({ summary: 'Get movement detail' })
  findOne(@Param('id', ParseUuidPipe) id: string) {
    return this.inventoryService.findById(id);
  }

  @Post()
  @RequirePermissions('inventory:write')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create manual movement (ADJUSTMENT or LOSS)' })
  create(@Body() dto: CreateMovementDto, @CurrentUser('id') userId: string) {
    return this.inventoryService.create(dto, userId);
  }
}
