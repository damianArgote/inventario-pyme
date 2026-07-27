import { ApiProperty } from '@nestjs/swagger';

// ─── Sales / Purchases Report ─────────────────────────

export class ReportPeriodRowDto {
  @ApiProperty({ description: 'Period label (date or grouping key)' })
  label: string;

  @ApiProperty() total: number;
  @ApiProperty() count: number;
  @ApiProperty() average: number;
}

export class SalesReportResponseDto {
  @ApiProperty({ type: [ReportPeriodRowDto] })
  rows: ReportPeriodRowDto[];

  @ApiProperty({ description: 'Grand total' })
  grandTotal: number;

  @ApiProperty({ description: 'Total transaction count' })
  totalCount: number;

  @ApiProperty({ description: 'Average per transaction' })
  average: number;
}

export class PurchasesReportResponseDto {
  @ApiProperty({ type: [ReportPeriodRowDto] })
  rows: ReportPeriodRowDto[];

  @ApiProperty() grandTotal: number;
  @ApiProperty() totalCount: number;
  @ApiProperty() average: number;
}

// ─── Profit Report ────────────────────────────────────

export class ProfitRowDto {
  @ApiProperty() label: string;
  @ApiProperty({ description: 'Revenue (sales)' }) revenue: number;
  @ApiProperty({ description: 'Cost (purchases)' }) cost: number;
  @ApiProperty({ description: 'Profit (revenue - cost)' }) profit: number;
  @ApiProperty({ description: 'Margin percentage' }) margin: number;
}

export class ProfitReportResponseDto {
  @ApiProperty({ type: [ProfitRowDto] })
  rows: ProfitRowDto[];

  @ApiProperty() totalRevenue: number;
  @ApiProperty() totalCost: number;
  @ApiProperty() totalProfit: number;
  @ApiProperty() overallMargin: number;
}

// ─── Stock Valuation ──────────────────────────────────

export class StockValuationRowDto {
  @ApiProperty() productId: string;
  @ApiProperty() name: string;
  @ApiProperty() sku: string;
  @ApiProperty() categoryName: string;
  @ApiProperty() brandName: string | null;
  @ApiProperty() quantity: number;
  @ApiProperty() unitCost: number;
  @ApiProperty() unitPrice: number;
  @ApiProperty({ description: 'quantity × cost' }) totalValue: number;
  @ApiProperty({ description: 'quantity × price' }) potentialRevenue: number;
}

export class StockValuationResponseDto {
  @ApiProperty({ type: [StockValuationRowDto] })
  rows: StockValuationRowDto[];

  @ApiProperty() totalStockValue: number;
  @ApiProperty() totalPotentialRevenue: number;
}

// ─── Movements Report ─────────────────────────────────

export class MovementRowDto {
  @ApiProperty() id: string;
  @ApiProperty() productName: string;
  @ApiProperty() type: string;
  @ApiProperty() quantity: number;
  @ApiProperty() reference: string | null;
  @ApiProperty() notes: string | null;
  @ApiProperty() userName: string;
  @ApiProperty() date: string;
}

export class MovementsReportResponseDto {
  @ApiProperty({ type: [MovementRowDto] })
  rows: MovementRowDto[];

  @ApiProperty({ description: 'Total movements returned' })
  total: number;
}
