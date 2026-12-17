import { useQueryClient } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/fields';
import { queryKeys, useHomepageContent } from '../../hooks/use-data';
import { saveHomepageContent, type AdminSession } from '../../lib/data-service';
import type { HomepageStat } from '../../types/database';
import { AdminLayout } from './AdminLayout';

export default function AdminHomepagePage({ session }: { session: AdminSession }) {
  const queryClient = useQueryClient();
  const { data: content } = useHomepageContent();

  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroImage, setHeroImage] = useState('');
  const [stats, setStats] = useState<HomepageStat[]>([]);
  const [finalTitle, setFinalTitle] = useState('');
  const [finalSubtitle, setFinalSubtitle] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (content) {
      setHeroTitle(content.hero_title);
      setHeroSubtitle(content.hero_subtitle);
      setHeroImage(content.hero_image_url);
      setStats(content.stats || []);
      setFinalTitle(content.final_cta_title);
      setFinalSubtitle(content.final_cta_subtitle);
    }
  }, [content]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveHomepageContent({
        id: 1,
        hero_title: heroTitle,
        hero_subtitle: heroSubtitle,
        hero_image_url: heroImage,
        stats,
        final_cta_title: finalTitle,
        final_cta_subtitle: finalSubtitle,
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.homepage });
      toast.success('Homepage content updated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout session={session} title="Homepage Content Editor">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex justify-end">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Open Live Homepage Preview</span>
          </Link>
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8"
        >
          <div>
            <label htmlFor="hp-title" className="mb-1 block text-sm font-medium">
              Hero Headline
            </label>
            <Input
              id="hp-title"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="hp-subtitle" className="mb-1 block text-sm font-medium">
              Hero Subtitle
            </label>
            <Textarea
              id="hp-subtitle"
              rows={3}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="hp-img" className="mb-1 block text-sm font-medium">
              Hero Image URL
            </label>
            <Input
              id="hp-img"
              value={heroImage}
              onChange={(e) => setHeroImage(e.target.value)}
              required
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5E6B64]">
              Trust Strip Stats
            </h2>
            {stats.map((st, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-3">
                <Input
                  value={st.value}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                    )
                  }
                  placeholder="Stat value (e.g. 340+)"
                  aria-label={`Stat ${idx + 1} value`}
                />
                <Input
                  value={st.label}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                    )
                  }
                  placeholder="Stat label"
                  aria-label={`Stat ${idx + 1} label`}
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="hp-cta-title" className="mb-1 block text-sm font-medium">
              Final CTA Headline
            </label>
            <Input
              id="hp-cta-title"
              value={finalTitle}
              onChange={(e) => setFinalTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="hp-cta-sub" className="mb-1 block text-sm font-medium">
              Final CTA Subtitle
            </label>
            <Textarea
              id="hp-cta-sub"
              rows={2}
              value={finalSubtitle}
              onChange={(e) => setFinalSubtitle(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Homepage Content'}
          </Button>
        </form>
      </div>
    </AdminLayout>
  );
}
