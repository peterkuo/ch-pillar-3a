'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-pillar-3a",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "Switzerland — Bundesamt für Sozialversicherungen (BSV / Admin.ch)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Bundesamt für Sozialversicherungen (BSV) — BVV 3 Art. 7 (SR 831.461.3)",
    "officialUrl": "https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/bv/grundlagen-und-gesetze/grundlagen/saeule-3a.html",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Zurich",
    "sources": [
      "Bundesamt für Sozialversicherungen (BSV / Admin.ch) — Gebundene Selbstvorsorge (Säule 3a) Maximalbeträge 2026: CHF 7'258 mit Pensionskasse (BVG) / 20% des Nettoerwerbseinkommens max. CHF 36'288 ohne Pensionskasse (BVV 3 Art. 7).",
      "Swiss Confederation (ch.ch) — Pillar 3a Private Pension: Annual Tax-Deductible Contribution Limits & 2025+ Retroactive Buy-In Rules (max CHF 7'258/yr for post-2025 gaps, executable from 2026 within 10-year window).",
      "Cantonal capital withdrawal progressive tax benchmark curves (ZG, ZH, VD, BE, GE, BS — single filer, no church tax) for 1-to-5 account staggered withdrawal comparison."
    ],
    "exclusions": [
      "Does not model municipal (Gemeinde) tax multipliers, married joint filing splits, church tax (Kirchensteuer), or cantonal anti-avoidance spacing rules.",
      "Retroactive Pillar 3a buy-ins require AHV-liable income in both the gap year (2025+) and buy-in year, full current-year ordinary contribution first, and a single payment per gap year."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact integer Swiss Rappen (CHF 1.00 = 100 Rappen) with HALF_UP rounding to 2 decimal places.",
      "With BVG (2nd pillar), ordinary deductible contribution is capped at min(CHF 7,258.00, net AHV earned income) per BVV 3 Art. 7."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ch-pillar-3a-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "hasPillar2Bvg",
      "type": "enum",
      "options": [
        "yes",
        "no"
      ],
      "default": "yes",
      "privacy": "private",
      "required": true
    },
    {
      "id": "netEarnedIncomeChf",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "marginalTaxRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "5000",
      "default": "25.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "retroBuyinChf",
      "type": "money",
      "min": "0",
      "max": "725800",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "totalPotChf",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "300000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "canton",
      "type": "enum",
      "options": [
        "ZG",
        "ZH",
        "VD",
        "BE",
        "GE",
        "BS"
      ],
      "default": "ZH",
      "privacy": "private",
      "required": true
    },
    {
      "id": "accounts",
      "type": "enum",
      "options": [
        "1",
        "2",
        "3",
        "4",
        "5"
      ],
      "default": "4",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ch2026": {
      "zero": "0",
      "one": "1",
      "tenThousand": "10000",
      "bvgCapRappen": "725800",
      "noBvgCapRappen": "3628800",
      "noBvgRateBps": "2000",
      "retroCapRappen": "725800",
      "accountCountTable": {
        "1": "1",
        "2": "2",
        "3": "3",
        "4": "4",
        "5": "5"
      },
      "bracketsZG": [
        {
          "upTo": "2500000",
          "rateNum": "240"
        },
        {
          "upTo": "5000000",
          "rateNum": "400"
        },
        {
          "upTo": "10000000",
          "rateNum": "580"
        },
        {
          "upTo": "20000000",
          "rateNum": "590"
        },
        {
          "upTo": "30000000",
          "rateNum": "600"
        },
        {
          "upTo": null,
          "rateNum": "620"
        }
      ],
      "bracketsZH": [
        {
          "upTo": "2500000",
          "rateNum": "280"
        },
        {
          "upTo": "5000000",
          "rateNum": "480"
        },
        {
          "upTo": "10000000",
          "rateNum": "860"
        },
        {
          "upTo": "20000000",
          "rateNum": "920"
        },
        {
          "upTo": "30000000",
          "rateNum": "960"
        },
        {
          "upTo": null,
          "rateNum": "1000"
        }
      ],
      "bracketsVD": [
        {
          "upTo": "2500000",
          "rateNum": "360"
        },
        {
          "upTo": "5000000",
          "rateNum": "560"
        },
        {
          "upTo": "10000000",
          "rateNum": "940"
        },
        {
          "upTo": "20000000",
          "rateNum": "960"
        },
        {
          "upTo": "30000000",
          "rateNum": "980"
        },
        {
          "upTo": null,
          "rateNum": "1020"
        }
      ],
      "bracketsBE": [
        {
          "upTo": "2500000",
          "rateNum": "400"
        },
        {
          "upTo": "5000000",
          "rateNum": "640"
        },
        {
          "upTo": "10000000",
          "rateNum": "1040"
        },
        {
          "upTo": "20000000",
          "rateNum": "1080"
        },
        {
          "upTo": "30000000",
          "rateNum": "1100"
        },
        {
          "upTo": null,
          "rateNum": "1140"
        }
      ],
      "bracketsGE": [
        {
          "upTo": "2500000",
          "rateNum": "440"
        },
        {
          "upTo": "5000000",
          "rateNum": "720"
        },
        {
          "upTo": "10000000",
          "rateNum": "1160"
        },
        {
          "upTo": "20000000",
          "rateNum": "1200"
        },
        {
          "upTo": "30000000",
          "rateNum": "1240"
        },
        {
          "upTo": null,
          "rateNum": "1280"
        }
      ],
      "bracketsBS": [
        {
          "upTo": "2500000",
          "rateNum": "480"
        },
        {
          "upTo": "5000000",
          "rateNum": "800"
        },
        {
          "upTo": "10000000",
          "rateNum": "1280"
        },
        {
          "upTo": "20000000",
          "rateNum": "1320"
        },
        {
          "upTo": "30000000",
          "rateNum": "1360"
        },
        {
          "upTo": null,
          "rateNum": "1400"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "isWithBvg",
      "op": "logic.eq",
      "args": [
        "$in.hasPillar2Bvg",
        "yes"
      ]
    },
    {
      "id": "bvgCappedRappen",
      "op": "math.min",
      "args": [
        "$p.bvgCapRappen",
        "$in.netEarnedIncomeChf"
      ]
    },
    {
      "id": "noBvgRawRappen",
      "op": "math.mulDivRound",
      "args": [
        "$in.netEarnedIncomeChf",
        "$p.noBvgRateBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "noBvgCappedRappen",
      "op": "math.min",
      "args": [
        "$p.noBvgCapRappen",
        "$n.noBvgRawRappen"
      ]
    },
    {
      "id": "max3aChf",
      "op": "logic.if",
      "args": [
        "$n.isWithBvg",
        "$n.bvgCappedRappen",
        "$n.noBvgCappedRappen"
      ]
    },
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "statutoryCapRaw",
      "op": "logic.if",
      "args": [
        "$n.isWithBvg",
        "$p.bvgCapRappen",
        "$p.noBvgCapRappen"
      ]
    },
    {
      "id": "statutoryCapChf",
      "op": "math.add",
      "args": [
        "$n.statutoryCapRaw",
        "$n.zero"
      ]
    },
    {
      "id": "isCapReached",
      "op": "logic.gte",
      "args": [
        "$n.max3aChf",
        "$n.statutoryCapChf"
      ]
    },
    {
      "id": "hasPositiveOrdinary",
      "op": "logic.gt",
      "args": [
        "$n.max3aChf",
        "$p.zero"
      ]
    },
    {
      "id": "retroCapped",
      "op": "math.min",
      "args": [
        "$p.retroCapRappen",
        "$in.retroBuyinChf"
      ]
    },
    {
      "id": "appliedRetroChf",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveOrdinary",
        "$n.retroCapped",
        "$n.zero"
      ]
    },
    {
      "id": "totalDeductibleChf",
      "op": "math.add",
      "args": [
        "$n.max3aChf",
        "$n.appliedRetroChf"
      ]
    },
    {
      "id": "estimatedTaxSavingChf",
      "op": "math.mulDivRound",
      "args": [
        "$n.max3aChf",
        "$in.marginalTaxRatePct",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "retroTaxSavingChf",
      "op": "math.mulDivRound",
      "args": [
        "$n.appliedRetroChf",
        "$in.marginalTaxRatePct",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalAnnualTaxSavingChf",
      "op": "math.add",
      "args": [
        "$n.estimatedTaxSavingChf",
        "$n.retroTaxSavingChf"
      ]
    },
    {
      "id": "netOutOfPocketChf",
      "op": "math.sub",
      "args": [
        "$n.totalDeductibleChf",
        "$n.totalAnnualTaxSavingChf"
      ]
    },
    {
      "id": "accountCount",
      "op": "lookup.exact",
      "args": [
        "$p.accountCountTable",
        "$in.accounts"
      ]
    },
    {
      "id": "perAccountChf",
      "op": "math.divRound",
      "args": [
        "$in.totalPotChf",
        "$n.accountCount"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isZG",
      "op": "logic.eq",
      "args": [
        "$in.canton",
        "ZG"
      ]
    },
    {
      "id": "isZH",
      "op": "logic.eq",
      "args": [
        "$in.canton",
        "ZH"
      ]
    },
    {
      "id": "isVD",
      "op": "logic.eq",
      "args": [
        "$in.canton",
        "VD"
      ]
    },
    {
      "id": "isBE",
      "op": "logic.eq",
      "args": [
        "$in.canton",
        "BE"
      ]
    },
    {
      "id": "isGE",
      "op": "logic.eq",
      "args": [
        "$in.canton",
        "GE"
      ]
    },
    {
      "id": "lumpZG",
      "op": "tier.progressive",
      "args": [
        "$in.totalPotChf",
        "$p.bracketsZG"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "lumpZH",
      "op": "tier.progressive",
      "args": [
        "$in.totalPotChf",
        "$p.bracketsZH"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "lumpVD",
      "op": "tier.progressive",
      "args": [
        "$in.totalPotChf",
        "$p.bracketsVD"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "lumpBE",
      "op": "tier.progressive",
      "args": [
        "$in.totalPotChf",
        "$p.bracketsBE"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "lumpGE",
      "op": "tier.progressive",
      "args": [
        "$in.totalPotChf",
        "$p.bracketsGE"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "lumpBS",
      "op": "tier.progressive",
      "args": [
        "$in.totalPotChf",
        "$p.bracketsBS"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "lumpGeBs",
      "op": "logic.if",
      "args": [
        "$n.isGE",
        "$n.lumpGE",
        "$n.lumpBS"
      ]
    },
    {
      "id": "lumpBeGeBs",
      "op": "logic.if",
      "args": [
        "$n.isBE",
        "$n.lumpBE",
        "$n.lumpGeBs"
      ]
    },
    {
      "id": "lumpVdBeGeBs",
      "op": "logic.if",
      "args": [
        "$n.isVD",
        "$n.lumpVD",
        "$n.lumpBeGeBs"
      ]
    },
    {
      "id": "lumpZhVdBeGeBs",
      "op": "logic.if",
      "args": [
        "$n.isZH",
        "$n.lumpZH",
        "$n.lumpVdBeGeBs"
      ]
    },
    {
      "id": "lumpSumTaxChf",
      "op": "logic.if",
      "args": [
        "$n.isZG",
        "$n.lumpZG",
        "$n.lumpZhVdBeGeBs"
      ]
    },
    {
      "id": "perZG",
      "op": "tier.progressive",
      "args": [
        "$n.perAccountChf",
        "$p.bracketsZG"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "perZH",
      "op": "tier.progressive",
      "args": [
        "$n.perAccountChf",
        "$p.bracketsZH"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "perVD",
      "op": "tier.progressive",
      "args": [
        "$n.perAccountChf",
        "$p.bracketsVD"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "perBE",
      "op": "tier.progressive",
      "args": [
        "$n.perAccountChf",
        "$p.bracketsBE"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "perGE",
      "op": "tier.progressive",
      "args": [
        "$n.perAccountChf",
        "$p.bracketsGE"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "perBS",
      "op": "tier.progressive",
      "args": [
        "$n.perAccountChf",
        "$p.bracketsBS"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "perGeBs",
      "op": "logic.if",
      "args": [
        "$n.isGE",
        "$n.perGE",
        "$n.perBS"
      ]
    },
    {
      "id": "perBeGeBs",
      "op": "logic.if",
      "args": [
        "$n.isBE",
        "$n.perBE",
        "$n.perGeBs"
      ]
    },
    {
      "id": "perVdBeGeBs",
      "op": "logic.if",
      "args": [
        "$n.isVD",
        "$n.perVD",
        "$n.perBeGeBs"
      ]
    },
    {
      "id": "perZhVdBeGeBs",
      "op": "logic.if",
      "args": [
        "$n.isZH",
        "$n.perZH",
        "$n.perVdBeGeBs"
      ]
    },
    {
      "id": "perAccountTaxChf",
      "op": "logic.if",
      "args": [
        "$n.isZG",
        "$n.perZG",
        "$n.perZhVdBeGeBs"
      ]
    },
    {
      "id": "staggeredTotalTaxChf",
      "op": "math.mul",
      "args": [
        "$n.perAccountTaxChf",
        "$n.accountCount"
      ]
    },
    {
      "id": "staggerDiffRaw",
      "op": "math.sub",
      "args": [
        "$n.lumpSumTaxChf",
        "$n.staggeredTotalTaxChf"
      ]
    },
    {
      "id": "staggerTaxSavedChf",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.staggerDiffRaw"
      ]
    },
    {
      "id": "hasPot",
      "op": "logic.gt",
      "args": [
        "$in.totalPotChf",
        "$p.zero"
      ]
    },
    {
      "id": "safePotDenom",
      "op": "logic.if",
      "args": [
        "$n.hasPot",
        "$in.totalPotChf",
        "$p.one"
      ]
    },
    {
      "id": "lumpEffRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.lumpSumTaxChf",
        "$p.tenThousand",
        "$n.safePotDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lumpSumEffRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasPot",
        "$n.lumpEffRaw",
        "$n.zero"
      ]
    },
    {
      "id": "staggerEffRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.staggeredTotalTaxChf",
        "$p.tenThousand",
        "$n.safePotDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "staggerEffRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasPot",
        "$n.staggerEffRaw",
        "$n.zero"
      ]
    }
  ],
  "outputs": [
    {
      "id": "max3aChf",
      "ref": "$n.max3aChf",
      "type": "money",
      "primary": true
    },
    {
      "id": "statutoryCapChf",
      "ref": "$n.statutoryCapChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "isCapReached",
      "ref": "$n.isCapReached",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "appliedRetroChf",
      "ref": "$n.appliedRetroChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDeductibleChf",
      "ref": "$n.totalDeductibleChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "estimatedTaxSavingChf",
      "ref": "$n.estimatedTaxSavingChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "retroTaxSavingChf",
      "ref": "$n.retroTaxSavingChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalAnnualTaxSavingChf",
      "ref": "$n.totalAnnualTaxSavingChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "netOutOfPocketChf",
      "ref": "$n.netOutOfPocketChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "perAccountChf",
      "ref": "$n.perAccountChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "lumpSumTaxChf",
      "ref": "$n.lumpSumTaxChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "perAccountTaxChf",
      "ref": "$n.perAccountTaxChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "staggeredTotalTaxChf",
      "ref": "$n.staggeredTotalTaxChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "staggerTaxSavedChf",
      "ref": "$n.staggerTaxSavedChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "lumpSumEffRateBps",
      "ref": "$n.lumpSumEffRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "staggerEffRateBps",
      "ref": "$n.staggerEffRateBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
