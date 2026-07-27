'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  description?: string | null;
  parentId?: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  children?: Category[];
  _count?: { products: number };
}

export interface CreateCategoryInput {
  name: string;
  description?: string;
  parentId?: string;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

// ─── Hooks ───────────────────────────────────────────────────────────────────
export function useCategoryTree() {
  return useQuery<Category[]>({
    queryKey: ['categories', 'tree'],
    queryFn: async () => {
      const { data } = await api.get<Category[]>('/categories');
      return data;
    },
  });
}

export function useCategoriesFlat() {
  return useQuery<Category[]>({
    queryKey: ['categories', 'flat'],
    queryFn: async () => {
      const { data } = await api.get<Category[]>('/categories', {
        params: { flat: true, limit: 200 },
      });
      return data;
    },
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateCategoryInput) => {
      const { data } = await api.post<Category>('/categories', input);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría creada exitosamente');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Error al crear categoría');
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateCategoryInput }) => {
      const { data } = await api.patch<Category>(`/categories/${id}`, input);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría actualizada exitosamente');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Error al actualizar categoría');
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría eliminada exitosamente');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Error al eliminar categoría');
    },
  });
}
