# LAW-SPEC: Switzerland 2026 Pillar 3a (Säule 3a) Maximum Deduction Limits (`ch-pillar-3a`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-pillar-3a`
- **Jurisdiction**: Switzerland (CH — Bundesamt für Sozialversicherungen / BSV)
- **Statute / Scheme**: BVV 3 Art. 7 (2026 Tax Year — CHF 7,258 Max With 2nd Pillar BVG; 20% of Net Earned Income Capped at CHF 36,288 Without 2nd Pillar)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: CHF; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Bundesamt für Sozialversicherungen (BSV / Admin.ch) | Gebundene Selbstvorsorge (Säule 3a) Maximalbeträge 2026 (CHF 7'258 mit PK / 20 % max CHF 36'288 ohne PK) | https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/bv/grundlagen-und-gesetze/grundlagen/saeule-3a.html |
| S2 | Swiss Confederation (ch.ch) | Pillar 3a Private Pension — Annual Tax-Deductible Contribution Limits | https://www.ch.ch/en/retirement/old-age-pension/the-3rd-pillar/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `hasPillar2Bvg` | boolean | `true` \| `false` | `true` | True for employees affiliated with a 2nd-pillar pension fund (BVG / Pensionskasse). |
| `netEarnedIncomeChf` | number | `>= 0` | `100000` | Net AHV-liable earned income in CHF (controls 20% cap when `hasPillar2Bvg == false`). |
| `marginalTaxRatePct` | number | `0..50` | `25` | Combined federal/cantonal/municipal marginal income tax rate (%) for tax-saving estimate. |

### 3.2 Core Statutory Constants (2026 BSV, S1, S2)
1. **With 2nd Pillar (`hasPillar2Bvg == true`)**: **`CHF 7,258.00`** maximum annual deduction.
2. **Without 2nd Pillar (`hasPillar2Bvg == false`)**: **`min(36288, round2(netEarnedIncomeChf * 0.20))`** (`20%` of net earned income up to **`CHF 36,288.00`**).

### 3.3 Exact Calculation Algorithm
```text
max3aChf = hasPillar2Bvg ? 7258 : round2(min(36288, netEarnedIncomeChf * 0.20))
estimatedTaxSavingChf = round2(max3aChf * (marginalTaxRatePct / 100))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (With BVG, income CHF 100,000 -> 2026 max CHF 7,258.00)**: `hasPillar2Bvg=true, netEarnedIncomeChf=100000, max3aChf=7258` (S1).
2. **Case 2 (Without BVG, net income CHF 100,000 -> 20% = CHF 20,000.00)**: `hasPillar2Bvg=false, netEarnedIncomeChf=100000, max3aChf=20000` (S1).
3. **Case 3 (Without BVG, net income CHF 200,000 -> capped at CHF 36,288.00)**: `hasPillar2Bvg=false, netEarnedIncomeChf=200000, max3aChf=36288` (S1).
4. **Case 4 (Without BVG, net income CHF 181,440 exact -> 20% = CHF 36,288.00)**: `hasPillar2Bvg=false, netEarnedIncomeChf=181440, max3aChf=36288` (S1).
5. **Case 5 (With BVG max CHF 7,258 @ 25% marginal tax rate -> tax saving CHF 1,814.50)**: `hasPillar2Bvg=true, marginalTaxRatePct=25, max3aChf=7258, estimatedTaxSavingChf=1814.5` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland 2026 Pillar 3a maximum limits (CHF 7,258 with BVG; 20% up to CHF 36,288 without BVG) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (LOW): calc.js matches 2026 CHF 7,258 / CHF 36,288 caps (Cases 1-4) but rounds Case 5 tax saving to integer CHF 1,815 vs CHF 1,814.50. | S1, S2 |
| 2027-01-01 | antigravity-t3-low-14 | `verified-enacted-in-force` | Remediated Case 5 rounding bug by upgrading `ch-pillar-3a` (`v004`) to `calculator-kit v1.2` (`v1.1.0-shell`) with exact integer-Rappen (`HALF_UP`) arithmetic in `descriptor.json` -> `calc.js` (`estimatedTaxSavingChf = CHF 1,814.50` exact) and 34 independent hand-calculated Oracles. | S1, S2 |
