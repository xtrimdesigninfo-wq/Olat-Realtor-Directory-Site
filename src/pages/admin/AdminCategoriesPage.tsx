import { useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/fields';
import { queryKeys, useCategories, useLocations } from '../../hooks/use-data';
import {
  deleteCategory,
  deleteLocation,
  saveCategory,
  saveLocation,
  type AdminSession,
} from '../../lib/data-service';
import { slugify } from '../../lib/formatters';
import { AdminLayout } from './AdminLayout';

export default function AdminCategoriesPage({ session }: { session: AdminSession }) {
  const queryClient = useQueryClient();
  const { data: categories } = useCategories();
  const { data: locations } = useLocations(true);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [locName, setLocName] = useState('');
  const [locState, setLocState] = useState('Lagos');
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'category' | 'location';
    id: string;
    name: string;
  } | null>(null);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await saveCategory({
        name: catName.trim(),
        slug: slugify(catName),
        description: catDesc.trim(),
        sort_order: (categories?.length || 0) + 1,
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.categories });
      setCatName('');
      setCatDesc('');
      toast.success('Category added.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save category.');
    }
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName.trim() || !locState.trim()) return;
    try {
      await saveLocation({
        name: locName.trim(),
        slug: slugify(locName),
        state: locState.trim(),
        is_active: true,
      });
      await queryClient.invalidateQueries({ queryKey: ['locations'] });
      setLocName('');
      toast.success('Location added.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save location.');
    }
  };

  const handleToggleLocationActive = async (loc: NonNullable<typeof locations>[number]) => {
    try {
      await saveLocation({ ...loc, is_active: !loc.is_active });
      await queryClient.invalidateQueries({ queryKey: ['locations'] });
      toast.success(loc.is_active ? 'Location deactivated.' : 'Location activated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      if (confirmDelete.kind === 'category') {
        await deleteCategory(confirmDelete.id);
        await queryClient.invalidateQueries({ queryKey: queryKeys.categories });
      } else {
        await deleteLocation(confirmDelete.id);
        await queryClient.invalidateQueries({ queryKey: ['locations'] });
      }
      toast.success(`${confirmDelete.name} deleted.`);
      setConfirmDelete(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
      setConfirmDelete(null);
    }
  };

  return (
    <AdminLayout session={session} title="Categories & Locations">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Categories */}
        <section className="rounded-[12px] border border-[#E2DACC] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#1C2420]">Property Categories</h2>
          <form onSubmit={handleAddCategory} className="mt-4 space-y-3 border-b border-[#E2DACC] pb-5">
            <Input
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Category name (e.g. Short-Let Apartments)"
              required
            />
            <Input
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Brief description"
            />
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Category</span>
            </Button>
          </form>

          <ul className="mt-4 divide-y divide-[#E2DACC]">
            {(categories || []).map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-[#1C2420]">{c.name}</p>
                  <p className="text-xs text-[#5E6B64]">/{c.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDelete({ kind: 'category', id: c.id, name: c.name })
                  }
                  aria-label={`Delete category ${c.name}`}
                  className="rounded p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Locations */}
        <section className="rounded-[12px] border border-[#E2DACC] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#1C2420]">Service Locations</h2>
          <form onSubmit={handleAddLocation} className="mt-4 space-y-3 border-b border-[#E2DACC] pb-5">
            <div className="grid grid-cols-2 gap-3">
              <Input
                value={locName}
                onChange={(e) => setLocName(e.target.value)}
                placeholder="Location (e.g. Banana Island)"
                required
              />
              <Input
                value={locState}
                onChange={(e) => setLocState(e.target.value)}
                placeholder="State (e.g. Lagos)"
                required
              />
            </div>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Location</span>
            </Button>
          </form>

          <ul className="mt-4 divide-y divide-[#E2DACC]">
            {(locations || []).map((l) => (
              <li key={l.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-[#1C2420]">{l.name}</p>
                  <p className="text-xs text-[#5E6B64]">{l.state}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleLocationActive(l)}
                    className={`rounded-[6px] border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      l.is_active
                        ? 'border-[#0F3D2E] bg-[#EDE3D1]/60 text-[#0F3D2E]'
                        : 'border-[#E2DACC] text-[#5E6B64]'
                    }`}
                  >
                    {l.is_active ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmDelete({ kind: 'location', id: l.id, name: l.name })
                    }
                    aria-label={`Delete location ${l.name}`}
                    className="rounded p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm deletion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-[12px] border border-[#E2DACC] bg-white p-6">
            <h3 className="text-lg font-semibold text-[#1C2420]">Delete {confirmDelete.name}?</h3>
            <p className="mt-2 text-sm text-[#5E6B64]">
              This removes the {confirmDelete.kind} if no properties depend on it.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={handleConfirmDelete}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
