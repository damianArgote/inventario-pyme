'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, type PaginatedResponse } from '@/lib/api';
import { toast } from 'sonner';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface Brand {
  id: string;
  name: string;
  description?: string | null;
  logo?: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
}

export interface CreateBrandInput {
  name: string;
  description?: string;
  logo?: string;
}

export type UpdateBrandInput = Partial<CreateBrandInput>;

export interface BrandFilters {
  page?: number;
  limit?: number;
  search?: string;
}

// ─── Hooks ───────────────────────────────────────────────────────────────────
export function useBrands(filters: BrandFilters = {}) {
  return useQuery({
    queryKey: ['brands', filters],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Brand>>('/brands', {
        params: { page: 1, limit: 20, ...filters },
      });
      return data;
    },
  });
}

export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateBrandInput) => {
      const { data } = await api.post<Brand>('/brands', input);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['brands'] });
      toast.success('Marca creada exitosamente');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Error al crear marca');
    },
  });
}

export function useUpdateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateBrandInput }) => {
      const { data } = await api.patch<Brand>(`/brands/${id}`, input);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['brands'] });
      toast.success('Marca actualizada exitosamente');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Error al actualizar marca');
    },
  });
}

export function useDeleteBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/brands/${id}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['brands'] });
      toast.success('Marca eliminada exitosamente');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Error al eliminar marca');
    },
  });
}
