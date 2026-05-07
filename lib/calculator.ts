export interface CalculatorInputs {
  annualContribution: number;
  years: number;
  btcGrowthRate: number;
  effectiveTaxRate: number;
}

export interface CalculatorResult {
  tfsaFinalValue: number;
  nonTfsaFinalValue: number;
  delta: number;
  totalContributions: number;
  capitalGains: number;
  taxOwed: number;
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

  return {
    tfsaFinalValue,
    nonTfsaFinalValue,
    delta,
    totalContributions,
    capitalGains,
    taxOwed,
  };
}
