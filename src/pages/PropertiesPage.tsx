import { Filter, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CompareInlineBar } from '../components/CompareModal';
import { LeadForm } from '../components/LeadForm';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyFilterSidebar } from '../components/PropertyFilterSidebar';
import { SeoHead } from '../components/SeoHead';
import { Button } from '../components/ui/button';
import { Select } from '../components/ui/fields';
import { Skeleton } from '../components/ui/skeleton';
import { useLocations, useProperties } from '../hooks/use-data';
import { formatNaira } from '../lib/formatters';
import {
  filterAndSortProperties,
  paginateItems,
  parsePropertyFilters,
  serializePropertyFilters,
} from '../lib/property-filters';
import type {
  ListingType,
  PropertyFilters,
  PropertySortOption,
} from '../types/database';

interface PropertiesPageProps {
  presetType?: ListingType;
  presetCategory?: string;
  heading?: string;
  subtitle?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export default function PropertiesPage({
  presetType,
  presetCategory,
  heading = 'Verified Properties in Nigeria',
  subtitle = 'Every listing below is screened for authentic title documentation and transparent transaction terms.',
  seoTitle = 'Verified Properties for Sale & Rent | Olat Realtors',
  seoDescription = 'Browse verified houses, apartments, commercial spaces, and titled land across Lagos and Abuja.',
}: PropertiesPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { data: properties, isLoading } = useProperties(false);
  const { data: locations } = useLocations();

  const parsed = useMemo(() => {
    const base = parsePropertyFilters(searchParams);
    if (presetType && !base.type) base.type = presetType;
    if (presetCategory && !base.category) base.category = presetCategory;
    return base;
  }, [searchParams, presetType, presetCategory]);

  const updateFilter = (patch: Partial<PropertyFilters>) => {
    const next: PropertyFilters = {
      ...parsed,
      ...patch,
      page: patch.page !== undefined ? patch.page : 1,
    };
    setSearchParams(serializePropertyFilters(next), { replace: true });
  };

  const clearCategory = () => {
    const next: PropertyFilters = { ...parsed, category: '', page: 1 };
    const params = serializePropertyFilters(next);
    if (presetCategory) {
      const qs = params.toString();
      navigate(qs ? `/properties?${qs}` : '/properties');
    } else {
      setSearchParams(params, { replace: true });
    }
  };

  const clearType = () => {
    const next: PropertyFilters = { ...parsed, type: '', page: 1 };
    const params = serializePropertyFilters(next);
    if (presetType) {
      const qs = params.toString();
      navigate(qs ? `/properties?${qs}` : '/properties');
    } else {
      setSearchParams(params, { replace: true });
    }
  };

  const resetFilters = () => {
    const base: PropertyFilters = {};
    if (presetType) base.type = presetType;
    if (presetCategory) base.category = presetCategory;
    setSearchParams(serializePropertyFilters(base), { replace: true });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (parsed.q?.trim()) count += 1;
    if (parsed.location) count += 1;
    if (parsed.category) count += 1;
    if (parsed.minPrice || parsed.maxPrice) count += 1;
    if (parsed.type) count += 1;
    if (parsed.bedrooms) count += 1;
    if (parsed.bathrooms) count += 1;
    if (parsed.titleDocument) count += 1;
    return count;
  }, [parsed]);

  const hasResettableFilters = useMemo(() => {
    if (parsed.q?.trim()) return true;
    if (parsed.location) return true;
    if (parsed.minPrice || parsed.maxPrice) return true;
    if (parsed.bedrooms || parsed.bathrooms || parsed.titleDocument) return true;
    if (parsed.sort && parsed.sort !== 'newest') return true;
    if (parsed.category && parsed.category !== presetCategory) return true;
    if (parsed.type && parsed.type !== presetType) return true;
    return false;
  }, [parsed, presetCategory, presetType]);

  const activeSummaryParts = useMemo(() => {
    const parts: string[] = [];
    if (parsed.location) {
      if (parsed.location === 'lagos') parts.push('Location: Lagos');
      else if (parsed.location === 'abuja') parts.push('Location: Abuja');
      else {
        const match = (locations || []).find((l) => l.slug === parsed.location);
        parts.push(`Location: ${match ? match.name : parsed.location}`);
      }
    }
    if (parsed.category) {
      const catLabels: Record<string, string> = {
        villa: 'Villa',
        houses: 'Villa',
        apartments: 'Apartment',
        apartment: 'Apartment',
        commercial: 'Commercial',
        land: 'Land',
      };
      parts.push(`Type: ${catLabels[parsed.category.toLowerCase()] || parsed.category}`);
    }
    if (parsed.minPrice || parsed.maxPrice) {
      const minStr = parsed.minPrice ? formatNaira(parsed.minPrice) : '₦0';
      const maxStr = parsed.maxPrice ? formatNaira(parsed.maxPrice) : 'Any';
      parts.push(`Price: ${minStr} – ${maxStr}`);
    }
    if (parsed.type) {
      const typeLabels: Record<ListingType, string> = {
        sale: 'For Sale',
        rent: 'For Rent',
        lease: 'Commercial Lease',
      };
      parts.push(typeLabels[parsed.type]);
    }
    if (parsed.bedrooms) parts.push(`${parsed.bedrooms}+ Beds`);
    if (parsed.bathrooms) parts.push(`${parsed.bathrooms}+ Baths`);
    if (parsed.titleDocument) parts.push(`Title: ${parsed.titleDocument}`);
    if (parsed.q?.trim()) parts.push(`Keyword: "${parsed.q.trim()}"`);
    return parts;
  }, [parsed, locations]);

  const filtered = useMemo(
    () => filterAndSortProperties(properties || [], parsed, false),
    [properties, parsed]
  );

  const paginated = useMemo(
    () => paginateItems(filtered, parsed.page || 1),
    [filtered, parsed.page]
  );

  return (
    <>
      <SeoHead title={seoTitle} description={seoDescription} />

      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]/65 py-10 sm:py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Verified Inventory
          </p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-tight text-[#1C2420] sm:text-[42px] [text-wrap:balance]">
            {heading}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#5E6B64]">{subtitle}</p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-10 sm:py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {/* Mobile Filter Toggle Row */}
          <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={mobileFiltersOpen}
              aria-controls="listings-filter-sidebar"
              onClick={() => setMobileFiltersOpen((v) => !v)}
            >
              {mobileFiltersOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {mobileFiltersOpen
                  ? 'Hide Filters'
                  : activeFilterCount > 0
                    ? `Filters (${activeFilterCount})`
                    : 'Filters'}
              </span>
            </Button>

            {hasResettableFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-[296px_minmax(0,1fr)] lg:items-start">
            {/* Left Filter Sidebar */}
            <aside
              id="listings-filter-sidebar"
              aria-label="Property filters"
              className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:sticky lg:top-24 lg:block`}
            >
              <PropertyFilterSidebar
                filters={parsed}
                allProperties={properties || []}
                locations={locations || []}
                onUpdate={updateFilter}
                onClearCategory={clearCategory}
                onClearType={clearType}
                onReset={resetFilters}
                hasActiveFilters={hasResettableFilters}
              />
            </aside>

            {/* Right Listings Grid & Controls */}
            <div className="min-w-0">
              <CompareInlineBar />
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DACC] pb-4">
                <div>
                  <p className="text-sm font-medium text-[#5E6B64] tabular-nums">
                    Showing{' '}
                    <span className="font-semibold text-[#1C2420]">{paginated.totalCount}</span>{' '}
                    verified {paginated.totalCount === 1 ? 'property' : 'properties'}
                  </p>
                  {activeSummaryParts.length > 0 && (
                    <p className="mt-1 text-xs text-[#5E6B64]">
                      {activeSummaryParts.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {hasResettableFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6B64] hover:text-[#0F3D2E]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset filters</span>
                    </button>
                  )}
                  <label
                    htmlFor="sort-select"
                    className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
                  >
                    Sort
                  </label>
                  <Select
                    id="sort-select"
                    value={parsed.sort || 'newest'}
                    onChange={(e) =>
                      updateFilter({ sort: e.target.value as PropertySortOption })
                    }
                    className="h-10 w-44 text-sm"
                  >
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </Select>
                </div>
              </div>

              {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-[390px] w-full" />
                  ))}
                </div>
              ) : paginated.items.length > 0 ? (
                <>
                  <div className="grid gap-6 md:grid-cols-2">
                    {paginated.items.map((property) => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>

                  {paginated.totalPages > 1 && (
                    <nav
                      aria-label="Listings pagination"
                      className="mt-12 flex items-center justify-center gap-2"
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={paginated.currentPage <= 1}
                        onClick={() => updateFilter({ page: paginated.currentPage - 1 })}
                      >
                        Previous
                      </Button>
                      <span className="px-4 text-sm font-medium text-[#1C2420] tabular-nums">
                        Page {paginated.currentPage} of {paginated.totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={paginated.currentPage >= paginated.totalPages}
                        onClick={() => updateFilter({ page: paginated.currentPage + 1 })}
                      >
                        Next
                      </Button>
                    </nav>
                  )}
                </>
              ) : (
                <div className="rounded-[12px] border border-[#E2DACC] bg-white p-8 sm:p-10">
                  <div className="grid gap-10 lg:grid-cols-2">
                    <div>
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#EDE3D1] text-[#0F3D2E]">
                        <Filter className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h2 className="mt-4 text-2xl font-semibold text-[#1C2420]">
                        No exact match on the public board yet
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#5E6B64]">
                        Several of our verified Lekki, Ikoyi, Victoria Island, and Abuja properties
                        are placed privately before public release. Tell us what you’re looking for
                        and an advisor will send matching verified options within 24 hours.
                      </p>
                      <Button variant="outline" className="mt-5" onClick={resetFilters}>
                        Clear All Filters
                      </Button>
                    </div>

                    <div className="rounded-[12px] border border-[#E2DACC] bg-[#FAF7F2] p-6">
                      <h3 className="mb-4 text-lg font-medium text-[#1C2420]">
                        Tell us what you’re looking for
                      </h3>
                      <LeadForm
                        mode="consultation"
                        defaultService="Property Sales & Purchase"
                        submitLabel="Request Matching Properties"
                        compact
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
