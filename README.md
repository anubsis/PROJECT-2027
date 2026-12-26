
# PROJECT-2027

**New direction on `essentials-mvp`:** read [the Essentials blueprint](ESSENTIALS-BLUEPRINT.md). Run `npm start`, then open [the new interface](http://localhost:4173/essentials.html). The original application and live site remain on `main`; this branch is not a production deployment. The sections below document the original application.

The Essentials preview now includes TBC alongside BOG. Use the bank selector, then ATMs, Cash-in or Branches. Run `npm run refresh:tbc` to refresh the official bilingual directory. [TBC source, coverage and quarantine notes](assets/data/TBC-SOURCE.md) explain why one suspicious coordinate is withheld and why cash-deposit machines are distinct from the separate TBC Pay payment kiosk network. Public preview: https://anubsis.github.io/wemo-essentials-preview/.

Internal product prototype.

This repository contains UI experiments, design concepts, and frontend prototypes for a location-based mobile application.

## Run the working local app

With Node.js 22.13+ installed, run `npm start` and open http://localhost:4173. No package installation or external database is needed. Accounts, saved places, owned businesses and customer bookings persist in a local SQLite database.

See [LOCAL-DEVELOPMENT.md](LOCAL-DEVELOPMENT.md) for local testing, and [PUBLIC-LAUNCH.md](PUBLIC-LAUNCH.md) for the connected MVP, supported hosting setup and public launch requirements.

### Bank of Georgia map data

The banking map reads Bank of Georgia's current branch, ATM and BOGPAY terminal feed through the cached `/api/bog/locations` server route. Static hosting and unavailable upstream requests fall back to normalized snapshots in `assets/data/`. Run `npm run refresh:bog` to refresh all three snapshots from the official feed.

The bank map preserves the camera when switching services, supports city/address search and permission-based nearby location, and lets users choose between machines sharing a coordinate. Saved-feed dates are displayed during fallback. Four exact upstream coordinate records identified on 2026-12-25 are withheld by `assets/js/bank-map.js` because they conflict with their supplied addresses. They are automatically eligible again if BOG corrects those coordinates. Other positions follow the official feed and have not been individually surveyed. The directory does not verify current cash balances or machine operation. Run `node tests/bank-map-workflow.cjs` with Playwright available for the English/Georgian mobile regression check.

## Status

🚧 Work in Progress

## Notes

This repository is under active development and does not represent the final product.

Some assets, functionality, and documentation are intentionally omitted.

## Typography

English uses **Plus Jakarta Sans** throughout the app; Georgian uses **BPG Nino Mtavruli**. The shared families are defined in `assets/fonts.css` and selected through `--font-ui` by the page language.

All new text, titles, cards, dialogs and controls should inherit the font. When a CSS `font` shorthand or third-party component requires an explicit family, use `var(--font-ui)`. Do not introduce page-specific font families. Keep weight and size separate: use 700–800 for bold headings and 400–600 for readable body text. The English variable fonts and their license are hosted in `assets/fonts/plus-jakarta-sans/`.

Georgian regular and bold font files live in `assets/fonts/bpg-nino-mtavruli/`. Their source lists CC BY-NC-ND 4.0; commercial deployment requires appropriate font rights. Noto Sans Georgian remains a fallback for characters absent from BPG. Georgian capitals are a visual font treatment; stored text is not rewritten.
