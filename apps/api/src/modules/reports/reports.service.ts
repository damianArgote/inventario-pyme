import { Injectable, BadRequestException } from '@nestjs/common';
import { ReportsRepository } from './repositories/reports.repository.js';
import { ExportService } from './export.service.js';
import {
  QueryReportsDto,
  QueryMovementsDto,
  QueryTopProductsDto,
  ExportQueryDto,
} from './dto/query-reports.dto.js';

@Injectable()
export class ReportsService {
  constructor(
    private readonly reportsRepository: ReportsRepository,
    private readonly exportService: ExportService,
  ) {}

  private getDateRange(
    startDate?: string,
    endDate?: string,
  ): { start: Date; end: Date } {
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate
      ? new Date(startDate)
      : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    return { start, end };
  }

  // ─── Sales Report ─────────────────────────────────────

  async getSalesReport(query: QueryReportsDto) {
    const { start, end } = this.getDateRange(query.startDate, query.endDate);
    const groupBy =
      (query.groupBy as 'day' | 'week' | 'month' | 'product' | 'client') ??
      'day';

    let rows: {
      label: string;
      total: number;
      count: number;
      average: number;
    }[];

    switch (groupBy) {
      case 'product':
        rows = await this.reportsRepository.getSalesByProduct(start, end);
        break;
      case 'client':
        rows = await this.reportsRepository.getSalesByClient(start, end);
        break;
      case 'day':
      case 'week':
      case 'month':
        rows = await this.reportsRepository.getSalesByPeriod(
          start,
          end,
          groupBy,
        );
        break;
      default:
        rows = await this.reportsRepository.getSalesByPeriod(start, end, 'day');
    }

    const grandTotal = rows.reduce((sum, r) => sum + r.total, 0);
    const totalCount = rows.reduce((sum, r) => sum + r.count, 0);

    return {
      rows,
      grandTotal,
      totalCount,
      average: totalCount > 0 ? grandTotal / totalCount : 0,
    };
  }

  // ─── Purchases Report ─────────────────────────────────

  async getPurchasesReport(query: QueryReportsDto) {
    const { start, end } = this.getDateRange(query.startDate, query.endDate);
    const groupBy =
      (query.groupBy as 'day' | 'week' | 'month' | 'product' | 'supplier') ??
      'day';

    let rows: {
      label: string;
      total: number;
      count: number;
      average: number;
    }[];

    switch (groupBy) {
      case 'product':
        rows = await this.reportsRepository.getPurchasesByProduct(start, end);
        break;
      case 'supplier':
        rows = await this.reportsRepository.getPurchasesBySupplier(start, end);
        break;
      case 'day':
      case 'week':
      case 'month':
        rows = await this.reportsRepository.getPurchasesByPeriod(
          start,
          end,
          groupBy,
        );
        break;
      default:
        rows = await this.reportsRepository.getPurchasesByPeriod(
          start,
          end,
          'day',
        );
    }

    const grandTotal = rows.reduce((sum, r) => sum + r.total, 0);
    const totalCount = rows.reduce((sum, r) => sum + r.count, 0);

    return {
      rows,
      grandTotal,
      totalCount,
      average: totalCount > 0 ? grandTotal / totalCount : 0,
    };
  }

  // ─── Profit Report ────────────────────────────────────

  async getProfitReport(query: QueryReportsDto) {
    const { start, end } = this.getDateRange(query.startDate, query.endDate);
    const groupBy =
      (query.groupBy as 'day' | 'week' | 'month' | 'product') ?? 'day';

    let rows: { label: string; revenue: number; cost: number }[];

    if (groupBy === 'product') {
      rows = await this.reportsRepository.getProfitByProduct(start, end);
    } else {
      rows = await this.reportsRepository.getProfitByPeriod(
        start,
        end,
        groupBy,
      );
    }

    const enriched = rows.map((r) => ({
      ...r,
      profit: r.revenue - r.cost,
      margin: r.revenue > 0 ? ((r.revenue - r.cost) / r.revenue) * 100 : 0,
    }));

    const totalRevenue = enriched.reduce((sum, r) => sum + r.revenue, 0);
    const totalCost = enriched.reduce((sum, r) => sum + r.cost, 0);

    return {
      rows: enriched,
      totalRevenue,
      totalCost,
      totalProfit: totalRevenue - totalCost,
      overallMargin:
        totalRevenue > 0
          ? ((totalRevenue - totalCost) / totalRevenue) * 100
          : 0,
    };
  }

  // ─── Stock Valuation ──────────────────────────────────

  async getStockValuation(groupBy?: string) {
    if (groupBy === 'category' || groupBy === 'brand') {
      const groups = await this.reportsRepository.getStockValuationByGroup(
        groupBy as 'category' | 'brand',
      );
      const totalValue = groups.reduce((sum, g) => sum + g.totalValue, 0);
      const totalPotential = groups.reduce(
        (sum, g) => sum + g.potentialRevenue,
        0,
      );
      return {
        rows: groups,
        totalStockValue: totalValue,
        totalPotentialRevenue: totalPotential,
      };
    }

    const rows = await this.reportsRepository.getStockValuation();
    const totalValue = rows.reduce((sum, r) => sum + r.totalValue, 0);
    const totalPotential = rows.reduce((sum, r) => sum + r.potentialRevenue, 0);
    return {
      rows,
      totalStockValue: totalValue,
      totalPotentialRevenue: totalPotential,
    };
  }

  // ─── Movements Report ─────────────────────────────────

  async getMovementsReport(query: QueryMovementsDto) {
    const { start, end } = this.getDateRange(query.startDate, query.endDate);
    const rows = await this.reportsRepository.getMovements(
      start,
      end,
      query.type,
      query.productId,
    );
    return { rows, total: rows.length };
  }

  // ─── Top / Least Products ─────────────────────────────

  async getTopProducts(query: QueryTopProductsDto) {
    const { start, end } = this.getDateRange(query.startDate, query.endDate);
    return this.reportsRepository.getTopProducts(start, end, query.limit ?? 10);
  }

  async getLeastProducts(query: QueryTopProductsDto) {
    const { start, end } = this.getDateRange(query.startDate, query.endDate);
    return this.reportsRepository.getLeastProducts(
      start,
      end,
      query.limit ?? 10,
    );
  }

  // ─── Export Helpers ───────────────────────────────────

  async exportSales(
    query: ExportQueryDto,
  ): Promise<{ buffer: Buffer; format: string }> {
    const report = await this.getSalesReport(query);

    const data = this.exportService.buildSalesReportData(
      report.rows as unknown as Record<string, unknown>[],
      report.grandTotal,
      report.totalCount,
    );

    return this.generateExport(data, query.format ?? 'pdf');
  }

  async exportPurchases(
    query: ExportQueryDto,
  ): Promise<{ buffer: Buffer; format: string }> {
    const report = await this.getPurchasesReport(query);

    const data = this.exportService.buildPurchasesReportData(
      report.rows as unknown as Record<string, unknown>[],
      report.grandTotal,
      report.totalCount,
    );

    return this.generateExport(data, query.format ?? 'pdf');
  }

  async exportProfit(
    query: ExportQueryDto,
  ): Promise<{ buffer: Buffer; format: string }> {
    const report = await this.getProfitReport(query);

    const data = this.exportService.buildProfitReportData(
      report.rows as unknown as Record<string, unknown>[],
      report.totalRevenue,
      report.totalCost,
    );

    return this.generateExport(data, query.format ?? 'pdf');
  }

  async exportStockValuation(
    format?: string,
  ): Promise<{ buffer: Buffer; format: string }> {
    const report = await this.getStockValuation();

    const data = this.exportService.buildStockValuationData(
      report.rows as unknown as Record<string, unknown>[],
      report.totalStockValue,
    );

    return this.generateExport(data, format ?? 'pdf');
  }

  private async generateExport(
    data: import('./export.service.js').ReportData,
    format: string,
  ): Promise<{ buffer: Buffer; format: string }> {
    const exportFormat = format === 'excel' ? 'excel' : 'pdf';
    const buffer =
      exportFormat === 'excel'
        ? await this.exportService.generateExcel(data)
        : await this.exportService.generatePdf(data);

    return { buffer, format: exportFormat };
  }
}
