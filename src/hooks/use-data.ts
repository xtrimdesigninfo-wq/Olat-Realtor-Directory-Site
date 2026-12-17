import { useQuery } from '@tanstack/react-query';
import {
  fetchCategories,
  fetchHomepageContent,
  fetchLeads,
  fetchLocations,
  fetchProperties,
  fetchPropertyById,
  fetchPropertyBySlug,
  fetchSiteSettings,
  fetchTestimonials,
} from '../lib/data-service';

export const queryKeys = {
  categories: ['categories'] as const,
  locations: (includeInactive = false) => ['locations', includeInactive] as const,
  properties: (includeNonPublished = false) => ['properties', includeNonPublished] as const,
  propertyBySlug: (slug: string) => ['property', 'slug', slug] as const,
  propertyById: (id: string) => ['property', 'id', id] as const,
  testimonials: (approvedOnly = true) => ['testimonials', approvedOnly] as const,
  homepage: ['homepage'] as const,
  settings: ['settings'] as const,
  leads: ['leads'] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategories,
  });
}

export function useLocations(includeInactive = false) {
  return useQuery({
    queryKey: queryKeys.locations(includeInactive),
    queryFn: () => fetchLocations(includeInactive),
  });
}

export function useProperties(includeNonPublished = false) {
  return useQuery({
    queryKey: queryKeys.properties(includeNonPublished),
    queryFn: () => fetchProperties(includeNonPublished),
  });
}

export function usePropertyBySlug(slug: string) {
  return useQuery({
    queryKey: queryKeys.propertyBySlug(slug),
    queryFn: () => fetchPropertyBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function usePropertyById(id: string) {
  return useQuery({
    queryKey: queryKeys.propertyById(id),
    queryFn: () => fetchPropertyById(id),
    enabled: Boolean(id),
  });
}

export function useTestimonials(approvedOnly = true) {
  return useQuery({
    queryKey: queryKeys.testimonials(approvedOnly),
    queryFn: () => fetchTestimonials(approvedOnly),
  });
}

export function useHomepageContent() {
  return useQuery({
    queryKey: queryKeys.homepage,
    queryFn: fetchHomepageContent,
  });
}

export function useSiteSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: fetchSiteSettings,
  });
}

export function useLeads() {
  return useQuery({
    queryKey: queryKeys.leads,
    queryFn: fetchLeads,
  });
}
