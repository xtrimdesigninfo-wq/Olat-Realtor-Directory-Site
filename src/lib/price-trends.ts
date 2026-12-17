import type { Property } from '../types/database';

export type TrendHorizonYears = 1 | 3 | 5;

export interface PriceTrendPoint {
  period: string;
  similarAvg: number;
  propertyTrend: number;
}

export interface LocationPriceTrendSummary {
  locationName: string;
  horizonYears: TrendHorizonYears;
  annualGrowthRatePercent: number;
  totalGrowthPercent: number;
  locationAveragePrice: number;
  comparableCount: number;
  pricePerSqm: number | null;
  points: PriceTrendPoint[];
}

const CORRIDOR_ANNUAL_GROWTH: Record<string, { sale: number; rent: number; lease: number }> = {
  lekki: { sale: 16.5, rent: 14.0, lease: 13.0 },
  ikoyi: { sale: 14.5, rent: 12.5, lease: 12.0 },
  'victoria-island': { sale: 13.5, rent: 12.0, lease: 11.5 },
  'ikeja-gra': { sale: 12.5, rent: 11.0, lease: 10.5 },
  'abuja-maitama': { sale: 14.0, rent: 12.0, lease: 11.5 },
  'abuja-gwarinpa': { sale: 13.0, rent: 11.5, lease: 10.5 },
};

export function formatCompactNaira(amount: number): string {
  if (!Number.isFinite(amount)) return '₦0';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    const val = abs / 1_000_000_000;
    return `${sign}₦${Number(val.toFixed(2))}B`;
  }
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    return `${sign}₦${Number(val.toFixed(val >= 100 ? 0 : 1))}M`;
  }
  if (abs >= 1_000) {
    const val = abs / 1_000;
    return `${sign}₦${Math.round(val)}K`;
  }
  return `${sign}₦${Math.round(abs)}`;
}

function getStepLabels(horizonYears: TrendHorizonYears): Array<{ label: string; yearsAgo: number }> {
  if (horizonYears === 1) {
    return [
      { label: 'Q4 2025', yearsAgo: 1.0 },
      { label: 'Q1 2026', yearsAgo: 0.75 },
      { label: 'Q2 2026', yearsAgo: 0.5 },
      { label: 'Q3 2026', yearsAgo: 0.25 },
      { label: 'Current', yearsAgo: 0 },
    ];
  }
  if (horizonYears === 3) {
    return [
      { label: 'H2 2023', yearsAgo: 3.0 },
      { label: 'H1 2024', yearsAgo: 2.5 },
      { label: 'H2 2024', yearsAgo: 2.0 },
      { label: 'H1 2025', yearsAgo: 1.5 },
      { label: 'H2 2025', yearsAgo: 1.0 },
      { label: 'H1 2026', yearsAgo: 0.5 },
      { label: 'Current', yearsAgo: 0 },
    ];
  }
  return [
    { label: '2021', yearsAgo: 5.0 },
    { label: '2022', yearsAgo: 4.0 },
    { label: '2023', yearsAgo: 3.0 },
    { label: '2024', yearsAgo: 2.0 },
    { label: '2025', yearsAgo: 1.0 },
    { label: 'Current', yearsAgo: 0 },
  ];
}

export function buildLocationPriceTrends(
  property: Property,
  allProperties: Property[],
  horizonYears: TrendHorizonYears = 3
): LocationPriceTrendSummary {
  const locationSlug = (property.location?.slug || '').toLowerCase();
  const locationName = property.location?.name || 'Local Market';

  const rateConfig = CORRIDOR_ANNUAL_GROWTH[locationSlug] || {
    sale: 13.0,
    rent: 11.5,
    lease: 11.0,
  };
  const annualRatePct = rateConfig[property.listing_type] ?? rateConfig.sale;
  const annualRate = annualRatePct / 100;

  // Find comparable properties in the same location & listing type (fallback to same location)
  const sameLocationSameType = allProperties.filter(
    (p) =>
      p.status === 'published' &&
      p.location_id === property.location_id &&
      p.listing_type === property.listing_type
  );
  const sameLocation = allProperties.filter(
    (p) => p.status === 'published' && p.location_id === property.location_id
  );

  const pool =
    sameLocationSameType.length >= 2
      ? sameLocationSameType
      : sameLocation.length >= 2
        ? sameLocation
        : [property];

  const locationAveragePrice = Math.round(
    pool.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / pool.length
  );

  const steps = getStepLabels(horizonYears);
  const points: PriceTrendPoint[] = steps.map((step, idx) => {
    if (step.yearsAgo === 0) {
      return {
        period: step.label,
        similarAvg: locationAveragePrice,
        propertyTrend: Math.round(property.price),
      };
    }

    // Compound discount backwards from current value + slight deterministic seasonal contour
    const baseFactor = Math.pow(1 + annualRate, step.yearsAgo);
    const marketContour = 1 + Math.sin((idx + 1) * 1.35) * 0.018;
    const propertyContour = 1 + Math.cos((idx + 1) * 1.1) * 0.012;

    const similarAvg = Math.round((locationAveragePrice / baseFactor) * marketContour);
    const propertyTrend = Math.round((property.price / baseFactor) * propertyContour);

    return {
      period: step.label,
      similarAvg,
      propertyTrend,
    };
  });

  const firstSimilar = points[0]?.similarAvg || locationAveragePrice;
  const totalGrowthPercent =
    firstSimilar > 0
      ? Number((((locationAveragePrice - firstSimilar) / firstSimilar) * 100).toFixed(1))
      : Number(((Math.pow(1 + annualRate, horizonYears) - 1) * 100).toFixed(1));

  const pricePerSqm =
    property.size_sqm && property.size_sqm > 0
      ? Math.round(property.price / property.size_sqm)
      : null;

  return {
    locationName,
    horizonYears,
    annualGrowthRatePercent: annualRatePct,
    totalGrowthPercent,
    locationAveragePrice,
    comparableCount: pool.length,
    pricePerSqm,
    points,
  };
}
