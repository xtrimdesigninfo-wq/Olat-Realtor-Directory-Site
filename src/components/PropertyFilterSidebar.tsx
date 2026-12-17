import { RotateCcw, Search } from 'lucide-react';
import { formatNaira } from '../lib/formatters';
import { matchesPropertyCategory, matchesPropertyLocation } from '../lib/property-filters';
import type {
  ListingType,
  LocationItem,
  Property,
  PropertyFilters,
  TitleDocument,
} from '../types/database';
import { Input, Select } from './ui/fields';

const TITLE_DOCS: TitleDocument[] = [
  'C of O',
  "Governor's Consent",
  'Deed of Assignment',
  'Registered Survey',
  'Excision',
  'Gazette',
  'Other',
];

export const PRICE_RANGE_PRESETS: Array<{
  id: string;
  label: string;
  min?: number;
  max?: number;
}> = [
  { id: 'any', label: 'Any Price', min: undefined, max: undefined },
  { id: 'under-50m', label: 'Under ₦50M', min: undefined, max: 50_000_000 },
  { id: '50m-200m', label: '₦50M – ₦200M', min: 50_000_000, max: 200_000_000 },
  { id: '200m-500m', label: '₦200M – ₦500M', min: 200_000_000, max: 500_000_000 },
  { id: '500m-plus', label: '₦500M+', min: 500_000_000, max: undefined },
];

export const PROPERTY_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All Property Types' },
  { value: 'villa', label: 'Villa' },
  { value: 'apartments', label: 'Apartment' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'land', label: 'Land' },
];

export const CITY_LOCATION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All Locations' },
  { value: 'lagos', label: 'Lagos' },
  { value: 'abuja', label: 'Abuja' },
];

interface PropertyFilterSidebarProps {
  filters: PropertyFilters;
  allProperties: Property[];
  locations: LocationItem[];
  onUpdate: (patch: Partial<PropertyFilters>) => void;
  onClearCategory?: () => void;
  onClearType?: () => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export function PropertyFilterSidebar({
  filters,
  allProperties,
  locations,
  onUpdate,
  onClearCategory,
  onClearType,
  onReset,
  hasActiveFilters,
}: PropertyFilterSidebarProps) {
  const publishedProperties = allProperties.filter((p) => p.status === 'published');

  const isCategoryChecked = (optionValue: string): boolean => {
    const current = (filters.category || '').toLowerCase();
    if (!optionValue) return !current || current === 'all';
    if (optionValue === 'villa') return current === 'villa' || current === 'houses';
    if (optionValue === 'apartments') return current === 'apartments' || current === 'apartment';
    return current === optionValue;
  };

  const isCityChecked = (cityValue: string): boolean => {
    const current = (filters.location || '').toLowerCase();
    if (!cityValue) return !current;
    return current === cityValue;
  };

  const isPricePresetChecked = (preset: { min?: number; max?: number }): boolean => {
    return (filters.minPrice ?? undefined) === preset.min && (filters.maxPrice ?? undefined) === preset.max;
  };

  const getLocationCount = (cityValue: string) => {
    if (!cityValue) return publishedProperties.length;
    return publishedProperties.filter((p) => matchesPropertyLocation(p, cityValue)).length;
  };

  const getTypeCount = (typeValue: string) => {
    if (!typeValue) return publishedProperties.length;
    return publishedProperties.filter((p) => matchesPropertyCategory(p, typeValue)).length;
  };

  return (
    <div className="rounded-[12px] border border-[#E2DACC] bg-white p-5">
      <div className="flex items-center justify-between border-b border-[#E2DACC] pb-4">
        <h2 className="text-base font-semibold text-[#1C2420]">Filter Properties</h2>
        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:underline disabled:cursor-not-allowed disabled:text-[#5E6B64]/50 disabled:no-underline"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Keyword Search */}
      <div className="mt-5">
        <label
          htmlFor="sidebar-keyword"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
        >
          Keyword or Ref Code
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#5E6B64]"
            aria-hidden="true"
          />
          <Input
            id="sidebar-keyword"
            value={filters.q || ''}
            onChange={(e) => onUpdate({ q: e.target.value })}
            placeholder="e.g. Lekki, Pool, OLT-0001"
            className="pl-9"
          />
        </div>
      </div>

      {/* Location Filter (Lagos / Abuja + Area selector) */}
      <div className="mt-6 border-t border-[#E2DACC] pt-5">
        <fieldset>
          <legend className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
            Location
          </legend>
          <div className="mt-2.5 space-y-1">
            {CITY_LOCATION_OPTIONS.map((opt) => {
              const checked = isCityChecked(opt.value);
              const count = getLocationCount(opt.value);
              return (
                <label
                  key={opt.label}
                  className={`flex min-h-[40px] cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 text-sm transition-colors ${
                    checked
                      ? 'bg-[#EDE3D1]/70 font-semibold text-[#0F3D2E]'
                      : 'text-[#1C2420] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="sidebar-city-location"
                      value={opt.value}
                      aria-label={opt.label}
                      checked={checked}
                      onChange={() => onUpdate({ location: opt.value })}
                      className="h-4 w-4 accent-[#0F3D2E]"
                    />
                    <span>{opt.label}</span>
                  </span>
                  <span className="text-xs text-[#5E6B64] tabular-nums" aria-hidden="true">
                    {count}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="mt-3">
            <label
              htmlFor="sidebar-corridor"
              className="mb-1 block text-xs font-medium text-[#5E6B64]"
            >
              Specific Corridor
            </label>
            <Select
              id="sidebar-corridor"
              value={filters.location || ''}
              onChange={(e) => onUpdate({ location: e.target.value })}
              className="h-10 text-sm"
            >
              <option value="">All Lagos &amp; Abuja Areas</option>
              <option value="lagos">All Lagos Corridors</option>
              <option value="abuja">All Abuja Corridors</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.slug}>
                  {loc.name} ({loc.state})
                </option>
              ))}
            </Select>
          </div>
        </fieldset>
      </div>

      {/* Property Type Filter (Villa, Apartment, Commercial, Land) */}
      <div className="mt-6 border-t border-[#E2DACC] pt-5">
        <fieldset>
          <legend className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
            Property Type
          </legend>
          <div className="mt-2.5 space-y-1">
            {PROPERTY_TYPE_OPTIONS.map((opt) => {
              const checked = isCategoryChecked(opt.value);
              const count = getTypeCount(opt.value);
              return (
                <label
                  key={opt.label}
                  className={`flex min-h-[40px] cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 text-sm transition-colors ${
                    checked
                      ? 'bg-[#EDE3D1]/70 font-semibold text-[#0F3D2E]'
                      : 'text-[#1C2420] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="sidebar-property-type"
                      value={opt.value}
                      aria-label={opt.label}
                      checked={checked}
                      onChange={() => {
                        if (!opt.value && onClearCategory) {
                          onClearCategory();
                        } else {
                          onUpdate({ category: opt.value });
                        }
                      }}
                      className="h-4 w-4 accent-[#0F3D2E]"
                    />
                    <span>{opt.label}</span>
                  </span>
                  <span className="text-xs text-[#5E6B64] tabular-nums" aria-hidden="true">
                    {count}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* Price Range Filter */}
      <div className="mt-6 border-t border-[#E2DACC] pt-5">
        <fieldset>
          <legend className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
            Price Range (₦)
          </legend>
          <div className="mt-2.5 space-y-1">
            {PRICE_RANGE_PRESETS.map((preset) => {
              const checked = isPricePresetChecked(preset);
              return (
                <label
                  key={preset.id}
                  className={`flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-sm transition-colors ${
                    checked
                      ? 'bg-[#EDE3D1]/70 font-semibold text-[#0F3D2E]'
                      : 'text-[#1C2420] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <input
                    type="radio"
                    name="sidebar-price-preset"
                    value={preset.id}
                    aria-label={preset.label}
                    checked={checked}
                    onChange={() =>
                      onUpdate({
                        minPrice: preset.min,
                        maxPrice: preset.max,
                      })
                    }
                    className="h-4 w-4 accent-[#0F3D2E]"
                  />
                  <span>{preset.label}</span>
                </label>
              );
            })}
          </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="sidebar-min-price"
              className="mb-1 block text-xs font-medium text-[#5E6B64]"
            >
              Min Price (₦)
            </label>
            <Input
              id="sidebar-min-price"
              type="number"
              min={0}
              step={1000000}
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onUpdate({
                  minPrice:
                    e.target.value && Number(e.target.value) > 0
                      ? Number(e.target.value)
                      : undefined,
                })
              }
              placeholder="e.g. 20000000"
              className="h-10 px-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="sidebar-max-price"
              className="mb-1 block text-xs font-medium text-[#5E6B64]"
            >
              Max Price (₦)
            </label>
            <Input
              id="sidebar-max-price"
              type="number"
              min={0}
              step={1000000}
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onUpdate({
                  maxPrice:
                    e.target.value && Number(e.target.value) > 0
                      ? Number(e.target.value)
                      : undefined,
                })
              }
              placeholder="e.g. 500000000"
              className="h-10 px-2.5 text-sm tabular-nums"
            />
          </div>
        </div>
        {(filters.minPrice || filters.maxPrice) && (
          <p className="mt-2 text-xs text-[#5E6B64] tabular-nums">
            Active:{' '}
            {filters.minPrice ? formatNaira(filters.minPrice) : '₦0'} –{' '}
            {filters.maxPrice ? formatNaira(filters.maxPrice) : 'Any'}
          </p>
        )}
          </fieldset>
        </div>

      {/* Additional Criteria */}
      <div className="mt-6 space-y-3 border-t border-[#E2DACC] pt-5">
        <div>
          <label
            htmlFor="sidebar-listing-type"
            className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
          >
            Listing Type
          </label>
          <Select
            id="sidebar-listing-type"
            value={filters.type || ''}
            onChange={(e) => {
              const val = e.target.value as ListingType | '';
              if (!val && onClearType) {
                onClearType();
              } else {
                onUpdate({ type: val });
              }
            }}
            className="h-10 text-sm"
          >
            <option value="">All Listing Types</option>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
            <option value="lease">Commercial Lease</option>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="sidebar-bedrooms"
              className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
            >
              Bedrooms
            </label>
            <Select
              id="sidebar-bedrooms"
              value={filters.bedrooms ?? ''}
              onChange={(e) =>
                onUpdate({
                  bedrooms: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="h-10 text-sm"
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
            </Select>
          </div>

          <div>
            <label
              htmlFor="sidebar-bathrooms"
              className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
            >
              Bathrooms
            </label>
            <Select
              id="sidebar-bathrooms"
              value={filters.bathrooms ?? ''}
              onChange={(e) =>
                onUpdate({
                  bathrooms: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="h-10 text-sm"
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </Select>
          </div>
        </div>

        <div>
          <label
            htmlFor="sidebar-title-doc"
            className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
          >
            Title Document
          </label>
          <Select
            id="sidebar-title-doc"
            value={filters.titleDocument || ''}
            onChange={(e) =>
              onUpdate({ titleDocument: e.target.value as TitleDocument | '' })
            }
            className="h-10 text-sm"
          >
            <option value="">Any Title Document</option>
            {TITLE_DOCS.map((doc) => (
              <option key={doc} value={doc}>
                {doc}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
}
