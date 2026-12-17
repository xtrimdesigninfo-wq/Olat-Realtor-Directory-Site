import { Building2, Calendar, Star, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Skeleton } from '../../components/ui/skeleton';
import { useLeads, useProperties } from '../../hooks/use-data';
import { formatDateShort } from '../../lib/formatters';
import type { AdminSession } from '../../lib/data-service';
import { AdminLayout } from './AdminLayout';

export default function AdminDashboardPage({ session }: { session: AdminSession }) {
  const { data: properties, isLoading: propsLoading } = useProperties(true);
  const { data: leads, isLoading: leadsLoading } = useLeads();

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 86400000;
  const thirtyDaysAgo = now - 30 * 86400000;

  const newLeadsThisWeek = (leads || []).filter(
    (l) => new Date(l.created_at).getTime() >= sevenDaysAgo
  ).length;

  const viewingRequestsThisMonth = (leads || []).filter(
    (l) => l.type === 'viewing' && new Date(l.created_at).getTime() >= thirtyDaysAgo
  ).length;

  const publishedListings = (properties || []).filter((p) => p.status === 'published').length;
  const featuredListings = (properties || []).filter(
    (p) => p.status === 'published' && p.is_featured
  ).length;

  const recentLeads = (leads || []).slice(0, 6);

  return (
    <AdminLayout session={session} title="Dashboard Overview">
      <div className="space-y-8">
        {/* Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'New Leads (7 Days)',
              value: newLeadsThisWeek,
              icon: Users,
              loading: leadsLoading,
            },
            {
              label: 'Viewing Requests (30 Days)',
              value: viewingRequestsThisMonth,
              icon: Calendar,
              loading: leadsLoading,
            },
            {
              label: 'Published Listings',
              value: publishedListings,
              icon: Building2,
              loading: propsLoading,
            },
            {
              label: 'Featured Listings',
              value: featuredListings,
              icon: Star,
              loading: propsLoading,
            },
          ].map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="rounded-[12px] border border-[#E2DACC] bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                    {metric.label}
                  </p>
                  <Icon className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                </div>
                {metric.loading ? (
                  <Skeleton className="mt-3 h-9 w-16" />
                ) : (
                  <p className="mt-2 text-3xl font-semibold text-[#0F3D2E] tabular-nums">
                    {metric.value}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Recent Leads */}
        <div className="rounded-[12px] border border-[#E2DACC] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2DACC] px-6 py-4">
            <h2 className="text-base font-semibold text-[#1C2420]">Recent Leads</h2>
            <Link
              to="/admin/leads"
              className="text-xs font-semibold text-[#0F3D2E] hover:underline"
            >
              Manage all leads &rarr;
            </Link>
          </div>

          {leadsLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : recentLeads.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5E6B64]">
              No enquiries logged yet. New submissions will appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2DACC] bg-[#FAF7F2] text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                  <tr>
                    <th className="px-6 py-3">Client</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Phone</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DACC]">
                  {recentLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-6 py-3.5 font-medium text-[#1C2420]">
                        {lead.full_name}
                      </td>
                      <td className="px-6 py-3.5 capitalize text-[#5E6B64]">{lead.type}</td>
                      <td className="px-6 py-3.5 tabular-nums text-[#5E6B64]">{lead.phone}</td>
                      <td className="px-6 py-3.5 capitalize text-[#0F3D2E] font-medium">
                        {lead.status.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-3.5 tabular-nums text-[#5E6B64]">
                        {formatDateShort(lead.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
