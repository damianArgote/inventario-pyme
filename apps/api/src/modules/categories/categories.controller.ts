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
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { QueryCategoriesDto } from './dto/query-categories.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { ParseUuidPipe } from '../../common/pipes/parse-uuid.pipe.js';

@ApiTags('Categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @RequirePermissions('categories:read')
  @ApiOperation({ summary: 'List categories (tree or flat, paginated)' })
  findAll(@Query() query: QueryCategoriesDto) {
    if (query.flat) {
      return this.categoriesService.findAll(query);
    }
    return this.categoriesService.findTree({
      search: query.search,
      active: query.active,
    });
  }

  @Get(':id')
  @RequirePermissions('categories:read')
  @ApiOperation({ summary: 'Get category with children' })
  findOne(@Param('id', ParseUuidPipe) id: string) {
    return this.categoriesService.findById(id);
  }

  @Post()
  @RequirePermissions('categories:write')
  @ApiOperation({ summary: 'Create a new category (max 3 levels deep)' })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('categories:write')
  @ApiOperation({ summary: 'Update a category' })
  update(
    @Param('id', ParseUuidPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('categories:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft delete a category (no children/products)' })
  remove(@Param('id', ParseUuidPipe) id: string) {
    return this.categoriesService.delete(id);
  }
}
