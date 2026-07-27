import { Injectable } from '@nestjs/common';
import { DashboardRepository } from './repositories/dashboard.repository.js';

@Injectable()
export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  async getKpis() {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    );
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      0,
      23,
      59,
      59,
      999,
    );

    const [
      currentSales,
      previousSales,
      currentPurchases,
      previousPurchases,
      totalProducts,
      lowStockCount,
      totalClients,
      totalSuppliers,
    ] = await Promise.all([
      this.dashboardRepository.getSalesTotal(
        currentMonthStart,
        currentMonthEnd,
      ),
      this.dashboardRepository.getSalesTotal(lastMonthStart, lastMonthEnd),
      this.dashboardRepository.getPurchasesTotal(
        currentMonthStart,
        currentMonthEnd,
      ),
      this.dashboardRepository.getPurchasesTotal(lastMonthStart, lastMonthEnd),
      this.dashboardRepository.getTotalProducts(),
      this.dashboardRepository.getLowStockCount(),
      this.dashboardRepository.getTotalClients(),
      this.dashboardRepository.getTotalSuppliers(),
    ]);

    const salesChange =
      previousSales === 0
        ? currentSales > 0
          ? 100
          : 0
        : ((currentSales - previousSales) / previousSales) * 100;

    const purchasesChange =
      previousPurchases === 0
        ? currentPurchases > 0
          ? 100
          : 0
        : ((currentPurchases - previousPurchases) / previousPurchases) * 100;

    return {
      totalSales: {
        current: currentSales,
        previous: previousSales,
        change: Math.round(salesChange * 100) / 100,
      },
      totalPurchases: {
        current: currentPurchases,
        previous: previousPurchases,
        change: Math.round(purchasesChange * 100) / 100,
      },
      profit: currentSales - currentPurchases,
      totalProducts,
      lowStockCount,
      totalClients,
      totalSuppliers,
    };
  }

  async getSalesChart(query: {
    startDate?: string;
    endDate?: string;
    groupBy?: string;
  }) {
    const now = new Date();
    const endDate = query.endDate ? new Date(query.endDate) : now;
    const startDate = query.startDate
      ? new Date(query.startDate)
      : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const groupBy = (query.groupBy as 'day' | 'week' | 'month') ?? 'day';

    const data = await this.dashboardRepository.getSalesChartData(
      startDate,
      endDate,
      groupBy,
    );
    const total = data.reduce((sum, d) => sum + d.value, 0);

    return { data, total };
  }

  async getPurchasesChart(query: {
    startDate?: string;
    endDate?: string;
    groupBy?: string;
  }) {
    const now = new Date();
    const endDate = query.endDate ? new Date(query.endDate) : now;
    const startDate = query.startDate
      ? new Date(query.startDate)
      : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const groupBy = (query.groupBy as 'day' | 'week' | 'month') ?? 'day';

    const data = await this.dashboardRepository.getPurchasesChartData(
      startDate,
      endDate,
      groupBy,
    );
    const total = data.reduce((sum, d) => sum + d.value, 0);

    return { data, total };
  }

  async getTopProducts(query: { startDate?: string; endDate?: string }) {
    const now = new Date();
    const endDate = query.endDate ? new Date(query.endDate) : now;
    const startDate = query.startDate
      ? new Date(query.startDate)
      : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    return this.dashboardRepository.getTopProducts(startDate, endDate, 10);
  }

  async getLowStockProducts() {
    return this.dashboardRepository.getLowStockProducts();
  }

  async getRecentActivity() {
    return this.dashboardRepository.getRecentActivity(20);
  }
}
