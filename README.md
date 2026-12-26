# CH Pillar 3a Tax & Stagger (`ch-pillar-3a`)

**Live App**: https://peterkuo.github.io/ch-pillar-3a/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Swiss Pillar 3a tax deduction and staggered withdrawal planner (`CH` region only). Models 2025–2026 official contribution ceilings (`CHF 7,258` with BVG / `20%` up to `CHF 36,288` without BVG), 2025+ retroactive buy-in rules, and progressive cantonal capital withdrawal tax savings across 1–5 accounts.

> **Disclaimer**: Local estimate only — not official tax, pension, or legal advice. Constants reflect 2025–2026 Swiss BSV limits (`CHF 7,258` / `CHF 36,288`), the Federal Council retroactive Pillar 3a buy-in ordinance (gaps from 2025 onward, executable 2026+, max `CHF 7,258/yr`), and benchmark single-filer, no-church-tax cantonal capital withdrawal curves (`ZG`, `ZH`, `VD`, `BE`, `GE`, `BS`). Always verify exact figures with your cantonal tax office or pension foundation.

## Features

- **2025–2026 Annual Contribution & Tax Savings**: Toggle between **With BVG** (`CHF 7,258` max) and **No BVG / Self-Employed** (`20%` of net AHV earned income up to `CHF 36,288`) and enter your marginal income tax rate to see annual income tax saved.
- **2025+ Retroactive Buy-In Estimator**: Model optional catch-up contributions (up to `CHF 7,258/yr` on top of a maxed-out current-year contribution for 2025+ gaps within the 10-year rolling window).
- **Staggered Multi-Account Withdrawal Chart**: Pure SVG comparison across `1` to `5` accounts (closed in separate calendar years) across six cantonal benchmarks (`ZG`, `ZH`, `VD`, `BE`, `GE`, `BS`).
- **Share & Copy Summary**: Built-in Web Share API / clipboard fallback and Reset with Undo.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports German (`de`) and English (`en`) UI per `(A)`-class region-specific rules (`CH`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ch-pillar-3a/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
