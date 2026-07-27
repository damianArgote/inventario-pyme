'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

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
import type { Category } from '@/hooks/use-categories';

// ─── Schema ──────────────────────────────────────────────────────────────────
const categorySchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  description: z.string().max(200).optional(),
  parentId: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

// ─── Props ───────────────────────────────────────────────────────────────────
interface CategoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
  categories: Category[];
  onSubmit: (data: CategoryFormValues) => void;
  isPending: boolean;
}

// ─── Flatten tree for select ─────────────────────────────────────────────────
function flattenTree(
  items: Category[],
  level = 0,
): Array<{ id: string; name: string; level: number }> {
  const result: Array<{ id: string; name: string; level: number }> = [];
  for (const item of items) {
    result.push({ id: item.id, name: item.name, level });
    if (item.children) {
      result.push(...flattenTree(item.children, level + 1));
    }
  }
  return result;
}

// ─── Component ───────────────────────────────────────────────────────────────
export function CategoryForm({
  open,
  onOpenChange,
  category,
  categories,
  onSubmit,
  isPending,
}: CategoryFormProps) {
  const isEditing = !!category;
  const flatCategories = flattenTree(categories);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', parentId: undefined },
  });

  useEffect(() => {
    if (open) {
      if (category) {
        reset({
          name: category.name,
          description: category.description ?? '',
          parentId: category.parentId ?? undefined,
        });
      } else {
        reset({ name: '', description: '', parentId: undefined });
      }
    }
  }, [open, category, reset]);

  const parentId = watch('parentId');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Categoría' : 'Nueva Categoría'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Modificá los datos de la categoría.'
              : 'Creá una nueva categoría. Podés asignarle una categoría padre para jerarquía.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre *</Label>
            <Input id="name" {...register('name')} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea id="description" rows={2} {...register('description')} />
          </div>

          <div className="space-y-2">
            <Label>Categoría padre</Label>
            <Select
              value={parentId ?? ''}
              onValueChange={(v) => setValue('parentId', v || undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Ninguna (categoría raíz)" />
              </SelectTrigger>
              <SelectContent>
                {flatCategories
                  .filter((c) => c.level < 3 && c.id !== category?.id)
                  .map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {'—'.repeat(c.level)} {c.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
