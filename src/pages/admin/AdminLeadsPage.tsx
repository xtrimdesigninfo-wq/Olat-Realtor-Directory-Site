import { useQueryClient } from '@tanstack/react-query';
import { Download, MessageCircle, Phone, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input, Select, Textarea } from '../../components/ui/fields';
import { Skeleton } from '../../components/ui/skeleton';
import { queryKeys, useLeads, useSiteSettings } from '../../hooks/use-data';
import { updateLeadAdmin, type AdminSession } from '../../lib/data-service';
import { formatDateShort } from '../../lib/formatters';
import { buildWhatsAppLink } from '../../lib/whatsapp';
import type { Lead, LeadStatus } from '../../types/database';
import { AdminLayout } from './AdminLayout';

const LEAD_STATUSES: Array<{ value: LeadStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'viewing_scheduled', label: 'Viewing Scheduled' },
  { value: 'negotiating', label: 'Negotiating' },
  { value: 'closed_won', label: 'Closed Won' },
  { value: 'closed_lost', label: 'Closed Lost' },
];

export default function AdminLeadsPage({ session }: { session: AdminSession }) {
  const queryClient = useQueryClient();
  const { data: leads, isLoading } = useLeads();
  useSiteSettings();

  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [query, setQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editStatus, setEditStatus] = useState<LeadStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (leads || []).filter((lead) => {
      if (typeFilter && lead.type !== typeFilter) return false;
      if (statusFilter && lead.status !== statusFilter) return false;
      if (dateFilter && lead.created_at.slice(0, 10) < dateFilter) return false;
      if (q) {
        const hay = `${lead.full_name} ${lead.email} ${lead.phone} ${lead.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, typeFilter, statusFilter, dateFilter, query]);

  const openDrawer = (lead: Lead) => {
    setSelectedLead(lead);
    setEditStatus(lead.status);
    setEditNotes(lead.admin_notes || '');
  };

  const handleSaveLead = async () => {
    if (!selectedLead) return;
    setSaving(true);
    try {
      await updateLeadAdmin(selectedLead.id, { status: editStatus, admin_notes: editNotes });
      await queryClient.invalidateQueries({ queryKey: queryKeys.leads });
      setSelectedLead({ ...selectedLead, status: editStatus, admin_notes: editNotes });
      toast.success('Lead updated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Type',
      'Full Name',
      'Phone',
      'Email',
      'Preferred Contact',
      'Budget',
      'Timeline',
      'Status',
      'Source Page',
      'Created At',
    ];
    const escapeCell = (v: string | null | undefined) =>
      `"${String(v ?? '').replace(/"/g, '""')}"`;

    const rows = filtered.map((l) =>
      [
        l.id,
        l.type,
        l.full_name,
        l.phone,
        l.email,
        l.preferred_contact,
        l.budget_range,
        l.timeline,
        l.status,
        l.source_page,
        l.created_at,
      ]
        .map(escapeCell)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `olat-realtors-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} lead(s) to CSV.`);
  };

  return (
    <AdminLayout session={session} title="Leads & Enquiries">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 rounded-[12px] border border-[#E2DACC] bg-white p-4">
          <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#5E6B64]" aria-hidden="true" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, phone, email..."
                className="pl-9"
              />
            </div>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by lead type"
            >
              <option value="">All Lead Types</option>
              <option value="viewing">Viewing</option>
              <option value="consultation">Consultation</option>
              <option value="listing">Sell / List</option>
              <option value="contact">Contact</option>
            </Select>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by lead status"
            >
              <option value="">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter leads from date"
            />
          </div>

          <Button variant="outline" size="md" onClick={handleExportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
        </div>

        <div className="overflow-hidden rounded-[12px] border border-[#E2DACC] bg-white">
          {isLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5E6B64]">
              No leads match your current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2DACC] bg-[#FAF7F2] text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                  <tr>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DACC]">
                  {filtered.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#1C2420]">{lead.full_name}</div>
                        <div className="text-xs text-[#5E6B64]">
                          {lead.budget_range || lead.service_interest || 'General enquiry'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 capitalize text-[#5E6B64]">{lead.type}</td>
                      <td className="px-4 py-3.5 tabular-nums text-[#5E6B64]">
                        <div>{lead.phone}</div>
                        <div className="text-xs">{lead.email}</div>
                      </td>
                      <td className="px-4 py-3.5 capitalize font-medium text-[#0F3D2E]">
                        {lead.status.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#5E6B64]">
                        {formatDateShort(lead.created_at)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button variant="outline" size="sm" onClick={() => openDrawer(lead)}>
                          Inspect Lead
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Lead details for ${selectedLead.full_name}`}
          className="fixed inset-0 z-50 flex justify-end bg-black/50"
        >
          <div className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-start justify-between border-b border-[#E2DACC] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B8925A]">
                    {selectedLead.type} Lead · {formatDateShort(selectedLead.created_at)}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[#1C2420]">
                    {selectedLead.full_name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLead(null)}
                  aria-label="Close lead details"
                  className="rounded-lg p-1.5 hover:bg-[#EDE3D1]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${selectedLead.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-[#E2DACC] text-sm font-medium text-[#1C2420] hover:border-[#0F3D2E]"
                >
                  <Phone className="h-4 w-4 text-[#0F3D2E]" aria-hidden="true" />
                  <span>Call Client</span>
                </a>
                <a
                  href={buildWhatsAppLink(
                    selectedLead.phone,
                    `Hello ${selectedLead.full_name}, thank you for contacting Olat Realtors and Construction.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-[#25D366] text-sm font-semibold text-[#0E291A] hover:bg-[#1FB858]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Client</span>
                </a>
              </div>

              <dl className="divide-y divide-[#E2DACC] text-sm">
                <div className="flex justify-between py-2">
                  <dt className="text-[#5E6B64]">Phone</dt>
                  <dd className="font-medium tabular-nums">{selectedLead.phone}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-[#5E6B64]">Email</dt>
                  <dd className="font-medium">{selectedLead.email}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-[#5E6B64]">Preferred Channel</dt>
                  <dd className="font-medium">{selectedLead.preferred_contact}</dd>
                </div>
                {selectedLead.property_ref && (
                  <div className="flex justify-between py-2">
                    <dt className="text-[#5E6B64]">Property Ref</dt>
                    <dd className="font-medium tabular-nums">
                      {selectedLead.property_ref} — {selectedLead.property_title}
                    </dd>
                  </div>
                )}
                {selectedLead.preferred_date && (
                  <div className="flex justify-between py-2">
                    <dt className="text-[#5E6B64]">Viewing Slot</dt>
                    <dd className="font-medium tabular-nums">
                      {selectedLead.preferred_date} ({selectedLead.preferred_time})
                    </dd>
                  </div>
                )}
                {selectedLead.budget_range && (
                  <div className="flex justify-between py-2">
                    <dt className="text-[#5E6B64]">Budget</dt>
                    <dd className="font-medium">{selectedLead.budget_range}</dd>
                  </div>
                )}
                {selectedLead.timeline && (
                  <div className="flex justify-between py-2">
                    <dt className="text-[#5E6B64]">Timeline</dt>
                    <dd className="font-medium">{selectedLead.timeline}</dd>
                  </div>
                )}
                {selectedLead.utm_source && (
                  <div className="flex justify-between py-2">
                    <dt className="text-[#5E6B64]">Attribution</dt>
                    <dd className="text-xs">
                      {selectedLead.utm_source} / {selectedLead.utm_medium || '—'} /{' '}
                      {selectedLead.utm_campaign || '—'}
                    </dd>
                  </div>
                )}
              </dl>

              {selectedLead.message && (
                <div className="rounded-[10px] border border-[#E2DACC] bg-[#FAF7F2] p-4 text-sm">
                  <p className="text-xs font-semibold uppercase text-[#5E6B64]">Client Message</p>
                  <p className="mt-1 whitespace-pre-line text-[#1C2420]">{selectedLead.message}</p>
                </div>
              )}

              <div className="space-y-4 border-t border-[#E2DACC] pt-4">
                <div>
                  <label htmlFor="lead-status-edit" className="mb-1 block text-sm font-medium">
                    Pipeline Status
                  </label>
                  <Select
                    id="lead-status-edit"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor="lead-notes-edit" className="mb-1 block text-sm font-medium">
                    Internal Advisor Notes
                  </label>
                  <Textarea
                    id="lead-notes-edit"
                    rows={4}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Record call outcomes, feedback, or inspection notes..."
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-[#E2DACC] pt-4">
              <Button variant="outline" onClick={() => setSelectedLead(null)}>
                Close
              </Button>
              <Button onClick={handleSaveLead} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
