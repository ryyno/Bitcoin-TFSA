import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { calculateTfsa } from '../lib/calculator.ts'

const EPSILON = 0.001

function approxEqual(a: number, b: number, eps = EPSILON): boolean {
  return Math.abs(a - b) < eps
}

describe('calculateTfsa', () => {
  it('computes correct values for a typical scenario', () => {
    // C=7000, n=5, g=50%, t=33%
    // FV = 7000 * [(1.5^5 - 1) / 0.5] = 7000 * 13.1875 = 92312.50
    // tax = (92312.50 - 35000) * 0.5 * 0.33 = 9456.5625
    const result = calculateTfsa({
      annualContribution: 7000,
      years: 5,
      btcGrowthRate: 0.5,
      effectiveTaxRate: 0.33,
    })

    assert.ok(approxEqual(result.tfsaFinalValue, 92312.5), `tfsaFinalValue ${result.tfsaFinalValue}`)
    assert.ok(approxEqual(result.nonTfsaFinalValue, 82855.9375), `nonTfsa ${result.nonTfsaFinalValue}`)
    assert.ok(approxEqual(result.delta, 9456.5625), `delta ${result.delta}`)
    assert.ok(approxEqual(result.totalContributions, 35000), `contributions ${result.totalContributions}`)
    assert.ok(approxEqual(result.capitalGains, 57312.5), `capitalGains ${result.capitalGains}`)
    assert.ok(approxEqual(result.taxOwed, 9456.5625), `taxOwed ${result.taxOwed}`)
  })

  it('delta equals taxOwed — TFSA advantage is exactly the tax saved', () => {
    const result = calculateTfsa({
      annualContribution: 10000,
      years: 10,
      btcGrowthRate: 0.3,
      effectiveTaxRate: 0.33,
    })

    assert.ok(approxEqual(result.delta, result.taxOwed))
    assert.ok(result.tfsaFinalValue > result.nonTfsaFinalValue)
  })

  it('handles zero growth rate — no capital gains, no tax advantage', () => {
    const result = calculateTfsa({
      annualContribution: 5000,
      years: 4,
      btcGrowthRate: 0,
      effectiveTaxRate: 0.33,
    })

    assert.ok(approxEqual(result.tfsaFinalValue, 20000), `FV should be 20000, got ${result.tfsaFinalValue}`)
    assert.ok(approxEqual(result.capitalGains, 0))
    assert.ok(approxEqual(result.taxOwed, 0))
    assert.ok(approxEqual(result.delta, 0))
    assert.ok(approxEqual(result.nonTfsaFinalValue, result.tfsaFinalValue))
  })

  it('higher tax rate increases the TFSA advantage', () => {
    const inputs = { annualContribution: 7000, years: 10, btcGrowthRate: 0.4 }
    const base = calculateTfsa({ ...inputs, effectiveTaxRate: 0.26 })
    const higher = calculateTfsa({ ...inputs, effectiveTaxRate: 0.43 })

    assert.ok(higher.delta > base.delta)
  })

  it('longer horizon increases the TFSA advantage', () => {
    const inputs = { annualContribution: 7000, btcGrowthRate: 0.5, effectiveTaxRate: 0.33 }
    const short = calculateTfsa({ ...inputs, years: 5 })
    const long = calculateTfsa({ ...inputs, years: 20 })

    assert.ok(long.delta > short.delta)
  })

  it('returns zero capital gains when BTC loses value', () => {
    const result = calculateTfsa({
      annualContribution: 5000,
      years: 3,
      btcGrowthRate: -0.2,
      effectiveTaxRate: 0.33,
    })

    assert.strictEqual(result.capitalGains, 0)
    assert.strictEqual(result.taxOwed, 0)
    assert.strictEqual(result.delta, 0)
  })

  it('tfsaFinalValue is always >= nonTfsaFinalValue', () => {
    const cases = [
      { annualContribution: 1000, years: 1, btcGrowthRate: 1.0, effectiveTaxRate: 0.33 },
      { annualContribution: 6500, years: 30, btcGrowthRate: 0.2, effectiveTaxRate: 0.43 },
      { annualContribution: 500, years: 2, btcGrowthRate: 0.05, effectiveTaxRate: 0.15 },
    ]

    for (const inputs of cases) {
      const result = calculateTfsa(inputs)
      assert.ok(result.tfsaFinalValue >= result.nonTfsaFinalValue)
    }
  })
})
