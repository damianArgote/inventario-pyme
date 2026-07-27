'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { api, type PaginatedResponse } from '@/lib/api';
import type { Product } from '@/hooks/use-products';

// ─── Schema ──────────────────────────────────────────────────────────────────
const productSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(200),
  description: z.string().max(500).optional(),
  sku: z.string().max(50).optional(),
  barcode: z.string().max(50).optional(),
  categoryId: z.string().min(1, 'La categoría es requerida'),
  brandId: z.string().optional(),
  supplierId: z.string().optional(),
  cost: z.number().min(0, 'El costo debe ser ≥ 0'),
  price: z.number().min(0, 'El precio debe ser ≥ 0'),
  minStock: z.number().min(0).optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

// ─── Shared types ────────────────────────────────────────────────────────────
interface Category {
  id: string;
  name: string;
}
interface Brand {
  id: string;
  name: string;
}
interface Supplier {
  id: string;
  name: string;
}

// ─── Props ───────────────────────────────────────────────────────────────────
interface ProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  onSubmit: (data: ProductFormValues) => void;
  isPending: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────
export function ProductForm({
  open,
  onOpenChange,
  product,
  onSubmit,
  isPending,
}: ProductFormProps) {
  const isEditing = !!product;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      sku: '',
      barcode: '',
      categoryId: '',
      brandId: '',
      supplierId: '',
      cost: 0,
      price: 0,
      minStock: 0,
    },
  });

  // Reset form when dialog opens/closes or product changes
  useEffect(() => {
    if (open) {
      if (product) {
        reset({
          name: product.name,
          description: product.description ?? '',
          sku: product.sku ?? '',
          barcode: product.barcode ?? '',
          categoryId: product.categoryId,
          brandId: product.brandId ?? '',
          supplierId: product.supplierId ?? '',
          cost: product.cost,
          price: product.price,
          minStock: product.minStock,
        });
      } else {
        reset({
          name: '',
          description: '',
          sku: '',
          barcode: '',
          categoryId: '',
          brandId: '',
          supplierId: '',
          cost: 0,
          price: 0,
          minStock: 0,
        });
      }
    }
  }, [open, product, reset]);

  // Fetch related data for dropdowns
  const { data: categoriesData } = useQuery<PaginatedResponse<Category>>({
    queryKey: ['categories', 'flat'],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Category>>('/categories', {
        params: { flat: true, limit: 100 },
      });
      return data;
    },
    enabled: open,
  });

  const { data: brandsData } = useQuery<PaginatedResponse<Brand>>({
    queryKey: ['brands'],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Brand>>('/brands', {
        params: { limit: 100 },
      });
      return data;
    },
    enabled: open,
  });

  const { data: suppliersData } = useQuery<PaginatedResponse<Supplier>>({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Supplier>>('/suppliers', {
        params: { limit: 100 },
      });
      return data;
    },
    enabled: open,
  });

  const categoryId = watch('categoryId') ?? '';
  const brandId = watch('brandId') ?? '';
  const supplierId = watch('supplierId') ?? '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Modificá los datos del producto.'
              : 'Completá los datos para crear un nuevo producto.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Nombre *</Label>
            <Input id="name" {...register('name')} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea id="description" rows={3} {...register('description')} />
          </div>

          {/* SKU + Barcode */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" placeholder="Auto-generado si vacío" {...register('sku')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="barcode">Código de barras</Label>
              <Input id="barcode" {...register('barcode')} />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Categoría *</Label>
            <Select
              value={categoryId}
              onValueChange={(v) => {
                if (v) setValue('categoryId', v);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent>
                {categoriesData?.data.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-xs text-destructive">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Brand + Supplier */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Marca</Label>
              <Select
                value={brandId ?? ''}
                onValueChange={(v) => setValue('brandId', v || undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar marca" />
                </SelectTrigger>
                <SelectContent>
                  {brandsData?.data.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Proveedor</Label>
              <Select
                value={supplierId ?? ''}
                onValueChange={(v) => setValue('supplierId', v || undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar proveedor" />
                </SelectTrigger>
                <SelectContent>
                  {suppliersData?.data.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Cost + Price + MinStock */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Costo *</Label>
              <Input
                id="cost"
                type="number"
                step="0.01"
                {...register('cost', { valueAsNumber: true })}
              />
              {errors.cost && <p className="text-xs text-destructive">{errors.cost.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Precio de venta *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                {...register('price', { valueAsNumber: true })}
              />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">Stock mínimo</Label>
              <Input
                id="minStock"
                type="number"
                step="0.01"
                {...register('minStock', { valueAsNumber: true })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear producto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
