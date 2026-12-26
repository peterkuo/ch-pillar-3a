'use strict';

// Official Swiss Pillar 3a constants (2025-2026 BSV / Federal Council ordinance)
const PILLAR_3A_WITH_BVG = 7258;
const PILLAR_3A_NO_BVG_MAX = 36288;
const PILLAR_3A_NO_BVG_RATE = 0.20;
const RETRO_BUYIN_ANNUAL_CAP = 7258;

// Progressive combined (federal + cantonal + municipal) capital withdrawal marginal brackets.
// Marginal rates strictly increase per bracket so staggered multi-year withdrawals always reduce or equal lump-sum tax.
const CANTON_MODELS = Object.freeze({
  ZG: Object.freeze({
    code: 'ZG',
    brackets: [
      [25000, 0.024],
      [50000, 0.040],
      [100000, 0.058],
      [200000, 0.059],
      [300000, 0.060],
      [Infinity, 0.062]
    ]
  }),
  ZH: Object.freeze({
    code: 'ZH',
    brackets: [
      [25000, 0.028],
      [50000, 0.048],
      [100000, 0.086],
      [200000, 0.092],
      [300000, 0.096],
      [Infinity, 0.100]
    ]
  }),
  VD: Object.freeze({
    code: 'VD',
    brackets: [
      [25000, 0.036],
      [50000, 0.056],
      [100000, 0.094],
      [200000, 0.096],
      [300000, 0.098],
      [Infinity, 0.102]
    ]
  }),
  BE: Object.freeze({
    code: 'BE',
    brackets: [
      [25000, 0.040],
      [50000, 0.064],
      [100000, 0.104],
      [200000, 0.108],
      [300000, 0.110],
      [Infinity, 0.114]
    ]
  }),
  GE: Object.freeze({
    code: 'GE',
    brackets: [
      [25000, 0.044],
      [50000, 0.072],
      [100000, 0.116],
      [200000, 0.120],
      [300000, 0.124],
      [Infinity, 0.128]
    ]
  }),
  BS: Object.freeze({
    code: 'BS',
    brackets: [
      [25000, 0.048],
      [50000, 0.080],
      [100000, 0.128],
      [200000, 0.132],
      [300000, 0.136],
      [Infinity, 0.140]
    ]
  })
});

const VALID_CANTONS = new Set(Object.keys(CANTON_MODELS));
const VALID_ACCOUNTS = new Set([1, 2, 3, 4, 5]);

function clamp(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const hasBvg = typeof raw.hasBvg === 'boolean' ? raw.hasBvg : true;
  const netIncome = Math.round(clamp(raw.netIncome, 0, 500000, 110000));
  const marginalRatePct = Math.round(clamp(raw.marginalRatePct, 5, 45, 26));
  const retroBuyinChf = Math.round(clamp(raw.retroBuyinChf, 0, RETRO_BUYIN_ANNUAL_CAP, 0));
  const totalPot = Math.round(clamp(raw.totalPot, 20000, 1000000, 300000));
  const canton = VALID_CANTONS.has(raw.canton) ? raw.canton : 'ZH';
  const accountsRaw = Math.round(Number(raw.accounts));
  const accounts = VALID_ACCOUNTS.has(accountsRaw) ? accountsRaw : 4;
  return {
    schemaVersion: 1,
    hasBvg,
    netIncome,
    marginalRatePct,
    retroBuyinChf,
    totalPot,
    canton,
    accounts
  };
}

/**
 * Compute ordinary annual Pillar 3a maximum contribution (CHF) for 2025-2026.
 * With BVG (2nd pillar): CHF 7,258.
 * Without BVG (self-employed): 20% of net AHV earned income, capped at CHF 36,288.
 */
function computeOrdinaryCap(hasBvg, netIncome) {
  const income = Math.max(0, Number(netIncome) || 0);
  if (hasBvg) {
    return Math.min(PILLAR_3A_WITH_BVG, Math.round(income));
  }
  return Math.min(PILLAR_3A_NO_BVG_MAX, Math.round(income * PILLAR_3A_NO_BVG_RATE));
}

/**
 * Compute progressive capital withdrawal tax (CHF) for a single-year taxable lump sum.
 */
function calcWithdrawalTax(amount, cantonCode = 'ZH') {
  const sum = Math.max(0, Number(amount) || 0);
  if (sum <= 0) return 0;
  const model = CANTON_MODELS[VALID_CANTONS.has(cantonCode) ? cantonCode : 'ZH'];
  let tax = 0;
  let prev = 0;
  for (const [upper, rate] of model.brackets) {
    if (sum <= prev) break;
    const slice = Math.min(sum, upper) - prev;
    tax += slice * rate;
    prev = upper;
  }
  return Math.round(tax);
}

/**
 * Evaluate annual Pillar 3a tax deduction, 2025+ retroactive buy-in, and staggered withdrawal tax comparison.
 */
function evaluatePillar3a(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const ordinaryCap = computeOrdinaryCap(config.hasBvg, config.netIncome);
  // 2025+ rule: retroactive buy-in requires maxing current-year ordinary contribution first,
  // and total retroactive buy-in in a single year is capped at CHF 7,258 (when ordinaryCap > 0).
  const retroCap = ordinaryCap > 0 ? RETRO_BUYIN_ANNUAL_CAP : 0;
  const appliedRetro = Math.min(retroCap, config.retroBuyinChf);
  const totalDeductible = ordinaryCap + appliedRetro;

  const rate = config.marginalRatePct / 100;
  const ordinaryTaxSaved = Math.round(ordinaryCap * rate);
  const retroTaxSaved = Math.round(appliedRetro * rate);
  const annualTaxSaved = ordinaryTaxSaved + retroTaxSaved;

  const lumpSumTax = calcWithdrawalTax(config.totalPot, config.canton);
  const scenarios = [1, 2, 3, 4, 5].map(n => {
    const perAccount = Math.round(config.totalPot / n);
    const perAccountTax = calcWithdrawalTax(config.totalPot / n, config.canton);
    const totalTax = perAccountTax * n;
    const effectiveRatePct = config.totalPot > 0 ? (totalTax / config.totalPot) * 100 : 0;
    const savedVsLump = Math.max(0, lumpSumTax - totalTax);
    return {
      accounts: n,
      perAccount,
      perAccountTax,
      totalTax,
      effectiveRatePct,
      savedVsLump
    };
  });

  const selectedScenario = scenarios.find(s => s.accounts === config.accounts) || scenarios[3];

  return {
    config,
    ordinaryCap,
    appliedRetro,
    totalDeductible,
    ordinaryTaxSaved,
    retroTaxSaved,
    annualTaxSaved,
    lumpSumTax,
    selectedScenario,
    scenarios
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    PILLAR_3A_WITH_BVG,
    PILLAR_3A_NO_BVG_MAX,
    PILLAR_3A_NO_BVG_RATE,
    RETRO_BUYIN_ANNUAL_CAP,
    CANTON_MODELS,
    normalizeConfig,
    computeOrdinaryCap,
    calcWithdrawalTax,
    evaluatePillar3a
  };
}
