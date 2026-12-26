# Korea Jeonse–Wolse Converter (`kr-wolse-convert`)

A lightweight, 100% offline South Korea residential lease conversion calculator (**전월세 전환율 계산기**) for phones, tablets, and desktops.

- **Region Scope**: **(A) Hard Region-Limited (`KR` — South Korea)** under the Housing Lease Protection Act Enforcement Decree Art. 9 (`주택임대차보호법 시행령 제9조`).
- **Live Site**: https://peterkuo.github.io/kr-wolse-convert/ (pending initial GitHub Pages deployment)
- **Public Directory**: https://peterkuo.github.io/webApps/

## Features

- **Jeonse → Wolse**: Converts a full Jeonse deposit into monthly Wolse rent for any target deposit using the statutory conversion rate cap (`min(10%, BOK base rate + 2.0%p)`).
- **Wolse → Jeonse & Rate Audit**: Converts monthly rent + deposit back into an equivalent Jeonse deposit and flags whether an offered lease exceeds the statutory conversion rate cap.
- **Loan vs. Wolse Comparison**: Compares monthly Jeonse loan interest (or savings opportunity cost) against monthly Wolse rent and reports the cheaper lease structure, annual savings, and break-even loan rate.
- **Privacy & Offline**: Zero server uploads, zero external runtime dependencies, deep-link URL `#` sharing, and a single-file `offline.html` download (`Ctrl+S` / `⌘S`).

## Languages

As a `(A)` hard region-limited app (`KR`), the product UI supports **Korean (`ko`)** and **English (`en`)**, with unsupported primary browser languages falling back safely to English (`en`). Public directory labels in `tools/directory-names.json` are provided in all 18 directory languages.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/kr-wolse-convert/`. It excludes URL parameters, fragments, user input, local previews, offline launches, and downloaded files.

## Disclaimer

For local estimation and reference only, based on Korea's Housing Lease Protection Act Enforcement Decree Art. 9 (`min(10%, BOK base rate + 2.0%p)`). Not formal legal or tax advice.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
