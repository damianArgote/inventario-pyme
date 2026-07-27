import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ─── KPIs ──────────────────────────────────────────────

export class KpiValueDto {
  @ApiProperty({ description: 'Current period value' })
  current: number;

  @ApiProperty({ description: 'Previous period value' })
  previous: number;

  @ApiProperty({ description: 'Percentage change (positive or negative)' })
  change: number;
}

export class KpisResponseDto {
  @ApiProperty({
    type: KpiValueDto,
    description: 'Total sales this month vs last month',
  })
  totalSales: KpiValueDto;

  @ApiProperty({
    type: KpiValueDto,
    description: 'Total purchases this month vs last month',
  })
  totalPurchases: KpiValueDto;

  @ApiProperty({ description: 'Profit this month (sales - purchases)' })
  profit: number;

  @ApiProperty({ description: 'Total active products' })
  totalProducts: number;

  @ApiProperty({ description: 'Products below minStock threshold' })
  lowStockCount: number;

  @ApiProperty({ description: 'Total active clients' })
  totalClients: number;

  @ApiProperty({ description: 'Total active suppliers' })
  totalSuppliers: number;
}

// ─── Charts ──────────────────────────────────────────────

export class ChartDataPointDto {
  @ApiProperty({ description: 'Label (date or period)' })
  label: string;

  @ApiProperty({ description: 'Numeric value' })
  value: number;
}

export class SalesChartResponseDto {
  @ApiProperty({ type: [ChartDataPointDto] })
  data: ChartDataPointDto[];

  @ApiProperty({ description: 'Total across all data points' })
  total: number;
}

export class PurchasesChartResponseDto {
  @ApiProperty({ type: [ChartDataPointDto] })
  data: ChartDataPointDto[];

  @ApiProperty({ description: 'Total across all data points' })
  total: number;
}

// ─── Top / Low Products ──────────────────────────────────

export class TopProductDto {
  @ApiProperty() productId: string;
  @ApiProperty() name: string;
  @ApiProperty() sku: string;
  @ApiProperty() totalQuantity: number;
  @ApiProperty() totalRevenue: number;
  @ApiProperty() transactionCount: number;
}

export class LowStockProductDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty() sku: string;
  @ApiProperty() stock: number;
  @ApiProperty() minStock: number;
  @ApiProperty() categoryName: string;
  @ApiProperty() supplierName: string | null;
}

// ─── Recent Activity ─────────────────────────────────────

export class RecentActivityDto {
  @ApiProperty() id: string;
  @ApiProperty() productName: string;
  @ApiProperty() type: string;
  @ApiProperty() quantity: number;
  @ApiProperty() reference: string | null;
  @ApiProperty() userName: string;
  @ApiProperty() date: string;
}
