import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('kpis')
  @RequirePermissions('dashboard:read')
  @ApiOperation({
    summary:
      'Key performance indicators (sales, purchases, profit, stock, clients, suppliers)',
  })
  getKpis() {
    return this.dashboardService.getKpis();
  }

  @Get('sales-chart')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: 'Sales chart data (grouped by day/week/month)' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({
    name: 'groupBy',
    required: false,
    enum: ['day', 'week', 'month'],
  })
  getSalesChart(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('groupBy') groupBy?: string,
  ) {
    return this.dashboardService.getSalesChart({ startDate, endDate, groupBy });
  }

  @Get('purchases-chart')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: 'Purchases chart data (grouped by day/week/month)' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({
    name: 'groupBy',
    required: false,
    enum: ['day', 'week', 'month'],
  })
  getPurchasesChart(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('groupBy') groupBy?: string,
  ) {
    return this.dashboardService.getPurchasesChart({
      startDate,
      endDate,
      groupBy,
    });
  }

  @Get('top-products')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: 'Top 10 products by sales quantity (last 30 days)' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  getTopProducts(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dashboardService.getTopProducts({ startDate, endDate });
  }

  @Get('low-stock')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: 'Products below minStock threshold (alert list)' })
  getLowStock() {
    return this.dashboardService.getLowStockProducts();
  }

  @Get('recent-activity')
  @RequirePermissions('dashboard:read')
  @ApiOperation({
    summary: 'Last 20 inventory movements with product and user info',
  })
  getRecentActivity() {
    return this.dashboardService.getRecentActivity();
  }
}
