import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';

@Injectable()
export class ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Sales Report ─────────────────────────────────────

  async getSalesByPeriod(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month',
  ): Promise<
    { label: string; total: number; count: number; average: number }[]
  > {
    const truncFn = groupBy;
    const fmt =
      groupBy === 'day'
        ? 'YYYY-MM-DD'
        : groupBy === 'week'
          ? 'IYYY-"W"IW'
          : 'YYYY-MM';

    return this.prisma.$queryRaw`
      SELECT
        TO_CHAR(DATE_TRUNC(${truncFn}, date), ${fmt}) as label,
        SUM(total)::numeric::float8 as total,
        COUNT(*)::int as count,
        AVG(total)::numeric::float8 as average
      FROM sales
      WHERE status = 'CONFIRMED'
        AND date >= ${startDate}
        AND date <= ${endDate}
      GROUP BY DATE_TRUNC(${truncFn}, date)
      ORDER BY DATE_TRUNC(${truncFn}, date) ASC
    `;
  }

  async getSalesByProduct(
    startDate: Date,
    endDate: Date,
  ): Promise<
    { label: string; total: number; count: number; average: number }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        p.name as label,
        SUM(si.subtotal)::numeric::float8 as total,
        COUNT(DISTINCT si.sale_id)::int as count,
        AVG(si.subtotal)::numeric::float8 as average
      FROM sale_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE s.status = 'CONFIRMED'
        AND s.date >= ${startDate}
        AND s.date <= ${endDate}
      GROUP BY p.name
      ORDER BY total DESC
    `;
  }

  async getSalesByClient(
    startDate: Date,
    endDate: Date,
  ): Promise<
    { label: string; total: number; count: number; average: number }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        COALESCE(c.name, 'Sin cliente') as label,
        SUM(s.total)::numeric::float8 as total,
        COUNT(*)::int as count,
        AVG(s.total)::numeric::float8 as average
      FROM sales s
      LEFT JOIN clients c ON c.id = s.client_id
      WHERE s.status = 'CONFIRMED'
        AND s.date >= ${startDate}
        AND s.date <= ${endDate}
      GROUP BY c.name
      ORDER BY total DESC
    `;
  }

  // ─── Purchases Report ─────────────────────────────────

  async getPurchasesByPeriod(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month',
  ): Promise<
    { label: string; total: number; count: number; average: number }[]
  > {
    const truncFn = groupBy;
    const fmt =
      groupBy === 'day'
        ? 'YYYY-MM-DD'
        : groupBy === 'week'
          ? 'IYYY-"W"IW'
          : 'YYYY-MM';

    return this.prisma.$queryRaw`
      SELECT
        TO_CHAR(DATE_TRUNC(${truncFn}, date), ${fmt}) as label,
        SUM(total)::numeric::float8 as total,
        COUNT(*)::int as count,
        AVG(total)::numeric::float8 as average
      FROM purchases
      WHERE status = 'CONFIRMED'
        AND date >= ${startDate}
        AND date <= ${endDate}
      GROUP BY DATE_TRUNC(${truncFn}, date)
      ORDER BY DATE_TRUNC(${truncFn}, date) ASC
    `;
  }

  async getPurchasesByProduct(
    startDate: Date,
    endDate: Date,
  ): Promise<
    { label: string; total: number; count: number; average: number }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        p.name as label,
        SUM(pi.subtotal)::numeric::float8 as total,
        COUNT(DISTINCT pi.purchase_id)::int as count,
        AVG(pi.subtotal)::numeric::float8 as average
      FROM purchase_items pi
      JOIN purchases pu ON pu.id = pi.purchase_id
      JOIN products p ON p.id = pi.product_id
      WHERE pu.status = 'CONFIRMED'
        AND pu.date >= ${startDate}
        AND pu.date <= ${endDate}
      GROUP BY p.name
      ORDER BY total DESC
    `;
  }

  async getPurchasesBySupplier(
    startDate: Date,
    endDate: Date,
  ): Promise<
    { label: string; total: number; count: number; average: number }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        s.name as label,
        SUM(pu.total)::numeric::float8 as total,
        COUNT(*)::int as count,
        AVG(pu.total)::numeric::float8 as average
      FROM purchases pu
      JOIN suppliers s ON s.id = pu.supplier_id
      WHERE pu.status = 'CONFIRMED'
        AND pu.date >= ${startDate}
        AND pu.date <= ${endDate}
      GROUP BY s.name
      ORDER BY total DESC
    `;
  }

  // ─── Profit Report ────────────────────────────────────

  async getProfitByPeriod(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month',
  ): Promise<{ label: string; revenue: number; cost: number }[]> {
    const truncFn = groupBy;
    const fmt =
      groupBy === 'day'
        ? 'YYYY-MM-DD'
        : groupBy === 'week'
          ? 'IYYY-"W"IW'
          : 'YYYY-MM';

    return this.prisma.$queryRaw`
      WITH sales_agg AS (
        SELECT DATE_TRUNC(${truncFn}, date) as period,
               SUM(total)::numeric::float8 as revenue
        FROM sales WHERE status = 'CONFIRMED' AND date >= ${startDate} AND date <= ${endDate}
        GROUP BY DATE_TRUNC(${truncFn}, date)
      ),
      purchases_agg AS (
        SELECT DATE_TRUNC(${truncFn}, date) as period,
               SUM(total)::numeric::float8 as cost
        FROM purchases WHERE status = 'CONFIRMED' AND date >= ${startDate} AND date <= ${endDate}
        GROUP BY DATE_TRUNC(${truncFn}, date)
      )
      SELECT
        COALESCE(TO_CHAR(sales_agg.period, ${fmt}), TO_CHAR(purchases_agg.period, ${fmt})) as label,
        COALESCE(sales_agg.revenue, 0) as revenue,
        COALESCE(purchases_agg.cost, 0) as cost
      FROM sales_agg
      FULL OUTER JOIN purchases_agg ON sales_agg.period = purchases_agg.period
      ORDER BY COALESCE(sales_agg.period, purchases_agg.period) ASC
    `;
  }

  async getProfitByProduct(
    startDate: Date,
    endDate: Date,
  ): Promise<{ label: string; revenue: number; cost: number }[]> {
    return this.prisma.$queryRaw`
      WITH sales_data AS (
        SELECT p.name, SUM(si.subtotal)::numeric::float8 as revenue
        FROM sale_items si
        JOIN sales s ON s.id = si.sale_id
        JOIN products p ON p.id = si.product_id
        WHERE s.status = 'CONFIRMED' AND s.date >= ${startDate} AND s.date <= ${endDate}
        GROUP BY p.name
      ),
      purchases_data AS (
        SELECT p.name, SUM(pi.subtotal)::numeric::float8 as cost
        FROM purchase_items pi
        JOIN purchases pu ON pu.id = pi.purchase_id
        JOIN products p ON p.id = pi.product_id
        WHERE pu.status = 'CONFIRMED' AND pu.date >= ${startDate} AND pu.date <= ${endDate}
        GROUP BY p.name
      )
      SELECT
        COALESCE(sales_data.name, purchases_data.name) as label,
        COALESCE(sales_data.revenue, 0) as revenue,
        COALESCE(purchases_data.cost, 0) as cost
      FROM sales_data
      FULL OUTER JOIN purchases_data ON sales_data.name = purchases_data.name
      ORDER BY COALESCE(sales_data.revenue, 0) - COALESCE(purchases_data.cost, 0) DESC
    `;
  }

  // ─── Stock Valuation ──────────────────────────────────

  async getStockValuation(): Promise<
    {
      productId: string;
      name: string;
      sku: string;
      categoryName: string;
      brandName: string | null;
      quantity: number;
      unitCost: number;
      unitPrice: number;
      totalValue: number;
      potentialRevenue: number;
    }[]
  > {
    return this.prisma.$queryRaw`
      SELECT
        p.id as "productId",
        p.name,
        p.sku,
        c.name as "categoryName",
        b.name as "brandName",
        p.stock::numeric::float8 as "quantity",
        p.cost::numeric::float8 as "unitCost",
        p.price::numeric::float8 as "unitPrice",
        (p.stock * p.cost)::numeric::float8 as "totalValue",
        (p.stock * p.price)::numeric::float8 as "potentialRevenue"
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN brands b ON b.id = p.brand_id
      WHERE p.active = true
        AND p.deleted_at IS NULL
        AND p.stock > 0
      ORDER BY "totalValue" DESC
    `;
  }

  async getStockValuationByGroup(groupBy: 'category' | 'brand'): Promise<
    {
      label: string;
      quantity: number;
      totalValue: number;
      potentialRevenue: number;
    }[]
  > {
    const groupCol =
      groupBy === 'category' ? 'c.name' : "COALESCE(b.name, 'Sin marca')";
    const groupExpr = groupBy === 'category' ? 'c.name' : 'b.name';

    return this.prisma.$queryRaw`
      SELECT
        ${groupExpr} as label,
        SUM(p.stock)::numeric::float8 as "quantity",
        SUM(p.stock * p.cost)::numeric::float8 as "totalValue",
        SUM(p.stock * p.price)::numeric::float8 as "potentialRevenue"
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN brands b ON b.id = p.brand_id
      WHERE p.active = true
        AND p.deleted_at IS NULL
        AND p.stock > 0
      GROUP BY ${groupExpr}
      ORDER BY "totalValue" DESC
    `;
  }

  // ─── Movements Report ─────────────────────────────────

  async getMovements(
    startDate: Date,
    endDate: Date,
    type?: string,
    productId?: string,
  ): Promise<
    {
      id: string;
      productName: string;
      type: string;
      quantity: number;
      reference: string | null;
      notes: string | null;
      userName: string;
      date: string;
    }[]
  > {
    const typeFilter = type ? `AND im.type::text = ${type}` : '';
    const productFilter = productId ? `AND im.product_id = ${productId}` : '';

    return this.prisma.$queryRaw`
      SELECT
        im.id,
        p.name as "productName",
        im.type::text as "type",
        im.quantity::numeric::float8 as "quantity",
        im.reference,
        im.notes,
        u.name as "userName",
        im.date::text as "date"
      FROM inventory_movements im
      JOIN products p ON p.id = im.product_id
      JOIN users u ON u.id = im.user_id
      WHERE im.date >= ${startDate}
        AND im.date <= ${endDate}
        ${typeFilter}
        ${productFilter}
      ORDER BY im.date DESC
    `;
  }

  // ─── Top / Least Products ─────────────────────────────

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

  async getLeastProducts(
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
      ORDER BY "totalQuantity" ASC
      LIMIT ${limit}
    `;
  }
}
