export interface CalculatorInputs {
  annualContribution: number;
  years: number;
  btcGrowthRate: number;
  effectiveTaxRate: number;
}

export interface YearlyDataPoint {
  year: number;
  tfsaValue: number;
  nonTfsaValue: number;
  contributions: number;
}

export interface CalculatorResult {
  tfsaFinalValue: number;
  nonTfsaFinalValue: number;
  delta: number;
  totalContributions: number;
  capitalGains: number;
  taxOwed: number;
  yearlyData: YearlyDataPoint[];
}

// Canada's capital gains inclusion rate
const CAPITAL_GAINS_INCLUSION_RATE = 0.5;

/**
 * Future value of an ordinary annuity (end-of-year contributions).
 * When growth rate is ~0, falls back to simple sum of contributions.
 */
function futureValueAnnuity(annualContribution: number, growthRate: number, years: number): number {
  if (Math.abs(growthRate) < 1e-10) {
    return annualContribution * years;
  }
  return annualContribution * ((Math.pow(1 + growthRate, years) - 1) / growthRate);
}

export function calculateTfsa(inputs: CalculatorInputs): CalculatorResult {
  const { annualContribution, years, btcGrowthRate, effectiveTaxRate } = inputs;

  const grossFinalValue = futureValueAnnuity(annualContribution, btcGrowthRate, years);
  const totalContributions = annualContribution * years;
  const capitalGains = Math.max(0, grossFinalValue - totalContributions);
  const taxOwed = capitalGains * CAPITAL_GAINS_INCLUSION_RATE * effectiveTaxRate;

  const tfsaFinalValue = grossFinalValue;
  const nonTfsaFinalValue = grossFinalValue - taxOwed;
  const delta = tfsaFinalValue - nonTfsaFinalValue;

  const yearlyData: YearlyDataPoint[] = [{ year: 0, tfsaValue: 0, nonTfsaValue: 0, contributions: 0 }];
  for (let y = 1; y <= years; y++) {
    const gross = futureValueAnnuity(annualContribution, btcGrowthRate, y);
    const contrib = annualContribution * y;
    const gains = Math.max(0, gross - contrib);
    const tax = gains * CAPITAL_GAINS_INCLUSION_RATE * effectiveTaxRate;
    yearlyData.push({ year: y, tfsaValue: Math.round(gross), nonTfsaValue: Math.round(gross - tax), contributions: contrib });
  }

  return {
    tfsaFinalValue,
    nonTfsaFinalValue,
    delta,
    totalContributions,
    capitalGains,
    taxOwed,
    yearlyData,
  };
}
