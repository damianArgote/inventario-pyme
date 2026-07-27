'use client';

import { useQuery } from '@tanstack/react-query';
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle, Package, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api, type PaginatedResponse } from '@/lib/api';

// ─── Types ───────────────────────────────────────────────────────────────────
interface LowStockProduct {
  id: string;
  name: string;
  sku: string;
  stock: number;
  minStock: number;
}

interface RecentSale {
  id: string;
  total: number;
  createdAt: string;
  client?: { name: string };
}

// ─── Mock chart data (replace with real API when available) ───────────────────
const monthlyData = [
  { mes: 'Ene', ventas: 4000, compras: 2400 },
  { mes: 'Feb', ventas: 3000, compras: 1398 },
  { mes: 'Mar', ventas: 2000, compras: 9800 },
  { mes: 'Abr', ventas: 2780, compras: 3908 },
  { mes: 'May', ventas: 1890, compras: 4800 },
  { mes: 'Jun', ventas: 2390, compras: 3800 },
];

// ─── KPI Card ────────────────────────────────────────────────────────────────
function KpiCard({
  title,
  value,
  icon: Icon,
  description,
  variant = 'default',
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  description?: string;
  variant?: 'default' | 'destructive';
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon
          className={`h-4 w-4 ${variant === 'destructive' ? 'text-destructive' : 'text-muted-foreground'}`}
        />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { data: lowStockProducts } = useQuery<LowStockProduct[]>({
    queryKey: ['products', 'low-stock'],
    queryFn: async () => {
      const { data } = await api.get<LowStockProduct[]>('/products/low-stock');
      return data;
    },
  });

  const { data: recentSales } = useQuery<PaginatedResponse<RecentSale>>({
    queryKey: ['sales', { page: 1, limit: 5 }],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<RecentSale>>('/sales', {
        params: { page: 1, limit: 5, sortOrder: 'desc' },
      });
      return data;
    },
  });

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Ventas"
          value={formatCurrency(125000)}
          icon={DollarSign}
          description="+12% vs mes anterior"
        />
        <KpiCard
          title="Total Compras"
          value={formatCurrency(78000)}
          icon={ShoppingCart}
          description="Este mes"
        />
        <KpiCard
          title="Ganancia"
          value={formatCurrency(47000)}
          icon={TrendingUp}
          description="+8% vs mes anterior"
        />
        <KpiCard
          title="Productos Bajo Stock"
          value={String(lowStockProducts?.length ?? 0)}
          icon={AlertTriangle}
          variant="destructive"
          description="Requieren reposición"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ventas vs Compras (mensual)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="ventas" fill="hsl(var(--primary))" name="Ventas" />
                <Bar dataKey="compras" fill="hsl(var(--muted-foreground))" name="Compras" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSales?.data && recentSales.data.length > 0 ? (
              <ul className="space-y-3">
                {recentSales.data.map((sale) => (
                  <li
                    key={sale.id}
                    className="flex items-center justify-between border-b pb-2 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{sale.client?.name ?? 'Cliente'}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(sale.createdAt).toLocaleDateString('es-AR')}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">{formatCurrency(sale.total)}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Users className="mb-2 h-8 w-8" />
                <p className="text-sm">No hay ventas recientes</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Alertas de Stock Bajo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {lowStockProducts.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-md border px-4 py-2"
                >
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {p.sku}</p>
                  </div>
                  <Badge variant="destructive">
                    Stock: {p.stock} / Mín: {p.minStock}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
