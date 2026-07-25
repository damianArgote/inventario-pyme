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
import { UnitsService } from './units.service.js';
import { CreateUnitDto } from './dto/create-unit.dto.js';
import { UpdateUnitDto } from './dto/update-unit.dto.js';
import { QueryUnitsDto } from './dto/query-units.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { ParseUuidPipe } from '../../common/pipes/parse-uuid.pipe.js';

@ApiTags('Units')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('units')
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Get()
  @RequirePermissions('units:read')
  @ApiOperation({ summary: 'List units (filterable by type)' })
  findAll(@Query() query: QueryUnitsDto) {
    return this.unitsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('units:read')
  @ApiOperation({ summary: 'Get unit with product count' })
  findOne(@Param('id', ParseUuidPipe) id: string) {
    return this.unitsService.findById(id);
  }

  @Post()
  @RequirePermissions('units:write')
  @ApiOperation({ summary: 'Create a custom unit' })
  create(@Body() dto: CreateUnitDto) {
    return this.unitsService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('units:write')
  @ApiOperation({ summary: 'Update a unit' })
  update(@Param('id', ParseUuidPipe) id: string, @Body() dto: UpdateUnitDto) {
    return this.unitsService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('units:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a unit (not in use by products)' })
  remove(@Param('id', ParseUuidPipe) id: string) {
    return this.unitsService.delete(id);
  }
}
