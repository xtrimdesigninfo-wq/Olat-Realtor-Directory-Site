import { TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatNaira, formatPricePeriodSuffix } from '../lib/formatters';
import {
  buildLocationPriceTrends,
  formatCompactNaira,
  type TrendHorizonYears,
} from '../lib/price-trends';
import type { Property } from '../types/database';

const HORIZON_OPTIONS: Array<{ value: TrendHorizonYears; label: string }> = [
  { value: 1, label: '1Y' },
  { value: 3, label: '3Y' },
  { value: 5, label: '5Y' },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    dataKey?: string;
    color?: string;
  }>;
  label?: string;
  priceSuffix: string;
  locationName: string;
}

function PriceTrendTooltip({
  active,
  payload,
  label,
  priceSuffix,
  locationName,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-[10px] border border-[#E2DACC] bg-white px-3.5 py-2.5 shadow-[0_12px_28px_rgba(15,61,46,0.12)]">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">{label}</p>
      <div className="mt-1.5 space-y-1 text-xs">
        {payload.map((entry) => {
          const isPropertySeries = entry.dataKey === 'propertyTrend';
          const title = isPropertySeries
            ? 'This Property Tier'
            : `Similar in ${locationName}`;
          const dotColor = isPropertySeries ? '#B8925A' : '#0F3D2E';
          return (
            <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[#5E6B64]">
                <span
                  className="inline-block h-2 w-2 rounded-[2px]"
                  style={{ backgroundColor: dotColor }}
                  aria-hidden="true"
                />
                <span>{title}</span>
              </span>
              <span className="font-semibold text-[#1C2420] tabular-nums">
                {formatNaira(Number(entry.value) || 0)}
                {priceSuffix}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface PriceTrendsChartProps {
  property: Property;
  allProperties: Property[];
}

export function PriceTrendsChart({ property, allProperties }: PriceTrendsChartProps) {
  const [horizon, setHorizon] = useState<TrendHorizonYears>(3);

  const trends = useMemo(
    () => buildLocationPriceTrends(property, allProperties, horizon),
    [property, allProperties, horizon]
  );

  const priceSuffix = formatPricePeriodSuffix(property.price_period);

  return (
    <section
      aria-labelledby="price-trends-heading"
      className="rounded-[12px] border border-[#E2DACC] bg-white p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DACC] pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Market Intelligence
          </p>
          <h2
            id="price-trends-heading"
            className="mt-1 flex items-center gap-2 text-xl font-semibold text-[#1C2420]"
          >
            <TrendingUp className="h-5 w-5 text-[#0F3D2E]" aria-hidden="true" />
            <span>{trends.locationName} Historical Price Trends</span>
          </h2>
          <p className="mt-1 text-sm text-[#5E6B64]">
            Benchmark appreciation for similar properties in {trends.locationName} to support
            data-driven investment decisions.
          </p>
        </div>

        <div
          className="inline-flex rounded-[8px] border border-[#E2DACC] bg-[#FAF7F2] p-1 shrink-0"
          role="group"
          aria-label="Trend timeframe"
        >
          {HORIZON_OPTIONS.map((opt) => {
            const active = horizon === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setHorizon(opt.value)}
                className={`rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#0F3D2E] text-[#FAF7F2]'
                    : 'text-[#5E6B64] hover:text-[#1C2420]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Investment Metrics */}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-[10px] border border-[#E2DACC] bg-[#FAF7F2] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
            {horizon}-Year Corridor Growth
          </p>
          <p
            data-testid="trend-growth-rate"
            className="mt-1 text-2xl font-semibold text-[#0F3D2E] tabular-nums"
          >
            +{trends.totalGrowthPercent}%
          </p>
          <p className="mt-0.5 text-xs text-[#5E6B64] tabular-nums">
            ~{trends.annualGrowthRatePercent}% annualized
          </p>
        </div>

        <div className="rounded-[10px] border border-[#E2DACC] bg-[#FAF7F2] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
            {trends.locationName} Market Avg
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#1C2420] tabular-nums">
            {formatCompactNaira(trends.locationAveragePrice)}
            <span className="text-xs font-medium text-[#5E6B64]">{priceSuffix}</span>
          </p>
          <p className="mt-0.5 text-xs text-[#5E6B64] tabular-nums">
            Based on {trends.comparableCount} verified{' '}
            {trends.comparableCount === 1 ? 'listing' : 'listings'}
          </p>
        </div>

        <div className="rounded-[10px] border border-[#E2DACC] bg-[#FAF7F2] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
            {trends.pricePerSqm ? 'Subject Price / sqm' : 'Subject Listing Value'}
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#1C2420] tabular-nums">
            {trends.pricePerSqm
              ? formatCompactNaira(trends.pricePerSqm)
              : formatCompactNaira(property.price)}
          </p>
          <p className="mt-0.5 text-xs text-[#5E6B64] tabular-nums">
            {trends.pricePerSqm && property.size_sqm
              ? `${property.size_sqm.toLocaleString('en-NG')} sqm plot/floor`
              : property.title_document}
          </p>
        </div>
      </div>

      {/* Recharts Visualization */}
      <div className="mt-6 h-[290px] w-full min-w-0" data-testid="price-trends-chart-container">
        <ResponsiveContainer width="100%" height={290}>
          <ComposedChart
            data={trends.points}
            margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
          >
            <defs>
              <linearGradient id="olatGreenTrendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0F3D2E" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#0F3D2E" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2DACC" vertical={false} />
            <XAxis
              dataKey="period"
              tick={{ fill: '#5E6B64', fontSize: 12 }}
              axisLine={{ stroke: '#E2DACC' }}
              tickLine={false}
              dy={6}
            />
            <YAxis
              tickFormatter={(value) => formatCompactNaira(Number(value))}
              tick={{ fill: '#5E6B64', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={64}
              domain={['auto', 'auto']}
            />
            <Tooltip
              content={
                <PriceTrendTooltip
                  priceSuffix={priceSuffix}
                  locationName={trends.locationName}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="similarAvg"
              name={`Similar in ${trends.locationName}`}
              stroke="#0F3D2E"
              strokeWidth={2.5}
              fill="url(#olatGreenTrendFill)"
              activeDot={{ r: 5, fill: '#0F3D2E', stroke: '#FAF7F2', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="propertyTrend"
              name="This Property Tier"
              stroke="#B8925A"
              strokeWidth={2.25}
              strokeDasharray="5 4"
              dot={{ r: 3.5, fill: '#B8925A', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#B8925A', stroke: '#FAF7F2', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend & Advisory Note */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DACC] pt-4 text-xs text-[#5E6B64]">
        <div className="flex flex-wrap items-center gap-5">
          <span className="inline-flex items-center gap-2 font-medium text-[#1C2420]">
            <span className="inline-block h-0.5 w-5 bg-[#0F3D2E]" aria-hidden="true" />
            <span>Similar Properties in {trends.locationName}</span>
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-[#1C2420]">
            <span
              className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#B8925A]"
              aria-hidden="true"
            />
            <span>Subject Property Tier</span>
          </span>
        </div>
        <span>Indicative corridor index compiled from verified transactions &amp; comparables.</span>
      </div>
    </section>
  );
}
