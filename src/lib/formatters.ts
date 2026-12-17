import type { PricePeriod, Property } from '../types/database';

export function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) return '₦0';
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function formatPricePeriodSuffix(period: PricePeriod): string {
  switch (period) {
    case 'per_year':
      return '/year';
    case 'per_month':
      return '/month';
    case 'per_sqm':
      return '/sqm';
    case 'total':
    default:
      return '';
  }
}

export function formatPropertyPrice(price: number, period: PricePeriod): string {
  return `${formatNaira(price)}${formatPricePeriodSuffix(period)}`;
}

export interface RentalPackageBreakdown {
  baseRent: number;
  agencyFee: number;
  legalFee: number;
  cautionFee: number;
  totalInitialPackage: number;
  hasBreakdown: boolean;
}

export function calculateTotalRentalPackage(
  property: Pick<Property, 'listing_type' | 'price' | 'agency_fee' | 'legal_fee' | 'caution_fee'>
): RentalPackageBreakdown {
  const baseRent = Number(property.price) || 0;
  const agencyFee = Number(property.agency_fee) || 0;
  const legalFee = Number(property.legal_fee) || 0;
  const cautionFee = Number(property.caution_fee) || 0;
  const totalInitialPackage = baseRent + agencyFee + legalFee + cautionFee;
  const hasBreakdown =
    property.listing_type === 'rent' ||
    agencyFee > 0 ||
    legalFee > 0 ||
    cautionFee > 0;

  return {
    baseRent,
    agencyFee,
    legalFee,
    cautionFee,
    totalInitialPackage,
    hasBreakdown,
  };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Verified';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function sanitizePlainText(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/\u0000/g, '')
    .trim();
}

export function formatListingTypeLabel(type: string): string {
  switch (type) {
    case 'sale':
      return 'For Sale';
    case 'rent':
      return 'For Rent';
    case 'lease':
      return 'Commercial Lease';
    default:
      return type;
  }
}
