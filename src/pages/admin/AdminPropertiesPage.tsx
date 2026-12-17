import { useQueryClient } from '@tanstack/react-query';
import { Archive, Copy, Edit, Plus, RotateCcw, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input, Select } from '../../components/ui/fields';
import { Skeleton } from '../../components/ui/skeleton';
import { queryKeys, useProperties } from '../../hooks/use-data';
import {
  duplicateProperty,
  updatePropertyQuickFields,
  type AdminSession,
} from '../../lib/data-service';
import { formatListingTypeLabel, formatPropertyPrice } from '../../lib/formatters';
import type { Property } from '../../types/database';
import { AdminLayout } from './AdminLayout';

export default function AdminPropertiesPage({ session }: { session: AdminSession }) {
  const queryClient = useQueryClient();
  const { data: properties, isLoading } = useProperties(true);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmTarget, setConfirmTarget] = useState<{
    property: Property;
    action: 'archive' | 'restore';
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (properties || []).filter((p) => {
      if (statusFilter === 'all' && p.status === 'archived') return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.reference_code} ${p.location?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, query, statusFilter]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['properties'] });
  };

  const handleToggleFeatured = async (p: Property) => {
    try {
      await updatePropertyQuickFields(p.id, { is_featured: !p.is_featured });
      await refresh();
      toast.success(p.is_featured ? 'Removed from featured listings.' : 'Marked as featured.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDuplicate = async (p: Property) => {
    try {
      await duplicateProperty(p.id);
      await refresh();
      toast.success(`Duplicated "${p.title}" as draft.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Duplicate failed.');
    }
  };

  const handleConfirmArchiveOrRestore = async () => {
    if (!confirmTarget) return;
    try {
      const nextStatus = confirmTarget.action === 'archive' ? 'archived' : 'published';
      await updatePropertyQuickFields(confirmTarget.property.id, { status: nextStatus });
      await refresh();
      toast.success(
        confirmTarget.action === 'archive' ? 'Property archived.' : 'Property restored to published.'
      );
      setConfirmTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  return (
    <AdminLayout session={session} title="Properties Inventory">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#E2DACC] bg-white p-4">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#5E6B64]" aria-hidden="true" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, ref code, location..."
                className="pl-9"
              />
            </div>

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-56"
              aria-label="Filter properties by status"
            >
              <option value="all">Active (Excl. Archived)</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
              <option value="archived">Archived</option>
            </Select>
          </div>

          <Link
            to="/admin/properties/new"
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#0F3D2E] px-4 text-sm font-medium text-[#FAF7F2] hover:bg-[#1A5C45]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Property</span>
          </Link>
        </div>

        <div className="overflow-hidden rounded-[12px] border border-[#E2DACC] bg-white">
          {isLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5E6B64]">
              No properties match the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2DACC] bg-[#FAF7F2] text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                  <tr>
                    <th className="px-4 py-3">Property</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DACC]">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#1C2420]">{p.title}</div>
                        <div className="text-xs text-[#5E6B64] tabular-nums">
                          {p.reference_code} · {p.location?.name || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#5E6B64]">
                        {formatListingTypeLabel(p.listing_type)}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#0F3D2E] tabular-nums">
                        {formatPropertyPrice(p.price, p.price_period)}
                      </td>
                      <td className="px-4 py-3.5 capitalize font-medium text-[#1C2420]">
                        {p.status}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/properties/${p.id}/edit`}
                            aria-label={`Edit ${p.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#E2DACC] px-2.5 text-xs font-medium hover:border-[#0F3D2E]"
                          >
                            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(p)}
                            aria-label={p.is_featured ? `Unfeature ${p.title}` : `Feature ${p.title}`}
                            className={`inline-flex h-8 items-center gap-1 rounded-[6px] border px-2.5 text-xs font-medium cursor-pointer ${
                              p.is_featured
                                ? 'border-[#B8925A] bg-[#EDE3D1] text-[#1C2420]'
                                : 'border-[#E2DACC] text-[#5E6B64] hover:border-[#0F3D2E]'
                            }`}
                          >
                            <Star className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{p.is_featured ? 'Featured' : 'Feature'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p)}
                            aria-label={`Duplicate ${p.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#E2DACC] px-2.5 text-xs font-medium text-[#5E6B64] hover:border-[#0F3D2E] cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Duplicate</span>
                          </button>
                          {p.status === 'archived' ? (
                            <button
                              type="button"
                              onClick={() => setConfirmTarget({ property: p, action: 'restore' })}
                              aria-label={`Restore ${p.title}`}
                              className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#0F3D2E] px-2.5 text-xs font-medium text-[#0F3D2E] cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Restore</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmTarget({ property: p, action: 'archive' })}
                              aria-label={`Archive ${p.title}`}
                              className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-red-200 px-2.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Archive</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {confirmTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm property status change"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-[12px] border border-[#E2DACC] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#1C2420]">
              {confirmTarget.action === 'archive' ? 'Archive Property?' : 'Restore Property?'}
            </h2>
            <p className="mt-2 text-sm text-[#5E6B64]">
              {confirmTarget.action === 'archive'
                ? `"${confirmTarget.property.title}" will be hidden from the public website but safely preserved in the archive.`
                : `"${confirmTarget.property.title}" will be restored to published listings.`}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="outline" size="sm" onClick={() => setConfirmTarget(null)}>
                Cancel
              </Button>
              <Button
                variant={confirmTarget.action === 'archive' ? 'destructive' : 'primary'}
                size="sm"
                onClick={handleConfirmArchiveOrRestore}
              >
                {confirmTarget.action === 'archive' ? 'Confirm Archive' : 'Confirm Restore'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
