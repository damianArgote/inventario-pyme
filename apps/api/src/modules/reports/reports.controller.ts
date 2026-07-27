import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiProduces,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ReportsService } from './reports.service.js';
import {
  QueryReportsDto,
  QueryMovementsDto,
  QueryTopProductsDto,
  ExportQueryDto,
} from './dto/query-reports.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  // ─── Data Endpoints ───────────────────────────────────

  @Get('sales')
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Sales report (by period, product, or client)' })
  getSalesReport(@Query() query: QueryReportsDto) {
    return this.reportsService.getSalesReport(query);
  }

  @Get('purchases')
  @RequirePermissions('reports:read')
  @ApiOperation({
    summary: 'Purchases report (by period, product, or supplier)',
  })
  getPurchasesReport(@Query() query: QueryReportsDto) {
    return this.reportsService.getPurchasesReport(query);
  }

  @Get('profit')
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Profit/loss report (revenue, cost, margin)' })
  getProfitReport(@Query() query: QueryReportsDto) {
    return this.reportsService.getProfitReport(query);
  }

  @Get('stock-valuation')
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Current stock valuation (quantity × cost)' })
  @ApiQuery({ name: 'groupBy', required: false, enum: ['category', 'brand'] })
  getStockValuation(@Query('groupBy') groupBy?: string) {
    return this.reportsService.getStockValuation(groupBy);
  }

  @Get('movements')
  @RequirePermissions('reports:read')
  @ApiOperation({
    summary: 'Movement history report (filterable by type, product, date)',
  })
  getMovementsReport(@Query() query: QueryMovementsDto) {
    return this.reportsService.getMovementsReport(query);
  }

  @Get('top-products')
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Most sold products' })
  getTopProducts(@Query() query: QueryTopProductsDto) {
    return this.reportsService.getTopProducts(query);
  }

  @Get('least-products')
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Least sold products' })
  getLeastProducts(@Query() query: QueryTopProductsDto) {
    return this.reportsService.getLeastProducts(query);
  }

  // ─── Export Endpoints ─────────────────────────────────

  @Get('sales/export')
  @RequirePermissions('reports:export')
  @ApiOperation({ summary: 'Export sales report (PDF or Excel)' })
  @ApiProduces(
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  async exportSales(@Query() query: ExportQueryDto, @Res() res: Response) {
    const { buffer, format } = await this.reportsService.exportSales(query);
    this.sendExport(res, buffer, format, 'ventas');
  }

  @Get('purchases/export')
  @RequirePermissions('reports:export')
  @ApiOperation({ summary: 'Export purchases report (PDF or Excel)' })
  @ApiProduces(
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  async exportPurchases(@Query() query: ExportQueryDto, @Res() res: Response) {
    const { buffer, format } = await this.reportsService.exportPurchases(query);
    this.sendExport(res, buffer, format, 'compras');
  }

  @Get('profit/export')
  @RequirePermissions('reports:export')
  @ApiOperation({ summary: 'Export profit/loss report (PDF or Excel)' })
  @ApiProduces(
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  async exportProfit(@Query() query: ExportQueryDto, @Res() res: Response) {
    const { buffer, format } = await this.reportsService.exportProfit(query);
    this.sendExport(res, buffer, format, 'ganancias');
  }

  @Get('stock-valuation/export')
  @RequirePermissions('reports:export')
  @ApiOperation({ summary: 'Export stock valuation report (PDF or Excel)' })
  @ApiProduces(
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  async exportStockValuation(
    @Query('format') format?: string,
    @Res() res?: Response,
  ) {
    const { buffer, format: resolvedFormat } =
      await this.reportsService.exportStockValuation(format);
    this.sendExport(res!, buffer, resolvedFormat, 'stock-valuation');
  }

  private sendExport(
    res: Response,
    buffer: Buffer,
    format: string,
    name: string,
  ) {
    const contentType =
      format === 'excel'
        ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        : 'application/pdf';
    const ext = format === 'excel' ? 'xlsx' : 'pdf';
    const date = new Date().toISOString().slice(0, 10);

    res.set({
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${name}-${date}.${ext}"`,
    });
    res.end(buffer);
  }
}
