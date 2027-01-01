/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.chPillar3aCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ch-pillar-3a: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "ch-pillar-3a-2026",
    region: "CH",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-01",
    authority: "Bundesamt für Sozialversicherungen (BSV) — BVV 3 Art. 7 (SR 831.461.3)",
    officialUrl: "https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/bv/grundlagen-und-gesetze/grundlagen/saeule-3a.html",
    currency: "CHF",
    timeZone: "Europe/Zurich"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'ch-pillar-3a-state-v2',
    mirrorV2: 'ch-pillar-3a-mirror-v2',
    optIn: 'ch-pillar-3a-optin-v2',
    optInGen: 'ch-pillar-3a-optingen-v2',
    lang: 'ch-pillar-3a-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "hasPillar2Bvg": "yes",
  "netEarnedIncomeChf": "100000.00",
  "marginalTaxRatePct": "25.00",
  "retroBuyinChf": "0.00",
  "totalPotChf": "300000.00",
  "canton": "ZH",
  "accounts": "4"
});

  const PRESETS = Object.freeze({
  "bvgEmployee": {
    "hasPillar2Bvg": "yes",
    "netEarnedIncomeChf": "100000.00",
    "marginalTaxRatePct": "25.00",
    "retroBuyinChf": "0.00",
    "totalPotChf": "300000.00",
    "canton": "ZH",
    "accounts": "4"
  },
  "selfEmployed": {
    "hasPillar2Bvg": "no",
    "netEarnedIncomeChf": "100000.00",
    "marginalTaxRatePct": "28.00",
    "retroBuyinChf": "0.00",
    "totalPotChf": "400000.00",
    "canton": "ZH",
    "accounts": "4"
  },
  "bvgWithRetro": {
    "hasPillar2Bvg": "yes",
    "netEarnedIncomeChf": "120000.00",
    "marginalTaxRatePct": "30.00",
    "retroBuyinChf": "7258.00",
    "totalPotChf": "300000.00",
    "canton": "GE",
    "accounts": "5"
  },
  "selfEmployedCap": {
    "hasPillar2Bvg": "no",
    "netEarnedIncomeChf": "200000.00",
    "marginalTaxRatePct": "32.00",
    "retroBuyinChf": "0.00",
    "totalPotChf": "500000.00",
    "canton": "ZG",
    "accounts": "5"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeChPillar3a: evaluate,
    evaluateRuntimeWithDrafts
  });
});
