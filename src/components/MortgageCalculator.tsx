import { Calculator, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatNaira } from '../lib/formatters';
import { calculateMortgageRepayment } from '../lib/mortgage';
import { Input } from './ui/fields';

const RATE_PRESETS = [
  { label: 'NHF / Diaspora (9.5%)', rate: 9.5 },
  { label: 'Commercial Bank (18%)', rate: 18 },
  { label: '0% Installment', rate: 0 },
];

const TERM_PRESETS = [5, 10, 15, 20, 25];

interface MortgageCalculatorProps {
  propertyPrice: number;
  propertyTitle?: string;
  propertyRef?: string;
}

export function MortgageCalculator({
  propertyPrice,
  propertyTitle,
  propertyRef,
}: MortgageCalculatorProps) {
  const [price, setPrice] = useState<number>(propertyPrice);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(18);
  const [loanTermYears, setLoanTermYears] = useState<number>(15);

  useEffect(() => {
    setPrice(propertyPrice);
  }, [propertyPrice]);

  const breakdown = useMemo(
    () =>
      calculateMortgageRepayment({
        propertyPrice: price,
        downPaymentPercent,
        annualInterestRate: interestRate,
        loanTermYears,
      }),
    [price, downPaymentPercent, interestRate, loanTermYears]
  );

  const isPriceModified = Math.round(price) !== Math.round(propertyPrice);

  return (
    <section
      aria-labelledby="mortgage-calculator-heading"
      className="rounded-[12px] border border-[#E2DACC] bg-white p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DACC] pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Financing Estimator
          </p>
          <h2
            id="mortgage-calculator-heading"
            className="mt-1 flex items-center gap-2 text-xl font-semibold text-[#1C2420]"
          >
            <Calculator className="h-5 w-5 text-[#0F3D2E]" aria-hidden="true" />
            <span>Mortgage Repayment Calculator</span>
          </h2>
          <p className="mt-1 text-sm text-[#5E6B64]">
            Estimate indicative monthly payments based on deposit, Nigerian mortgage or diaspora
            rates, and repayment tenure.
          </p>
        </div>

        {isPriceModified && (
          <button
            type="button"
            onClick={() => setPrice(propertyPrice)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:underline whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset to listing price</span>
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-12 md:items-start">
        {/* Inputs */}
        <div className="space-y-5 md:col-span-7">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="mortgage-price"
                className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
              >
                Property Price (₦)
              </label>
              <span className="text-xs font-medium text-[#1C2420] tabular-nums">
                {formatNaira(breakdown.propertyPrice)}
              </span>
            </div>
            <Input
              id="mortgage-price"
              type="number"
              min={0}
              step={1000000}
              value={Number.isFinite(price) ? price : ''}
              onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))}
              className="tabular-nums"
            />
          </div>

          {/* Down Payment */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="mortgage-down-payment-percent"
                className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
              >
                Down Payment (%)
              </label>
              <span className="text-xs font-semibold text-[#0F3D2E] tabular-nums">
                {breakdown.downPaymentPercent}% · {formatNaira(breakdown.downPaymentAmount)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label="Down payment percentage slider"
                min={0}
                max={80}
                step={5}
                value={Math.min(80, breakdown.downPaymentPercent)}
                onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                className="h-2 flex-1 cursor-pointer accent-[#0F3D2E]"
              />
              <Input
                id="mortgage-down-payment-percent"
                type="number"
                min={0}
                max={95}
                step={1}
                value={downPaymentPercent}
                onChange={(e) =>
                  setDownPaymentPercent(Math.min(95, Math.max(0, Number(e.target.value) || 0)))
                }
                className="w-24 text-center tabular-nums"
              />
            </div>
          </div>

          {/* Interest Rate */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="mortgage-interest-rate"
                className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
              >
                Interest Rate (% per annum)
              </label>
              <span className="text-xs font-medium text-[#1C2420] tabular-nums">
                {breakdown.annualInterestRate}% p.a.
              </span>
            </div>
            <div className="mb-2.5 flex flex-wrap gap-2">
              {RATE_PRESETS.map((preset) => {
                const active = Math.abs(interestRate - preset.rate) < 0.01;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setInterestRate(preset.rate)}
                    aria-pressed={active}
                    className={`rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#FAF7F2]'
                        : 'border-[#E2DACC] bg-[#FAF7F2] text-[#1C2420] hover:border-[#0F3D2E]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label="Annual interest rate slider"
                min={0}
                max={35}
                step={0.5}
                value={Math.min(35, breakdown.annualInterestRate)}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="h-2 flex-1 cursor-pointer accent-[#0F3D2E]"
              />
              <Input
                id="mortgage-interest-rate"
                type="number"
                min={0}
                max={50}
                step={0.5}
                value={interestRate}
                onChange={(e) =>
                  setInterestRate(Math.min(50, Math.max(0, Number(e.target.value) || 0)))
                }
                className="w-24 text-center tabular-nums"
              />
            </div>
          </div>

          {/* Loan Term */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="mortgage-term-years"
                className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]"
              >
                Loan Term (Years)
              </label>
              <span className="text-xs font-medium text-[#1C2420] tabular-nums">
                {breakdown.loanTermYears} {breakdown.loanTermYears === 1 ? 'year' : 'years'} (
                {breakdown.totalMonths} months)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {TERM_PRESETS.map((years) => {
                const active = breakdown.loanTermYears === years;
                return (
                  <button
                    key={years}
                    type="button"
                    onClick={() => setLoanTermYears(years)}
                    aria-pressed={active}
                    className={`rounded-[8px] border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#FAF7F2]'
                        : 'border-[#E2DACC] bg-[#FAF7F2] text-[#1C2420] hover:border-[#0F3D2E]'
                    }`}
                  >
                    {years} yrs
                  </button>
                );
              })}
              <Input
                id="mortgage-term-years"
                type="number"
                min={1}
                max={35}
                step={1}
                value={loanTermYears}
                onChange={(e) =>
                  setLoanTermYears(Math.min(35, Math.max(1, Math.round(Number(e.target.value) || 1))))
                }
                className="ml-auto h-9 w-20 text-center text-sm tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Summary Panel */}
        <div className="rounded-[12px] border border-[#E2DACC] bg-[#FAF7F2] p-5 md:col-span-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
            Estimated Monthly Repayment
          </p>
          <p
            data-testid="mortgage-monthly-payment"
            className="mt-1.5 text-3xl font-semibold tracking-tight text-[#0F3D2E] tabular-nums"
          >
            {formatNaira(breakdown.monthlyPayment)}
            <span className="text-sm font-medium text-[#5E6B64]"> / month</span>
          </p>

          {/* Principal vs Interest Visual Bar */}
          <div className="mt-5">
            <div
              className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#EDE3D1]"
              role="img"
              aria-label={`Principal ${breakdown.principalSharePercent}%, Interest ${breakdown.interestSharePercent}%`}
            >
              <div
                className="bg-[#0F3D2E] transition-all duration-200"
                style={{ width: `${breakdown.principalSharePercent}%` }}
              />
              <div
                className="bg-[#B8925A] transition-all duration-200"
                style={{ width: `${breakdown.interestSharePercent}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-[#5E6B64] tabular-nums">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#0F3D2E]" aria-hidden="true" />
                Principal ({breakdown.principalSharePercent}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#B8925A]" aria-hidden="true" />
                Interest ({breakdown.interestSharePercent}%)
              </span>
            </div>
          </div>

          <dl className="mt-5 divide-y divide-[#E2DACC] text-sm">
            <div className="flex justify-between gap-2 py-2.5">
              <dt className="text-[#5E6B64]">Down Payment ({breakdown.downPaymentPercent}%)</dt>
              <dd className="font-medium text-[#1C2420] tabular-nums">
                {formatNaira(breakdown.downPaymentAmount)}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-2.5">
              <dt className="text-[#5E6B64]">Loan Principal</dt>
              <dd
                data-testid="mortgage-loan-principal"
                className="font-medium text-[#1C2420] tabular-nums"
              >
                {formatNaira(breakdown.loanPrincipal)}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-2.5">
              <dt className="text-[#5E6B64]">Total Interest ({breakdown.loanTermYears} yrs)</dt>
              <dd
                data-testid="mortgage-total-interest"
                className="font-medium text-[#1C2420] tabular-nums"
              >
                {formatNaira(breakdown.totalInterest)}
              </dd>
            </div>
            <div className="flex justify-between gap-2 pt-3 font-semibold text-[#0F3D2E]">
              <dt>Total Repayment</dt>
              <dd className="tabular-nums">{formatNaira(breakdown.totalRepayment)}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-[#5E6B64]">
            Indicative estimate for {propertyRef ? `${propertyRef} ` : ''}planning only. Speak with
            our advisory desk for partner Nigerian primary mortgage banks or structured developer
            payment schedules.
          </p>

          <Link
            to="/book-consultation"
            state={propertyTitle ? { propertyTitle, propertyRef } : undefined}
            className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-[10px] border border-[#0F3D2E] bg-white px-4 text-xs font-semibold text-[#0F3D2E] transition-colors hover:bg-[#0F3D2E] hover:text-[#FAF7F2]"
          >
            Discuss Financing Options
          </Link>
        </div>
      </div>
    </section>
  );
}
