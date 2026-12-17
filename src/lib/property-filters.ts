import type {
  ListingType,
  Property,
  PropertyFilters,
  PropertySortOption,
  TitleDocument,
} from '../types/database';

export const PAGE_SIZE = 12;

export function parsePropertyFilters(searchParams: URLSearchParams): PropertyFilters {
  const typeParam = searchParams.get('type') || '';
  const type: ListingType | '' =
    typeParam === 'sale' || typeParam === 'rent' || typeParam === 'lease' ? typeParam : '';

  const sortParam = searchParams.get('sort') || 'newest';
  const sort: PropertySortOption =
    sortParam === 'price_asc' || sortParam === 'price_desc' ? sortParam : 'newest';

  const minPriceRaw = searchParams.get('minPrice');
  const maxPriceRaw = searchParams.get('maxPrice');
  const bedroomsRaw = searchParams.get('bedrooms');
  const bathroomsRaw = searchParams.get('bathrooms');
  const pageRaw = searchParams.get('page');

  const minPrice = minPriceRaw && Number(minPriceRaw) > 0 ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw && Number(maxPriceRaw) > 0 ? Number(maxPriceRaw) : undefined;
  const bedrooms = bedroomsRaw && Number(bedroomsRaw) > 0 ? Number(bedroomsRaw) : undefined;
  const bathrooms = bathroomsRaw && Number(bathroomsRaw) > 0 ? Number(bathroomsRaw) : undefined;
  const page = pageRaw && Number(pageRaw) >= 1 ? Math.floor(Number(pageRaw)) : 1;

  return {
    type,
    category: searchParams.get('category') || '',
    location: searchParams.get('location') || '',
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    titleDocument: (searchParams.get('title') as TitleDocument | '') || '',
    q: searchParams.get('q') || '',
    sort,
    page,
  };
}

export function serializePropertyFilters(filters: PropertyFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.type) params.set('type', filters.type);
  if (filters.category) params.set('category', filters.category);
  if (filters.location) params.set('location', filters.location);
  if (filters.minPrice && filters.minPrice > 0) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice && filters.maxPrice > 0) params.set('maxPrice', String(filters.maxPrice));
  if (filters.bedrooms && filters.bedrooms > 0) params.set('bedrooms', String(filters.bedrooms));
  if (filters.bathrooms && filters.bathrooms > 0) params.set('bathrooms', String(filters.bathrooms));
  if (filters.titleDocument) params.set('title', filters.titleDocument);
  if (filters.q && filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.sort && filters.sort !== 'newest') params.set('sort', filters.sort);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export function matchesPropertyLocation(
  item: Property,
  locationFilter: string
): boolean {
  const normalized = locationFilter.trim().toLowerCase();
  if (!normalized) return true;

  const locSlug = (item.location?.slug || '').toLowerCase();
  const locState = (item.location?.state || '').toLowerCase();
  const locName = (item.location?.name || '').toLowerCase();
  const address = (item.address || '').toLowerCase();

  if (normalized === 'lagos') {
    return (
      locSlug === 'lagos' ||
      locState.includes('lagos') ||
      locName.includes('lagos') ||
      address.includes('lagos')
    );
  }

  if (normalized === 'abuja') {
    return (
      locSlug === 'abuja' ||
      locSlug.includes('abuja') ||
      locState.includes('abuja') ||
      locName.includes('abuja') ||
      address.includes('abuja')
    );
  }

  return locSlug === normalized || item.location_id === locationFilter;
}

export function matchesPropertyCategory(
  item: Property,
  categoryFilter: string
): boolean {
  const normalized = categoryFilter.trim().toLowerCase();
  if (!normalized || normalized === 'all') return true;

  const catSlug = (item.category?.slug || '').toLowerCase();
  const catName = (item.category?.name || '').toLowerCase();

  if (normalized === 'villa') {
    return (
      catSlug === 'villa' ||
      catSlug === 'houses' ||
      catName.includes('villa') ||
      item.title.toLowerCase().includes('villa')
    );
  }

  if (normalized === 'apartment' || normalized === 'apartments') {
    return (
      catSlug === 'apartments' ||
      catSlug === 'apartment' ||
      catName.includes('apartment')
    );
  }

  return catSlug === normalized || item.category_id === categoryFilter;
}

export function filterAndSortProperties(
  properties: Property[],
  filters: PropertyFilters,
  includeNonPublished = false
): Property[] {
  const query = (filters.q || '').trim().toLowerCase();

  const filtered = properties.filter((item) => {
    if (!includeNonPublished && item.status !== 'published') return false;
    if (filters.type && item.listing_type !== filters.type) return false;
    if (filters.category && !matchesPropertyCategory(item, filters.category)) return false;
    if (filters.location && !matchesPropertyLocation(item, filters.location)) return false;
    if (filters.minPrice !== undefined && item.price < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && item.price > filters.maxPrice) return false;
    if (filters.bedrooms !== undefined && item.bedrooms < filters.bedrooms) return false;
    if (filters.bathrooms !== undefined && item.bathrooms < filters.bathrooms) return false;
    if (filters.titleDocument && item.title_document !== filters.titleDocument) return false;

    if (query) {
      const haystack = [
        item.title,
        item.reference_code,
        item.address,
        item.description,
        item.location?.name,
        item.location?.state,
        item.category?.name,
        item.title_document,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (filters.sort === 'price_asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (filters.sort === 'price_desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else {
    sorted.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  return sorted;
}

export function paginateItems<T>(items: T[], page = 1, pageSize = PAGE_SIZE) {
  const totalCount = items.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    totalCount,
    totalPages,
    currentPage: safePage,
  };
}
