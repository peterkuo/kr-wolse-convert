# LAW-SPEC: South Korea Jeonse-to-Wolse Statutory Conversion Rate (`kr-wolse-convert`)

## 1. Metadata & Effective Window
- **App Slug**: `kr-wolse-convert`
- **Jurisdiction**: South Korea (KR)
- **Statute / Scheme**: Housing Lease Protection Act (*주택임대차보호법*) Art. 7-2 & Enforcement Decree Art. 9 — Statutory Jeonse-to-Wolse Conversion Rate Cap (`min(BOK Base Rate + 2.0%, 10.0%)`)
- **Active Law Window**: `2020-09-29` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: KRW (₩); monthly rent rounded to nearest integer won.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Government Legislation (국가법령정보센터) | 주택임대차보호법 제7조의2 및 시행령 제9조 (월차임 전환 시 산정률 제한: min(기준금리 + 2%, 10%)) | https://www.law.go.kr/법령/주택임대차보호법/제7조의2 |
| S2 | Bank of Korea (한국은행 / BOK) | 한국은행 기준금리 추이 | https://www.bok.or.kr/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `convertedDepositKrw` | integer | `>= 0` | `100000000` | Portion of jeonse deposit converted into monthly rent in KRW. |
| `bokBaseRatePct` | number | `>= 0` | `2.5` | Current Bank of Korea base rate (%). |

### 3.2 Core Statutory Constants (Housing Lease Protection Act Art. 7-2)
1. **Statutory Maximum Conversion Rate** (S1):
   - `maxRatePct = min(bokBaseRatePct + 2.0, 10.0)`.
   - Applies to mid-term conversions and contract renewals (mandatory statutory ceiling).
2. **Maximum Legal Monthly Rent**:
   - `maxMonthlyRentKrw = round0(convertedDepositKrw * (maxRatePct / 100) / 12)`.

### 3.3 Exact Calculation Algorithm
```text
maxRatePct = min(bokBaseRatePct + 2.0, 10.0)
maxMonthlyRentKrw = round0(convertedDepositKrw * (maxRatePct / 100) / 12)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (₩100M deposit, BOK 2.5% -> cap 4.5% -> ₩375,000/mo)**: `convertedDepositKrw=100000000, bokBaseRatePct=2.5, maxRatePct=4.5, maxMonthlyRentKrw=375000` (S1).
2. **Case 2 (₩100M deposit, BOK 3.0% -> cap 5.0% -> ₩416,667/mo)**: `convertedDepositKrw=100000000, bokBaseRatePct=3, maxRatePct=5, maxMonthlyRentKrw=416667` (S1).
3. **Case 3 (₩100M deposit, BOK 3.5% -> cap 5.5% -> ₩458,333/mo)**: `convertedDepositKrw=100000000, bokBaseRatePct=3.5, maxRatePct=5.5, maxMonthlyRentKrw=458333` (S1).
4. **Case 4 (High BOK 9.0% -> capped at statutory 10.0% ceiling -> ₩833,333/mo)**: `convertedDepositKrw=100000000, bokBaseRatePct=9, maxRatePct=10, maxMonthlyRentKrw=833333` (S1).
5. **Case 5 (₩240M deposit, BOK 2.5% -> cap 4.5% -> ₩900,000/mo exact)**: `convertedDepositKrw=240000000, bokBaseRatePct=2.5, maxRatePct=4.5, maxMonthlyRentKrw=900000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Korean Housing Lease Protection Act Art. 7-2 jeonse-to-wolse conversion cap `min(BOK + 2%, 10%)` across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B7 | `verified-enacted-in-force` | Blind runtime audit of `app.js` matched `min(10, baseRate + 2)` conversion cap and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
