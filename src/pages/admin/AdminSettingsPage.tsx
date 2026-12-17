import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/fields';
import { queryKeys, useSiteSettings } from '../../hooks/use-data';
import { saveSiteSettings, type AdminSession } from '../../lib/data-service';
import type { SiteSettings } from '../../types/database';
import { AdminLayout } from './AdminLayout';

export default function AdminSettingsPage({ session }: { session: AdminSession }) {
  const queryClient = useQueryClient();
  const { data: settings } = useSiteSettings();
  const isAdmin = session.profile.role === 'admin';

  const [form, setForm] = useState<SiteSettings>({
    id: 1,
    phone: '',
    whatsapp_number: '',
    email: '',
    address: '',
    office_hours: '',
    map_embed_query: '',
    facebook: '',
    instagram: '',
    linkedin: '',
    x: '',
    cac_number: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      toast.error('Only Principal Admins can modify site settings.');
      return;
    }
    setSaving(true);
    try {
      await saveSiteSettings(form);
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings });
      toast.success('Site settings saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout session={session} title="Site Settings">
      <div className="mx-auto max-w-3xl">
        {!isAdmin && (
          <div className="mb-6 rounded-[10px] border border-[#B8925A] bg-[#EDE3D1]/60 p-4 text-sm text-[#1C2420]">
            You are signed in as an Editor. Only Admin accounts can modify global contact &amp;
            WhatsApp settings.
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-phone" className="mb-1 block text-sm font-medium">
                Office Phone
              </label>
              <Input
                id="st-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
            <div>
              <label htmlFor="st-wa" className="mb-1 block text-sm font-medium">
                WhatsApp Number (digits, e.g. 2348035550194)
              </label>
              <Input
                id="st-wa"
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-email" className="mb-1 block text-sm font-medium">
                Contact Email
              </label>
              <Input
                id="st-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
            <div>
              <label htmlFor="st-cac" className="mb-1 block text-sm font-medium">
                CAC Registration Number
              </label>
              <Input
                id="st-cac"
                value={form.cac_number}
                onChange={(e) => setForm({ ...form, cac_number: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
          </div>

          <div>
            <label htmlFor="st-address" className="mb-1 block text-sm font-medium">
              Office Address
            </label>
            <Textarea
              id="st-address"
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              disabled={!isAdmin}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-hours" className="mb-1 block text-sm font-medium">
                Office Hours
              </label>
              <Input
                id="st-hours"
                value={form.office_hours}
                onChange={(e) => setForm({ ...form, office_hours: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
            <div>
              <label htmlFor="st-map" className="mb-1 block text-sm font-medium">
                Google Maps Search Query
              </label>
              <Input
                id="st-map"
                value={form.map_embed_query}
                onChange={(e) => setForm({ ...form, map_embed_query: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-ig" className="mb-1 block text-sm font-medium">
                Instagram URL
              </label>
              <Input
                id="st-ig"
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
            <div>
              <label htmlFor="st-li" className="mb-1 block text-sm font-medium">
                LinkedIn URL
              </label>
              <Input
                id="st-li"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
            <div>
              <label htmlFor="st-fb" className="mb-1 block text-sm font-medium">
                Facebook URL
              </label>
              <Input
                id="st-fb"
                value={form.facebook}
                onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
            <div>
              <label htmlFor="st-x" className="mb-1 block text-sm font-medium">
                X (Twitter) URL
              </label>
              <Input
                id="st-x"
                value={form.x}
                onChange={(e) => setForm({ ...form, x: e.target.value })}
                disabled={!isAdmin}
              />
            </div>
          </div>

          {isAdmin && (
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Site Settings'}
            </Button>
          )}
        </form>
      </div>
    </AdminLayout>
  );
}
