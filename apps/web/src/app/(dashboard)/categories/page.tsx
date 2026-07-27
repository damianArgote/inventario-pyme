'use client';

import { useState } from 'react';
import {
  useCategoryTree,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  type Category,
} from '@/hooks/use-categories';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CategoryForm } from '@/components/categories/category-form';
import { Plus, Pencil, Trash2, ChevronRight, ChevronDown, FolderTree, Loader2 } from 'lucide-react';

// ─── Tree Row ────────────────────────────────────────────────────────────────
function CategoryRow({
  category,
  level,
  expanded,
  onToggle,
  onEdit,
  onDelete,
}: {
  category: Category;
  level: number;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onEdit: (cat: Category) => void;
  onDelete: (cat: Category) => void;
}) {
  const hasChildren = category.children && category.children.length > 0;
  const isExpanded = expanded.has(category.id);

  return (
    <>
      <div
        className="flex items-center gap-2 border-b px-4 py-2 hover:bg-muted/50"
        style={{ paddingLeft: `${level * 24 + 16}px` }}
      >
        {hasChildren ? (
          <button
            className="text-muted-foreground hover:text-foreground"
            onClick={() => onToggle(category.id)}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        ) : (
          <span className="w-4" />
        )}

        <FolderTree className="h-4 w-4 text-muted-foreground" />
        <span className="flex-1 text-sm font-medium">{category.name}</span>

        {category._count && (
          <Badge variant="secondary" className="text-xs">
            {category._count.products} productos
          </Badge>
        )}

        <Badge variant={category.active ? 'default' : 'secondary'} className="text-xs">
          {category.active ? 'Activa' : 'Inactiva'}
        </Badge>

        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(category)}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(category)}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {category.children!.map((child) => (
            <CategoryRow
              key={child.id}
              category={child}
              level={level + 1}
              expanded={expanded}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function CategoriesPage() {
  const { data: treeData, isLoading } = useCategoryTree();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleEdit(cat: Category) {
    setEditingCategory(cat);
    setFormOpen(true);
  }

  function handleSubmit(data: { name: string; description?: string; parentId?: string }) {
    if (editingCategory) {
      updateMutation.mutate(
        { id: editingCategory.id, input: data },
        { onSuccess: () => setFormOpen(false) },
      );
    } else {
      createMutation.mutate(data, { onSuccess: () => setFormOpen(false) });
    }
  }

  function handleDelete() {
    if (!deletingCategory) return;
    deleteMutation.mutate(deletingCategory.id, {
      onSuccess: () => setDeletingCategory(null),
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Categorías</h1>
        <Button
          onClick={() => {
            setEditingCategory(null);
            setFormOpen(true);
          }}
          size="sm"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nueva Categoría
        </Button>
      </div>

      {/* Tree */}
      <div className="rounded-md border">
        {isLoading ? (
          <div className="flex h-24 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : !treeData || treeData.length === 0 ? (
          <div className="flex h-24 items-center justify-center text-muted-foreground">
            No hay categorías creadas.
          </div>
        ) : (
          treeData.map((cat) => (
            <CategoryRow
              key={cat.id}
              category={cat}
              level={0}
              expanded={expanded}
              onToggle={toggleExpand}
              onEdit={handleEdit}
              onDelete={setDeletingCategory}
            />
          ))
        )}
      </div>

      {/* Form Dialog */}
      <CategoryForm
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editingCategory}
        categories={treeData ?? []}
        onSubmit={handleSubmit}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete Confirmation */}
      <Dialog open={!!deletingCategory} onOpenChange={() => setDeletingCategory(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar categoría</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que querés eliminar &quot;{deletingCategory?.name}&quot;? No se podrá
              eliminar si tiene productos o subcategorías.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingCategory(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
