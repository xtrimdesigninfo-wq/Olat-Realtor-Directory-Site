import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input, Select, Textarea } from '../../components/ui/fields';
import { useTestimonials } from '../../hooks/use-data';
import { deleteTestimonial, saveTestimonial, type AdminSession } from '../../lib/data-service';
import type { Testimonial } from '../../types/database';
import { AdminLayout } from './AdminLayout';

export default function AdminTestimonialsPage({ session }: { session: AdminSession }) {
  const queryClient = useQueryClient();
  const { data: testimonials } = useTestimonials(false);

  const [clientName, setClientName] = useState('');
  const [clientRole, setClientRole] = useState('');
  const [quote, setQuote] = useState('');
  const [rating, setRating] = useState(5);
  const [confirmDelete, setConfirmDelete] = useState<Testimonial | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['testimonials'] });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !quote.trim()) return;
    try {
      await saveTestimonial({
        client_name: clientName.trim(),
        client_role: clientRole.trim() || 'Client',
        quote: quote.trim(),
        rating,
        photo_url: null,
        is_approved: true,
        sort_order: (testimonials?.length || 0) + 1,
      });
      await refresh();
      setClientName('');
      setClientRole('');
      setQuote('');
      toast.success('Testimonial added.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save testimonial.');
    }
  };

  const handleToggleApprove = async (item: Testimonial) => {
    await saveTestimonial({ ...item, is_approved: !item.is_approved });
    await refresh();
    toast.success(item.is_approved ? 'Testimonial hidden.' : 'Testimonial approved.');
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    if (!testimonials) return;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= testimonials.length) return;
    const current = testimonials[idx];
    const swap = testimonials[targetIdx];
    await saveTestimonial({ ...current, sort_order: swap.sort_order });
    await saveTestimonial({ ...swap, sort_order: current.sort_order });
    await refresh();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    await deleteTestimonial(confirmDelete.id);
    await refresh();
    toast.success('Testimonial deleted.');
    setConfirmDelete(null);
  };

  return (
    <AdminLayout session={session} title="Client Testimonials">
      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-[12px] border border-[#E2DACC] bg-white p-6 lg:col-span-4 lg:self-start"
        >
          <h2 className="text-lg font-semibold text-[#1C2420]">Add Testimonial</h2>
          <div>
            <label htmlFor="t-name" className="mb-1 block text-xs font-medium uppercase">
              Client Name *
            </label>
            <Input
              id="t-name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="t-role" className="mb-1 block text-xs font-medium uppercase">
              Role / Location
            </label>
            <Input
              id="t-role"
              value={clientRole}
              onChange={(e) => setClientRole(e.target.value)}
              placeholder="e.g. Homeowner, Lekki Phase 1"
            />
          </div>
          <div>
            <label htmlFor="t-rating" className="mb-1 block text-xs font-medium uppercase">
              Rating
            </label>
            <Select
              id="t-rating"
              value={String(rating)}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
            </Select>
          </div>
          <div>
            <label htmlFor="t-quote" className="mb-1 block text-xs font-medium uppercase">
              Quote *
            </label>
            <Textarea
              id="t-quote"
              rows={4}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Save Testimonial</span>
          </Button>
        </form>

        <div className="space-y-4 lg:col-span-8">
          {(testimonials || []).map((item, idx) => (
            <div
              key={item.id}
              className="rounded-[12px] border border-[#E2DACC] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#1C2420]">{item.client_name}</p>
                  <p className="text-xs text-[#5E6B64]">
                    {item.client_role} · {item.rating}/5 Stars
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded border border-[#E2DACC] p-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === (testimonials?.length || 1) - 1}
                    aria-label="Move down"
                    className="rounded border border-[#E2DACC] p-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleApprove(item)}
                    className={`inline-flex items-center gap-1 rounded-[6px] border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      item.is_approved
                        ? 'border-[#0F3D2E] bg-[#EDE3D1] text-[#0F3D2E]'
                        : 'border-[#E2DACC] text-[#5E6B64]'
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{item.is_approved ? 'Approved' : 'Pending'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(item)}
                    aria-label={`Delete testimonial from ${item.client_name}`}
                    className="rounded p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#5E6B64]">“{item.quote}”</p>
            </div>
          ))}
        </div>
      </div>

      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm testimonial deletion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-[12px] border border-[#E2DACC] bg-white p-6">
            <h3 className="text-lg font-semibold text-[#1C2420]">Delete Testimonial?</h3>
            <p className="mt-2 text-sm text-[#5E6B64]">
              Remove review from {confirmDelete.client_name}?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
