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
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { ParseUuidPipe } from '../../common/pipes/parse-uuid.pipe.js';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @RequirePermissions('products:read')
  @ApiOperation({
    summary: 'List products (paginated, searchable, filterable)',
  })
  findAll(@Query() query: QueryProductsDto) {
    return this.productsService.findAll(query);
  }

  @Get('low-stock')
  @RequirePermissions('products:read')
  @ApiOperation({ summary: 'List products below minStock threshold' })
  findLowStock() {
    return this.productsService.findLowStock();
  }

  @Get('barcode/:barcode')
  @RequirePermissions('products:read')
  @ApiOperation({ summary: 'Find product by barcode (scanner)' })
  findByBarcode(@Param('barcode') barcode: string) {
    return this.productsService.findByBarcode(barcode);
  }

  @Get(':id')
  @RequirePermissions('products:read')
  @ApiOperation({ summary: 'Get product with related entities' })
  findOne(@Param('id', ParseUuidPipe) id: string) {
    return this.productsService.findById(id);
  }

  @Post()
  @RequirePermissions('products:write')
  @ApiOperation({
    summary: 'Create a product (auto-generates SKU if not provided)',
  })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('products:write')
  @ApiOperation({ summary: 'Update a product' })
  update(
    @Param('id', ParseUuidPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('products:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Soft delete a product (blocked if pending purchases/sales)',
  })
  remove(@Param('id', ParseUuidPipe) id: string) {
    return this.productsService.delete(id);
  }

  // ─── Image endpoints ──────────────────────────────────

  @Post(':id/images')
  @RequirePermissions('products:write')
  @ApiOperation({ summary: 'Add an image to a product' })
  addImage(
    @Param('id', ParseUuidPipe) id: string,
    @Body() body: { url: string; alt?: string; sort?: number },
  ) {
    return this.productsService.addImage(id, body);
  }

  @Delete(':id/images/:imageId')
  @RequirePermissions('products:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove an image from a product' })
  removeImage(
    @Param('id', ParseUuidPipe) id: string,
    @Param('imageId', ParseUuidPipe) imageId: string,
  ) {
    return this.productsService.removeImage(id, imageId);
  }

  @Patch(':id/images/reorder')
  @RequirePermissions('products:write')
  @ApiOperation({ summary: 'Reorder product images' })
  reorderImages(
    @Param('id', ParseUuidPipe) id: string,
    @Body() body: { updates: { id: string; sort: number }[] },
  ) {
    return this.productsService.reorderImages(id, body.updates);
  }
}
