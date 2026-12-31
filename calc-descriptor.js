'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "kr-wolse-convert",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "KR",
    "jurisdiction": "KR-National",
    "taxYear": 2026,
    "effectiveFrom": "2020-09-29",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Ministry of Government Legislation (국가법령정보센터) · Bank of Korea (한국은행)",
    "officialUrl": "https://www.law.go.kr/법령/주택임대차보호법/제7조의2",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Seoul",
    "sources": [
      "Housing Lease Protection Act (주택임대차보호법) Art. 7-2 & Enforcement Decree (시행령) Art. 9: min(BOK base rate + 2.0%, 10.0%)",
      "Bank of Korea (한국은행) Base Rate (https://www.bok.or.kr/)"
    ],
    "exclusions": [
      "Excludes loan origination limits, prepayment fees, tax deductions, and building maintenance fees (관리비)"
    ],
    "assumptions": [
      "Local simulation only; KRW amounts rounded HALF_UP to nearest integer won; rates encoded as integer basis points (0.01%)"
    ]
  },
  "ruleSets": [
    {
      "id": "kr-hlpa-art7-2-2020-2026",
      "from": "2020-09-29",
      "toExclusive": "2027-01-01",
      "paramsRef": "kr2026"
    }
  ],
  "format": {
    "currency": "KRW",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "j2w",
        "w2j"
      ],
      "default": "j2w",
      "privacy": "public",
      "required": true
    },
    {
      "id": "jeonseDepositKrw",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "300000000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "wolseDepositKrw",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "50000000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyRentKrw",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "1100000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "refJeonseKrw",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "300000000",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "bokBaseRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "2000",
      "default": "3.25",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "convRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "3000",
      "default": "5.25",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "loanRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "3000",
      "default": "3.80",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "seoul-300m-jeonse-cap",
      "kind": "synthetic",
      "values": {
        "mode": "j2w",
        "jeonseDepositKrw": "300000000",
        "wolseDepositKrw": "50000000",
        "monthlyRentKrw": "1150000",
        "refJeonseKrw": "300000000",
        "bokBaseRatePct": "3.25",
        "convRatePct": "5.25",
        "loanRatePct": "3.80"
      }
    }
  ],
  "params": {
    "kr2026": {
      "capMarginBps": "200",
      "capCeilingBps": "1000",
      "bpsYearDenom": "120000",
      "tieToleranceKrw": "500",
      "maxDepositKrw": "100000000000",
      "maxRentKrw": "1000000000",
      "maxBaseRateBps": "2000",
      "maxConvRateBps": "3000",
      "maxLoanRateBps": "3000"
    }
  },
  "nodes": [
    {
      "id": "isJ2W",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "j2w"
        }
      ]
    },
    {
      "id": "checkedJeonseKrw",
      "op": "round.clamp",
      "args": [
        "$in.jeonseDepositKrw"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxDepositKrw",
      "errorField": "jeonseDepositKrw"
    },
    {
      "id": "checkedWolseDepositKrw",
      "op": "round.clamp",
      "args": [
        "$in.wolseDepositKrw"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxDepositKrw",
      "errorField": "wolseDepositKrw"
    },
    {
      "id": "checkedMonthlyRentKrw",
      "op": "round.clamp",
      "args": [
        "$in.monthlyRentKrw"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxRentKrw",
      "errorField": "monthlyRentKrw"
    },
    {
      "id": "checkedRefJeonseKrw",
      "op": "round.clamp",
      "args": [
        "$in.refJeonseKrw"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxDepositKrw",
      "errorField": "refJeonseKrw"
    },
    {
      "id": "checkedBaseRateBps",
      "op": "round.clamp",
      "args": [
        "$in.bokBaseRatePct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxBaseRateBps",
      "errorField": "bokBaseRatePct"
    },
    {
      "id": "checkedConvRateBps",
      "op": "round.clamp",
      "args": [
        "$in.convRatePct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxConvRateBps",
      "errorField": "convRatePct"
    },
    {
      "id": "checkedLoanRateBps",
      "op": "round.clamp",
      "args": [
        "$in.loanRatePct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxLoanRateBps",
      "errorField": "loanRatePct"
    },
    {
      "id": "basePlusMarginBps",
      "op": "math.add",
      "args": [
        "$n.checkedBaseRateBps",
        "$p.capMarginBps"
      ]
    },
    {
      "id": "statutoryCapBps",
      "op": "math.min",
      "args": [
        "$p.capCeilingBps",
        "$n.basePlusMarginBps"
      ]
    },
    {
      "id": "j2wRawGapKrw",
      "op": "math.sub",
      "args": [
        "$n.checkedJeonseKrw",
        "$n.checkedWolseDepositKrw"
      ]
    },
    {
      "id": "j2wDiffKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.j2wRawGapKrw"
      ]
    },
    {
      "id": "j2wHasGap",
      "op": "logic.gt",
      "args": [
        "$n.j2wDiffKrw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "j2wResultRentKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.j2wDiffKrw",
        "$n.checkedConvRateBps",
        "$p.bpsYearDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "j2wCapRentKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.j2wDiffKrw",
        "$n.statutoryCapBps",
        "$p.bpsYearDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "j2wRateAboveCap",
      "op": "logic.gt",
      "args": [
        "$n.checkedConvRateBps",
        "$n.statutoryCapBps"
      ]
    },
    {
      "id": "j2wCapExceeded",
      "op": "logic.and",
      "args": [
        "$n.j2wHasGap",
        "$n.j2wRateAboveCap"
      ]
    },
    {
      "id": "j2wExcessRawKrw",
      "op": "math.sub",
      "args": [
        "$n.j2wResultRentKrw",
        "$n.j2wCapRentKrw"
      ]
    },
    {
      "id": "j2wExcessPosKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.j2wExcessRawKrw"
      ]
    },
    {
      "id": "j2wExcessMonthlyKrw",
      "op": "logic.if",
      "args": [
        "$n.j2wCapExceeded",
        "$n.j2wExcessPosKrw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "convRatePositive",
      "op": "logic.gt",
      "args": [
        "$n.checkedConvRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeConvRateDenom",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.checkedConvRateBps"
      ]
    },
    {
      "id": "w2jImpliedGapKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedMonthlyRentKrw",
        "$p.bpsYearDenom",
        "$n.safeConvRateDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "w2jEquivJeonsePosKrw",
      "op": "math.add",
      "args": [
        "$n.checkedWolseDepositKrw",
        "$n.w2jImpliedGapKrw"
      ]
    },
    {
      "id": "w2jEquivJeonseRawKrw",
      "op": "logic.if",
      "args": [
        "$n.convRatePositive",
        "$n.w2jEquivJeonsePosKrw",
        "$n.checkedWolseDepositKrw"
      ]
    },
    {
      "id": "equivJeonseKrw",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.checkedWolseDepositKrw",
        "$n.w2jEquivJeonseRawKrw"
      ]
    },
    {
      "id": "w2jHasRefAudit",
      "op": "logic.gt",
      "args": [
        "$n.checkedRefJeonseKrw",
        "$n.checkedWolseDepositKrw"
      ]
    },
    {
      "id": "w2jRefGapRawKrw",
      "op": "math.sub",
      "args": [
        "$n.checkedRefJeonseKrw",
        "$n.checkedWolseDepositKrw"
      ]
    },
    {
      "id": "w2jRefGapKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.w2jRefGapRawKrw"
      ]
    },
    {
      "id": "safeW2jRefGapDenom",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.w2jRefGapKrw"
      ]
    },
    {
      "id": "w2jActualRateRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedMonthlyRentKrw",
        "$p.bpsYearDenom",
        "$n.safeW2jRefGapDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "w2jAnnualizedRentScaled",
      "op": "math.mul",
      "args": [
        "$n.checkedMonthlyRentKrw",
        "$p.bpsYearDenom"
      ]
    },
    {
      "id": "w2jCapAnnualizedScaled",
      "op": "math.mul",
      "args": [
        "$n.w2jRefGapKrw",
        "$n.statutoryCapBps"
      ]
    },
    {
      "id": "w2jRefCapExceeded",
      "op": "logic.gt",
      "args": [
        "$n.w2jAnnualizedRentScaled",
        "$n.w2jCapAnnualizedScaled"
      ]
    },
    {
      "id": "w2jRefCapRentKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.w2jRefGapKrw",
        "$n.statutoryCapBps",
        "$p.bpsYearDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "w2jRefExcessRawKrw",
      "op": "math.sub",
      "args": [
        "$n.checkedMonthlyRentKrw",
        "$n.w2jRefCapRentKrw"
      ]
    },
    {
      "id": "w2jRefExcessPosKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.w2jRefExcessRawKrw"
      ]
    },
    {
      "id": "w2jRefExcessMonthlyKrw",
      "op": "logic.if",
      "args": [
        "$n.w2jRefCapExceeded",
        "$n.w2jRefExcessPosKrw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "w2jNoRefGapRawKrw",
      "op": "math.sub",
      "args": [
        "$n.equivJeonseKrw",
        "$n.checkedWolseDepositKrw"
      ]
    },
    {
      "id": "w2jNoRefGapKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.w2jNoRefGapRawKrw"
      ]
    },
    {
      "id": "w2jNoRefHasGap",
      "op": "logic.gt",
      "args": [
        "$n.w2jNoRefGapKrw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "w2jNoRefCapRentKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.w2jNoRefGapKrw",
        "$n.statutoryCapBps",
        "$p.bpsYearDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "w2jNoRefCapExceeded",
      "op": "logic.and",
      "args": [
        "$n.w2jNoRefHasGap",
        "$n.j2wRateAboveCap"
      ]
    },
    {
      "id": "w2jDiffKrw",
      "op": "logic.if",
      "args": [
        "$n.w2jHasRefAudit",
        "$n.w2jRefGapKrw",
        "$n.w2jNoRefGapKrw"
      ]
    },
    {
      "id": "w2jActualRateBps",
      "op": "logic.if",
      "args": [
        "$n.w2jHasRefAudit",
        "$n.w2jActualRateRawBps",
        "$n.checkedConvRateBps"
      ]
    },
    {
      "id": "w2jCapRentKrw",
      "op": "logic.if",
      "args": [
        "$n.w2jHasRefAudit",
        "$n.w2jRefCapRentKrw",
        "$n.w2jNoRefCapRentKrw"
      ]
    },
    {
      "id": "w2jCapExceeded",
      "op": "logic.if",
      "args": [
        "$n.w2jHasRefAudit",
        "$n.w2jRefCapExceeded",
        "$n.w2jNoRefCapExceeded"
      ]
    },
    {
      "id": "w2jExcessMonthlyKrw",
      "op": "logic.if",
      "args": [
        "$n.w2jHasRefAudit",
        "$n.w2jRefExcessMonthlyKrw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "diffDepositKrw",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.j2wDiffKrw",
        "$n.w2jDiffKrw"
      ]
    },
    {
      "id": "resultMonthlyRentKrw",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.j2wResultRentKrw",
        "$n.checkedMonthlyRentKrw"
      ]
    },
    {
      "id": "actualRateBps",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.checkedConvRateBps",
        "$n.w2jActualRateBps"
      ]
    },
    {
      "id": "capMonthlyRentKrw",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.j2wCapRentKrw",
        "$n.w2jCapRentKrw"
      ]
    },
    {
      "id": "capExceeded",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.j2wCapExceeded",
        "$n.w2jCapExceeded"
      ]
    },
    {
      "id": "excessMonthlyKrw",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.j2wExcessMonthlyKrw",
        "$n.w2jExcessMonthlyKrw"
      ]
    },
    {
      "id": "hasRateAudit",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.j2wHasGap",
        "$n.w2jHasRefAudit"
      ]
    },
    {
      "id": "loanMonthlyCostKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.diffDepositKrw",
        "$n.checkedLoanRateBps",
        "$p.bpsYearDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "wolseMonthlyCostKrw",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.j2wResultRentKrw",
        "$n.checkedMonthlyRentKrw"
      ]
    },
    {
      "id": "monthlyDiffKrw",
      "op": "math.sub",
      "args": [
        "$n.wolseMonthlyCostKrw",
        "$n.loanMonthlyCostKrw"
      ]
    },
    {
      "id": "negMonthlyDiffKrw",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.monthlyDiffKrw"
      ]
    },
    {
      "id": "monthlySavingsKrw",
      "op": "math.max",
      "args": [
        "$n.monthlyDiffKrw",
        "$n.negMonthlyDiffKrw"
      ]
    },
    {
      "id": "annualSavingsKrw",
      "op": "math.mul",
      "args": [
        "$n.monthlySavingsKrw",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "isTie",
      "op": "logic.lt",
      "args": [
        "$n.monthlySavingsKrw",
        "$p.tieToleranceKrw"
      ]
    },
    {
      "id": "wolseMoreExpensive",
      "op": "logic.gt",
      "args": [
        "$n.monthlyDiffKrw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cheaperNonTie",
      "op": "logic.if",
      "args": [
        "$n.wolseMoreExpensive",
        {
          "literal": "jeonse"
        },
        {
          "literal": "wolse"
        }
      ]
    },
    {
      "id": "cheaperCode",
      "op": "logic.if",
      "args": [
        "$n.isTie",
        {
          "literal": "tie"
        },
        "$n.cheaperNonTie"
      ]
    },
    {
      "id": "hasDiffDeposit",
      "op": "logic.gt",
      "args": [
        "$n.diffDepositKrw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeDiffDepositDenom",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.diffDepositKrw"
      ]
    },
    {
      "id": "breakevenW2JRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.wolseMonthlyCostKrw",
        "$p.bpsYearDenom",
        "$n.safeDiffDepositDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "breakevenPosBps",
      "op": "logic.if",
      "args": [
        "$n.isJ2W",
        "$n.checkedConvRateBps",
        "$n.breakevenW2JRawBps"
      ]
    },
    {
      "id": "breakevenRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasDiffDeposit",
        "$n.breakevenPosBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "loanVsWolseComparison",
      "op": "compare.cost",
      "planIds": [
        "jeonse",
        "wolse"
      ],
      "args": [
        "$n.loanMonthlyCostKrw",
        "$n.wolseMonthlyCostKrw"
      ]
    }
  ],
  "outputs": [
    {
      "id": "statutoryCapBps",
      "ref": "$n.statutoryCapBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "diffDepositKrw",
      "ref": "$n.diffDepositKrw",
      "type": "money"
    },
    {
      "id": "resultMonthlyRentKrw",
      "ref": "$n.resultMonthlyRentKrw",
      "type": "money"
    },
    {
      "id": "equivJeonseKrw",
      "ref": "$n.equivJeonseKrw",
      "type": "money"
    },
    {
      "id": "actualRateBps",
      "ref": "$n.actualRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "capMonthlyRentKrw",
      "ref": "$n.capMonthlyRentKrw",
      "type": "money"
    },
    {
      "id": "capExceeded",
      "ref": "$n.capExceeded",
      "type": "boolean"
    },
    {
      "id": "excessMonthlyKrw",
      "ref": "$n.excessMonthlyKrw",
      "type": "money"
    },
    {
      "id": "hasRateAudit",
      "ref": "$n.hasRateAudit",
      "type": "boolean"
    },
    {
      "id": "loanMonthlyCostKrw",
      "ref": "$n.loanMonthlyCostKrw",
      "type": "money"
    },
    {
      "id": "wolseMonthlyCostKrw",
      "ref": "$n.wolseMonthlyCostKrw",
      "type": "money"
    },
    {
      "id": "monthlySavingsKrw",
      "ref": "$n.monthlySavingsKrw",
      "type": "money"
    },
    {
      "id": "annualSavingsKrw",
      "ref": "$n.annualSavingsKrw",
      "type": "money"
    },
    {
      "id": "cheaperCode",
      "ref": "$n.cheaperCode",
      "type": "text"
    },
    {
      "id": "breakevenRateBps",
      "ref": "$n.breakevenRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "loanVsWolseComparison",
      "ref": "$n.loanVsWolseComparison",
      "type": "comparison"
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
        "type": "kpi",
        "refs": [
          "resultMonthlyRentKrw",
          "equivJeonseKrw",
          "statutoryCapBps"
        ]
      },
      {
        "type": "compare",
        "refs": [
          "loanMonthlyCostKrw",
          "wolseMonthlyCostKrw"
        ]
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "KR-LAW-SPOT-1-100M-BOK250",
      "KR-LAW-SPOT-2-100M-BOK300",
      "KR-LAW-SPOT-3-100M-BOK350",
      "KR-LAW-SPOT-4-100M-BOK900-CAP10",
      "KR-LAW-SPOT-5-240M-BOK250",
      "KR-J2W-SEOUL-300M-DEFAULT",
      "KR-J2W-OVER-CAP-6PCT",
      "KR-W2J-OVER-CAP-120MAN"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
