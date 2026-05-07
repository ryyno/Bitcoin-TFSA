'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { calculateTfsa, type CalculatorInputs } from '../../lib/calculator';
import { useBtcPrice } from '../../lib/useBtcPrice';
import GrowthChart from './GrowthChart';

const DEFAULT_INPUTS: CalculatorInputs = {
  annualContribution: 7000,
  years: 10,
  btcGrowthRate: 0.3,
  effectiveTaxRate: 0.33,
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(value);
}

interface InputFieldProps {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
}

function InputField({ label, hint, value, onChange, prefix, suffix, min, max, step }: InputFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-zinc-300">
        {label}
        {hint && <span className="ml-1.5 text-xs font-normal text-zinc-500">{hint}</span>}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-sm text-zinc-400 pointer-events-none select-none">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          min={min}
          max={max}
          step={step}
          className={[
            'w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 text-sm text-zinc-100',
            'placeholder-zinc-600 outline-none transition',
            'focus:border-orange-500 focus:ring-1 focus:ring-orange-500',
            prefix ? 'pl-7 pr-3' : suffix ? 'pl-3 pr-8' : 'px-3',
          ].join(' ')}
        />
        {suffix && (
          <span className="absolute right-3 text-sm text-zinc-400 pointer-events-none select-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

interface ResultCardProps {
  label: string;
  value: string;
  highlight?: boolean;
  subtext?: string;
}

function ResultCard({ label, value, highlight, subtext }: ResultCardProps) {
  return (
    <div
      className={[
        'rounded-xl p-4 space-y-1',
        highlight
          ? 'bg-orange-500/10 ring-1 ring-orange-500/30'
          : 'bg-zinc-900 ring-1 ring-zinc-800',
      ].join(' ')}
    >
      <p className={`text-xs font-medium uppercase tracking-wider ${highlight ? 'text-orange-400' : 'text-zinc-400'}`}>
        {label}
      </p>
      <p className={`text-2xl font-bold tabular-nums ${highlight ? 'text-orange-300' : 'text-zinc-100'}`}>
        {value}
      </p>
      {subtext && <p className="text-xs text-zinc-500">{subtext}</p>}
    </div>
  );
}

const cadFmt = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

interface BtcPriceBadgeProps {
  price: number | null;
  loading: boolean;
  error: boolean;
}

function BtcPriceBadge({ price, loading, error }: BtcPriceBadgeProps) {
  if (loading) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-500 ring-1 ring-zinc-700">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-600 animate-pulse" />
        Fetching BTC price…
      </span>
    );
  }
  if (error || price === null) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-500 ring-1 ring-zinc-700">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
        BTC price unavailable
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-300 ring-1 ring-orange-500/20">
      <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
      BTC {cadFmt.format(price)} CAD
    </span>
  );
}

export default function CalculatorForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [contribution, setContribution] = useState(
    searchParams.get('contribution') ?? String(DEFAULT_INPUTS.annualContribution)
  );
  const [years, setYears] = useState(
    searchParams.get('years') ?? String(DEFAULT_INPUTS.years)
  );
  const [growthRate, setGrowthRate] = useState(
    searchParams.get('growth') ?? String(DEFAULT_INPUTS.btcGrowthRate * 100)
  );
  const [taxRate, setTaxRate] = useState(
    searchParams.get('tax') ?? String(DEFAULT_INPUTS.effectiveTaxRate * 100)
  );
  const [copied, setCopied] = useState(false);
  const btcPrice = useBtcPrice();

  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const params = new URLSearchParams();
    params.set('contribution', contribution);
    params.set('years', years);
    params.set('growth', growthRate);
    params.set('tax', taxRate);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [contribution, years, growthRate, taxRate, router, pathname]);

  function handleCopyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const inputs: CalculatorInputs = {
    annualContribution: Math.max(0, Number(contribution) || 0),
    years: Math.max(1, Math.min(50, Number(years) || 1)),
    btcGrowthRate: Math.max(0, (Number(growthRate) || 0)) / 100,
    effectiveTaxRate: Math.max(0, Math.min(100, Number(taxRate) || 0)) / 100,
  };

  const result = calculateTfsa(inputs);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      {/* Inputs */}
      <div className="rounded-2xl bg-zinc-900 ring-1 ring-zinc-800 p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Your Assumptions
          </h2>
          <div className="flex items-center gap-2">
            <BtcPriceBadge {...btcPrice} />
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-300 ring-1 ring-zinc-700 transition hover:bg-zinc-700 hover:text-zinc-100"
            >
              {copied ? '✓ Copied' : 'Copy link'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Annual Contribution"
            hint="(TFSA limit: $7,000)"
            value={contribution}
            onChange={setContribution}
            prefix="$"
            min={0}
            step={500}
          />
          <InputField
            label="Investment Horizon"
            value={years}
            onChange={setYears}
            suffix="yrs"
            min={1}
            max={50}
            step={1}
          />
          <InputField
            label="BTC Annual Growth Rate"
            value={growthRate}
            onChange={setGrowthRate}
            suffix="%"
            min={0}
            step={1}
          />
          <InputField
            label="Marginal Tax Rate"
            hint="(optional override)"
            value={taxRate}
            onChange={setTaxRate}
            suffix="%"
            min={0}
            max={100}
            step={1}
          />
        </div>
      </div>

      {/* Summary callout */}
      <div className="rounded-2xl bg-orange-500/10 ring-1 ring-orange-500/30 p-6 text-center space-y-1">
        <p className="text-sm font-medium text-orange-400 uppercase tracking-wider">
          By using a TFSA you keep
        </p>
        <p className="text-5xl font-bold tabular-nums text-orange-300">
          {formatCurrency(result.delta)}
        </p>
        <p className="text-sm text-zinc-400">
          more over {inputs.years} year{inputs.years !== 1 ? 's' : ''} on {formatCurrency(inputs.annualContribution)}/yr at {(inputs.btcGrowthRate * 100).toFixed(0)}% annual growth
        </p>
      </div>

      {/* Year-by-year chart */}
      <div className="rounded-2xl bg-zinc-900 ring-1 ring-zinc-800 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Growth Over Time
        </h2>
        <GrowthChart data={result.yearlyData} />
      </div>

      {/* Results */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Projected Outcome
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ResultCard
            label="TFSA (tax-free)"
            value={formatCurrency(result.tfsaFinalValue)}
            subtext="100% of gains stay with you"
          />
          <ResultCard
            label="Non-TFSA (taxable)"
            value={formatCurrency(result.nonTfsaFinalValue)}
            subtext={`${formatCurrency(result.taxOwed)} lost to CRA`}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl bg-zinc-900 ring-1 ring-zinc-800 p-3">
            <p className="text-xs text-zinc-500 mb-0.5">Total Contributed</p>
            <p className="text-base font-semibold text-zinc-200 tabular-nums">
              {formatCurrency(result.totalContributions)}
            </p>
          </div>
          <div className="rounded-xl bg-zinc-900 ring-1 ring-zinc-800 p-3">
            <p className="text-xs text-zinc-500 mb-0.5">Capital Gains</p>
            <p className="text-base font-semibold text-zinc-200 tabular-nums">
              {formatCurrency(result.capitalGains)}
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-zinc-600 text-center leading-relaxed">
        Estimates only. Canada&apos;s 50% capital gains inclusion rate and{' '}
        {(inputs.effectiveTaxRate * 100).toFixed(0)}% marginal rate applied outside TFSA.
        Consult a financial advisor.
      </p>
    </div>
  );
}
