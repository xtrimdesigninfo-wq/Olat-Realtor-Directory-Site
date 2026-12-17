import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, GripVertical, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input, Select, Textarea } from '../../components/ui/fields';
import { useCategories, useLocations, usePropertyById } from '../../hooks/use-data';
import { saveProperty, uploadPropertyImage, type AdminSession } from '../../lib/data-service';
import { slugify } from '../../lib/formatters';
import { propertyFormSchema, type PropertyFormInput } from '../../lib/validation';
import { AdminLayout } from './AdminLayout';

interface DraftImage {
  id?: string;
  storage_path: string;
  url: string;
  alt_text: string;
}

export default function AdminPropertyFormPage({ session }: { session: AdminSession }) {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: existing, isLoading: loadingExisting } = usePropertyById(id || '');
  const { data: categories } = useCategories();
  const { data: locations } = useLocations(true);

  const [images, setImages] = useState<DraftImage[]>([]);
  const [slugTouched, setSlugTouched] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [imagesDirty, setImagesDirty] = useState(false);
  const savedGuardRef = useState(() => ({ current: false }))[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PropertyFormInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(propertyFormSchema as any),
    defaultValues: {
      title: '',
      slug: '',
      description: '',
      listing_type: 'sale',
      category_id: '',
      location_id: '',
      address: '',
      latitude: null,
      longitude: null,
      price: 0,
      price_period: 'total',
      agency_fee: 0,
      legal_fee: 0,
      caution_fee: 0,
      bedrooms: 0,
      bathrooms: 0,
      toilets: 0,
      size_sqm: null,
      parking_spaces: 0,
      amenities_text: '',
      title_document: 'C of O',
      is_verified: true,
      verified_at: new Date().toISOString().split('T')[0],
      is_featured: false,
      status: 'draft',
      video_url: '',
      meta_title: '',
      meta_description: '',
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        title: existing.title,
        slug: existing.slug,
        description: existing.description,
        listing_type: existing.listing_type,
        category_id: existing.category_id,
        location_id: existing.location_id,
        address: existing.address,
        latitude: existing.latitude,
        longitude: existing.longitude,
        price: existing.price,
        price_period: existing.price_period,
        agency_fee: existing.agency_fee,
        legal_fee: existing.legal_fee,
        caution_fee: existing.caution_fee,
        bedrooms: existing.bedrooms,
        bathrooms: existing.bathrooms,
        toilets: existing.toilets,
        size_sqm: existing.size_sqm,
        parking_spaces: existing.parking_spaces,
        amenities_text: existing.amenities.join(', '),
        title_document: existing.title_document,
        is_verified: existing.is_verified,
        verified_at: existing.verified_at || '',
        is_featured: existing.is_featured,
        status: existing.status,
        video_url: existing.video_url || '',
        meta_title: existing.meta_title || '',
        meta_description: existing.meta_description || '',
      });
      setImages(
        (existing.images || []).map((img) => ({
          id: img.id,
          storage_path: img.storage_path,
          url: img.url,
          alt_text: img.alt_text,
        }))
      );
      setSlugTouched(true);
    } else if (!isEditing && categories?.length && locations?.length) {
      setValue('category_id', categories[0].id);
      setValue('location_id', locations[0].id);
    }
  }, [existing, isEditing, categories, locations, reset, setValue]);

  const titleValue = watch('title');
  const slugValue = watch('slug');

  useEffect(() => {
    if (!slugTouched && titleValue) {
      setValue('slug', slugify(titleValue), { shouldValidate: false });
    }
  }, [titleValue, slugTouched, setValue]);

  const hasUnsavedChanges = isDirty || imagesDirty;
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e: BeforeUnloadEvent) => {
      if (savedGuardRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges, savedGuardRef]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const slug = slugValue || slugify(titleValue || 'property');
      const uploaded: DraftImage[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadPropertyImage(file, slug);
        uploaded.push({
          storage_path: res.storage_path,
          url: res.url,
          alt_text: titleValue || file.name.replace(/\.[^/.]+$/, ''),
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
      setImagesDirty(true);
      toast.success(`${uploaded.length} image(s) compressed to WebP and uploaded.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
    setImagesDirty(true);
  };

  const onSaveWithStatus = (targetStatus: PropertyFormInput['status']) =>
    handleSubmit(async (data) => {
      try {
        const amenities = (data.amenities_text || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        await saveProperty({
          id: existing?.id,
          title: data.title,
          slug: data.slug,
          description: data.description,
          listing_type: data.listing_type,
          category_id: data.category_id,
          location_id: data.location_id,
          address: data.address,
          latitude: data.latitude,
          longitude: data.longitude,
          price: data.price,
          price_period: data.price_period,
          agency_fee: data.agency_fee,
          legal_fee: data.legal_fee,
          caution_fee: data.caution_fee,
          bedrooms: data.bedrooms,
          bathrooms: data.bathrooms,
          toilets: data.toilets,
          size_sqm: data.size_sqm,
          parking_spaces: data.parking_spaces,
          amenities,
          title_document: data.title_document,
          is_verified: data.is_verified,
          verified_at: data.verified_at || null,
          is_featured: data.is_featured,
          status: targetStatus,
          video_url: data.video_url || null,
          meta_title: data.meta_title || null,
          meta_description: data.meta_description || null,
          images: images.map((img, i) => ({
            id: img.id,
            storage_path: img.storage_path,
            url: img.url,
            alt_text: img.alt_text,
            sort_order: i,
          })),
        });

        await queryClient.invalidateQueries({ queryKey: ['properties'] });
        savedGuardRef.current = true;
        setImagesDirty(false);
        reset(data, { keepValues: true });
        toast.success(
          targetStatus === 'published' ? 'Property published live.' : 'Property saved.'
        );
        navigate('/admin/properties');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Unable to save property.');
      }
    });

  const handleBack = () => {
    if (
      hasUnsavedChanges &&
      !window.confirm('You have unsaved changes. Leave this editor anyway?')
    ) {
      return;
    }
    navigate('/admin/properties');
  };

  if (isEditing && loadingExisting) {
    return (
      <AdminLayout session={session} title="Loading Property...">
        <div className="p-6 text-sm text-[#5E6B64]">Loading property record...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      session={session}
      title={isEditing ? `Edit Property (${existing?.reference_code || ''})` : 'New Property'}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Properties</span>
          </button>
          {hasUnsavedChanges && (
            <span className="text-xs font-medium text-[#B8925A]">Unsaved changes</span>
          )}
        </div>

        <form className="space-y-8 rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8">
          {/* Basic Info */}
          <div className="space-y-4">
            <h2 className="border-b border-[#E2DACC] pb-2 text-lg font-semibold text-[#1C2420]">
              Core Listing Details
            </h2>

            <div>
              <label htmlFor="prop-title" className="mb-1 block text-sm font-medium">
                Property Title *
              </label>
              <Input id="prop-title" {...register('title')} placeholder="e.g. 5-Bedroom Contemporary Villa in Lekki Phase 1" />
              {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prop-slug" className="mb-1 block text-sm font-medium">
                  URL Slug *
                </label>
                <Input
                  id="prop-slug"
                  {...register('slug')}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setValue('slug', e.target.value);
                  }}
                />
                {errors.slug && <p className="mt-1 text-xs text-red-700">{errors.slug.message}</p>}
              </div>

              <div>
                <label htmlFor="prop-listing-type" className="mb-1 block text-sm font-medium">
                  Listing Type *
                </label>
                <Select id="prop-listing-type" {...register('listing_type')}>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                  <option value="lease">Commercial Lease</option>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prop-category" className="mb-1 block text-sm font-medium">
                  Category *
                </label>
                <Select id="prop-category" {...register('category_id')}>
                  {(categories || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label htmlFor="prop-location" className="mb-1 block text-sm font-medium">
                  Location *
                </label>
                <Select id="prop-location" {...register('location_id')}>
                  {(locations || []).map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.state})
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label htmlFor="prop-address" className="mb-1 block text-sm font-medium">
                Street Address / Estate *
              </label>
              <Input id="prop-address" {...register('address')} />
              {errors.address && (
                <p className="mt-1 text-xs text-red-700">{errors.address.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prop-lat" className="mb-1 block text-sm font-medium">
                  Latitude (Optional)
                </label>
                <Input id="prop-lat" type="number" step="any" {...register('latitude')} />
              </div>
              <div>
                <label htmlFor="prop-lng" className="mb-1 block text-sm font-medium">
                  Longitude (Optional)
                </label>
                <Input id="prop-lng" type="number" step="any" {...register('longitude')} />
              </div>
            </div>

            <div>
              <label htmlFor="prop-desc" className="mb-1 block text-sm font-medium">
                Description *
              </label>
              <Textarea id="prop-desc" rows={5} {...register('description')} />
              {errors.description && (
                <p className="mt-1 text-xs text-red-700">{errors.description.message}</p>
              )}
            </div>
          </div>

          {/* Pricing & Package */}
          <div className="space-y-4">
            <h2 className="border-b border-[#E2DACC] pb-2 text-lg font-semibold text-[#1C2420]">
              Pricing &amp; Transparent Fee Breakdown
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prop-price" className="mb-1 block text-sm font-medium">
                  Price (₦) *
                </label>
                <Input id="prop-price" type="number" min={0} {...register('price')} />
              </div>
              <div>
                <label htmlFor="prop-period" className="mb-1 block text-sm font-medium">
                  Price Period *
                </label>
                <Select id="prop-period" {...register('price_period')}>
                  <option value="total">Total Price (Sale)</option>
                  <option value="per_year">Per Year (Rental)</option>
                  <option value="per_month">Per Month</option>
                  <option value="per_sqm">Per sqm</option>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="prop-agency" className="mb-1 block text-sm font-medium">
                  Agency Fee (₦)
                </label>
                <Input id="prop-agency" type="number" min={0} {...register('agency_fee')} />
              </div>
              <div>
                <label htmlFor="prop-legal" className="mb-1 block text-sm font-medium">
                  Legal Fee (₦)
                </label>
                <Input id="prop-legal" type="number" min={0} {...register('legal_fee')} />
              </div>
              <div>
                <label htmlFor="prop-caution" className="mb-1 block text-sm font-medium">
                  Caution Fee (₦)
                </label>
                <Input id="prop-caution" type="number" min={0} {...register('caution_fee')} />
              </div>
            </div>
          </div>

          {/* Specs & Title */}
          <div className="space-y-4">
            <h2 className="border-b border-[#E2DACC] pb-2 text-lg font-semibold text-[#1C2420]">
              Specifications &amp; Title Verification
            </h2>

            <div className="grid gap-4 sm:grid-cols-5">
              <div>
                <label htmlFor="prop-beds" className="mb-1 block text-xs font-medium uppercase">
                  Bedrooms
                </label>
                <Input id="prop-beds" type="number" min={0} {...register('bedrooms')} />
              </div>
              <div>
                <label htmlFor="prop-baths" className="mb-1 block text-xs font-medium uppercase">
                  Bathrooms
                </label>
                <Input id="prop-baths" type="number" min={0} {...register('bathrooms')} />
              </div>
              <div>
                <label htmlFor="prop-toilets" className="mb-1 block text-xs font-medium uppercase">
                  Toilets
                </label>
                <Input id="prop-toilets" type="number" min={0} {...register('toilets')} />
              </div>
              <div>
                <label htmlFor="prop-size" className="mb-1 block text-xs font-medium uppercase">
                  Size (sqm)
                </label>
                <Input id="prop-size" type="number" min={0} {...register('size_sqm')} />
              </div>
              <div>
                <label htmlFor="prop-parking" className="mb-1 block text-xs font-medium uppercase">
                  Parking
                </label>
                <Input id="prop-parking" type="number" min={0} {...register('parking_spaces')} />
              </div>
            </div>

            <div>
              <label htmlFor="prop-amenities" className="mb-1 block text-sm font-medium">
                Amenities (comma-separated)
              </label>
              <Input
                id="prop-amenities"
                {...register('amenities_text')}
                placeholder="Swimming Pool, Fitted Kitchen, 24/7 Security, BQ"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="prop-doc" className="mb-1 block text-sm font-medium">
                  Title Document *
                </label>
                <Select id="prop-doc" {...register('title_document')}>
                  <option value="C of O">C of O</option>
                  <option value="Governor's Consent">Governor&apos;s Consent</option>
                  <option value="Deed of Assignment">Deed of Assignment</option>
                  <option value="Registered Survey">Registered Survey</option>
                  <option value="Excision">Excision</option>
                  <option value="Gazette">Gazette</option>
                  <option value="Other">Other</option>
                </Select>
              </div>
              <div>
                <label htmlFor="prop-verified-at" className="mb-1 block text-sm font-medium">
                  Last Verified Date
                </label>
                <Input id="prop-verified-at" type="date" {...register('verified_at')} />
              </div>
              <div>
                <label htmlFor="prop-video" className="mb-1 block text-sm font-medium">
                  Video Tour URL (Optional)
                </label>
                <Input id="prop-video" type="url" {...register('video_url')} />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" className="h-4 w-4" {...register('is_verified')} />
                <span>Title Verified by Legal Desk</span>
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" className="h-4 w-4" {...register('is_featured')} />
                <span>Feature on Homepage</span>
              </label>
            </div>
          </div>

          {/* Multi-Image Drag-and-Drop Upload */}
          <div className="space-y-4">
            <h2 className="border-b border-[#E2DACC] pb-2 text-lg font-semibold text-[#1C2420]">
              Property Photos (Auto-compressed to max 1920px WebP)
            </h2>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFilesSelected(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#E2DACC] bg-[#FAF7F2] p-8 text-center transition-colors hover:border-[#0F3D2E]"
            >
              <UploadCloud className="h-8 w-8 text-[#0F3D2E]" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-[#1C2420]">
                {uploading ? 'Compressing & uploading...' : 'Drag and drop photos here, or click to select'}
              </p>
              <p className="mt-1 text-xs text-[#5E6B64]">JPEG, PNG, or WebP · Max 5MB per image</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="sr-only"
              />
            </label>

            {images.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img.storage_path}-${idx}`}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIdx !== null && dragIdx !== idx) moveImage(dragIdx, idx);
                      setDragIdx(null);
                    }}
                    className="rounded-[10px] border border-[#E2DACC] bg-[#FAF7F2] p-3"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-[#EDE3D1]">
                      <img src={img.url} alt={img.alt_text} className="h-full w-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute left-2 top-2 rounded bg-[#0F3D2E] px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                          Cover
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 space-y-2">
                      <Input
                        value={img.alt_text}
                        onChange={(e) => {
                          const val = e.target.value;
                          setImages((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, alt_text: val } : item))
                          );
                          setImagesDirty(true);
                        }}
                        placeholder="Image alt description"
                        aria-label={`Alt text for image ${idx + 1}`}
                        className="h-9 text-xs"
                      />

                      <div className="flex items-center justify-between gap-1 text-xs">
                        <div className="flex items-center gap-1">
                          <GripVertical className="h-4 w-4 text-[#5E6B64]" aria-hidden="true" />
                          <button
                            type="button"
                            onClick={() => moveImage(idx, idx - 1)}
                            disabled={idx === 0}
                            aria-label="Move image left"
                            className="rounded border border-[#E2DACC] bg-white p-1 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(idx, idx + 1)}
                            disabled={idx === images.length - 1}
                            aria-label="Move image right"
                            className="rounded border border-[#E2DACC] bg-white p-1 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => moveImage(idx, 0)}
                              className="rounded border border-[#E2DACC] bg-white px-2 py-1 font-medium text-[#0F3D2E] cursor-pointer"
                            >
                              Set Cover
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setImages((prev) => prev.filter((_, i) => i !== idx));
                            setImagesDirty(true);
                          }}
                          aria-label={`Remove image ${idx + 1}`}
                          className="rounded p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SEO */}
          <div className="space-y-4">
            <h2 className="border-b border-[#E2DACC] pb-2 text-lg font-semibold text-[#1C2420]">
              SEO Overrides (Optional)
            </h2>
            <div>
              <label htmlFor="prop-meta-title" className="mb-1 block text-sm font-medium">
                Meta Title
              </label>
              <Input id="prop-meta-title" {...register('meta_title')} />
            </div>
            <div>
              <label htmlFor="prop-meta-desc" className="mb-1 block text-sm font-medium">
                Meta Description
              </label>
              <Textarea id="prop-meta-desc" rows={2} {...register('meta_description')} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2DACC] pt-6">
            <Button type="button" variant="outline" onClick={handleBack}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={isSubmitting || uploading}
              onClick={onSaveWithStatus('draft')}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              disabled={isSubmitting || uploading}
              onClick={onSaveWithStatus('published')}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                'Publish Property'
              )}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
