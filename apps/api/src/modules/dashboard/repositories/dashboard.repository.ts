import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getSalesTotal(startDate: Date, endDate: Date): Promise<number> {
    const result = await this.prisma.sale.aggregate({
      where: {
        status: 'CONFIRMED',
        date: { gte: startDate, lte: endDate },
      },
      _sum: { total: true },
    });
    return Number(result._sum.total ?? 0);
  }

  async getPurchasesTotal(startDate: Date, endDate: Date): Promise<number> {
    const result = await this.prisma.purchase.aggregate({
      where: {
        status: 'CONFIRMED',
        date: { gte: startDate, lte: endDate },
      },
      _sum: { total: true },
    });
    return Number(result._sum.total ?? 0);
  }

  async getTotalProducts(): Promise<number> {
    return this.prisma.product.count({
      where: { active: true, deletedAt: null },
    });
  }

  async getLowStockCount(): Promise<number> {
    const result = await this.prisma.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) as count
      FROM products
      WHERE active = true
        AND deleted_at IS NULL
        AND stock <= min_stock
        AND min_stock > 0
    `;
    return Number(result[0].count);
  }

  async getTotalClients(): Promise<number> {
    return this.prisma.client.count({
      where: { active: true, deletedAt: null },
    });
  }

  async getTotalSuppliers(): Promise<number> {
    return this.prisma.supplier.count({
      where: { active: true, deletedAt: null },
    });
  }

  async getSalesChartData(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month',
  ): Promise<{ label: string; value: number }[]> {
    const truncFn =
      groupBy === 'day' ? 'day' : groupBy === 'week' ? 'week' : 'month';

    const result = await this.prisma.$queryRaw<
      { label: string; value: number }[]
    >`
      SELECT
        TO_CHAR(DATE_TRUNC(${truncFn}, date), ${
          groupBy === 'day'
            ? 'YYYY-MM-DD'
            : groupBy === 'week'
              ? 'IYYY-"W"IW'
              : 'YYYY-MM'
        }) as label,
        COALESCE(SUM(total), 0)::numeric::float8 as value
      FROM sales
      WHERE status = 'CONFIRMED'
        AND date >= ${startDate}
        AND date <= ${endDate}
      GROUP BY DATE_TRUNC(${truncFn}, date)
      ORDER BY DATE_TRUNC(${truncFn}, date) ASC
    `;
    return result;
  }

  async getPurchasesChartData(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month',
  ): Promise<{ label: string; value: number }[]> {
    const truncFn =
      groupBy === 'day' ? 'day' : groupBy === 'week' ? 'week' : 'month';

    const result = await this.prisma.$queryRaw<
      { label: string; value: number }[]
    >`
      SELECT
        TO_CHAR(DATE_TRUNC(${truncFn}, date), ${
          groupBy === 'day'
            ? 'YYYY-MM-DD'
            : groupBy === 'week'
              ? 'IYYY-"W"IW'
              : 'YYYY-MM'
        }) as label,
        COALESCE(SUM(total), 0)::numeric::float8 as value
      FROM purchases
      WHERE status = 'CONFIRMED'
        AND date >= ${startDate}
        AND date <= ${endDate}
      GROUP BY DATE_TRUNC(${truncFn}, date)
      ORDER BY DATE_TRUNC(${truncFn}, date) ASC
    `;
    return result;
  }

  async getTopProducts(
    startDate: Date,
    endDate: Date,
    limit: number,
  ): Promise<
    {
      productId: string;
      name: string;
      sku: string;
      totalQuantity: number;
      totalRevenue: number;
      transactionCount: number;
    }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        si.product_id as "productId",
        p.name,
        p.sku,
        SUM(si.quantity)::numeric::float8 as "totalQuantity",
        SUM(si.subtotal)::numeric::float8 as "totalRevenue",
        COUNT(DISTINCT si.sale_id)::int as "transactionCount"
      FROM sale_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE s.status = 'CONFIRMED'
        AND s.date >= ${startDate}
        AND s.date <= ${endDate}
      GROUP BY si.product_id, p.name, p.sku
      ORDER BY "totalQuantity" DESC
      LIMIT ${limit}
    `;
  }

  async getLowStockProducts(): Promise<
    {
      id: string;
      name: string;
      sku: string;
      stock: number;
      minStock: number;
      categoryName: string;
      supplierName: string | null;
    }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        p.id,
        p.name,
        p.sku,
        p.stock::numeric::float8 as "stock",
        p.min_stock::numeric::float8 as "minStock",
        c.name as "categoryName",
        s.name as "supplierName"
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN suppliers s ON s.id = p.supplier_id
      WHERE p.active = true
        AND p.deleted_at IS NULL
        AND p.stock <= p.min_stock
        AND p.min_stock > 0
      ORDER BY (p.stock / NULLIF(p.min_stock, 0)) ASC
    `;
  }

  async getRecentActivity(limit: number): Promise<
    {
      id: string;
      productName: string;
      type: string;
      quantity: number;
      reference: string | null;
      userName: string;
      date: string;
    }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        im.id,
        p.name as "productName",
        im.type::text as "type",
        im.quantity::numeric::float8 as "quantity",
        im.reference,
        u.name as "userName",
        im.date::text as "date"
      FROM inventory_movements im
      JOIN products p ON p.id = im.product_id
      JOIN users u ON u.id = im.user_id
      ORDER BY im.date DESC
      LIMIT ${limit}
    `;
  }
}
