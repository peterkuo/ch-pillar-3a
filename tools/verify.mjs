import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v004');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="de-CH"[^>]*\bdata-region="CH"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msMax3aVal"/);
  assert.match(html, /id="msTaxSaveVal"/);
  assert.match(html, /id="msStaggerVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('4-language de-CH + fr-CH + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const deKeys = Object.keys(messages['de-CH']).sort();
  for (const lang of ['fr-CH', 'en', 'zh-TW']) {
    assert.deepStrictEqual(Object.keys(messages[lang]).sort(), deKeys, `Keys mismatch for ${lang}`);
  }
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    for (const lang of ['de-CH', 'fr-CH', 'en', 'zh-TW']) {
      assert.ok(messages[lang][field], `Missing ${lang}.${field}`);
    }
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    for (const lang of ['de-CH', 'fr-CH', 'en', 'zh-TW']) {
      assert.ok(messages[lang][k], `Missing ${lang}.${k}`);
    }
  }
});

test('T3-LOW #14 statutory regression guard: Case 5 exact Rappen tax saving (CHF 1,814.50, not CHF 1,815)', () => {
  const case5 = calc.computeChPillar3a({
    ...BASE_DEFAULTS,
    hasPillar2Bvg: 'yes',
    netEarnedIncomeChf: '100000.00',
    marginalTaxRatePct: '25.00'
  }, { evaluationDate: '2026-06-01' });
  assert.equal(case5.ok, true);
  assert.equal(case5.max3aChf, 725800, 'With BVG max must be CHF 7,258.00');
  assert.equal(case5.estimatedTaxSavingChf, 181450, '7,258.00 * 25% must be exact CHF 1,814.50 (181450 Rappen), not CHF 1,815');

  const noBvgExact = calc.computeChPillar3a({
    ...BASE_DEFAULTS,
    hasPillar2Bvg: 'no',
    netEarnedIncomeChf: '181440.00'
  }, { evaluationDate: '2026-06-01' });
  assert.equal(noBvgExact.ok, true);
  assert.equal(noBvgExact.max3aChf, 3628800, '20% of 181,440 must be exact CHF 36,288.00');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeChPillar3a AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeChPillar3a(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal CHF, invalid rates, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, hasPillar2Bvg: 'true' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netEarnedIncomeChf: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netEarnedIncomeChf: '1000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netEarnedIncomeChf: "100'000.00" }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netEarnedIncomeChf: '100000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, marginalTaxRatePct: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, marginalTaxRatePct: '50.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, retroBuyinChf: '7258.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, totalPotChf: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, canton: 'TI' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, accounts: '6' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeChPillar3a(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('ch-pillar-3a', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/ch-pillar-3a/');
  assert.equal(shell.getCleanShareUrl('ch-pillar-3a', { protocol: 'https:', origin: 'https://example.test', pathname: '/ch-pillar-3a/' }), 'https://example.test/ch-pillar-3a/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, canton: 'INVALID' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeChPillar3a(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
