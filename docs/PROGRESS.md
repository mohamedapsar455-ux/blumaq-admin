# Progress

_Last updated: 2026-12-03 (Phase 1 session)_

## Current phase

**Phase 1 — Project Audit: COMPLETE, awaiting approval.** Phase 2 must not start until it is approved.

## Phases

| Phase | Status |
|---|---|
| 1 Project audit | ✅ Complete (awaiting approval) |
| 2–24 | ⏳ Pending (see DEVELOPMENT_PLAN.md) |

## Completed modules

None. No application functionality has been implemented. Phase 1 was audit and design only.

## Pending modules

All application modules (customer site, admin panel, backend), per DEVELOPMENT_PLAN.md.

## Phase 1: what was done

1. Inspected all 7 HTML pages, `store.css` (802 lines), `data.js` (123 products, 8 categories), `store.js` (778 lines, all features), and vendor libraries (GSAP 3.12.5, ScrollTrigger 3.12.5, Lenis 1.1.13).
2. Inventoried all 466 media files (40.4 MB) with dimensions, sha256 and usage, using a reproducible generator script.
3. Mapped every product to its ordered images (202 images × 2 variants = 404 files, all present, all used).
4. Documented the shared chrome, 38 interactions, motion inventory, design tokens, breakpoints and a static → dynamic content map.
5. Proposed a React component mapping.
6. Searched for admin screenshots: **none found**. Built the admin page map from the spec text.
7. Designed the MongoDB schemas, GridFS architecture, REST API, permission model, static and legacy migration, security requirements and test plan.
8. Documented the placeholder pricing found in the reference and 17 open pricing questions.
9. Captured 20 visual baseline screenshots of the original site (Chrome, 2 viewports).
10. Audited the existing scaffolds in User-site, Admin-panel, Backend, data and scripts.

## Created files

```
CLAUDE.md
docs/MASTER_SPECIFICATION.md
docs/DEVELOPMENT_PLAN.md
docs/UI_REFERENCE.md
docs/ADMIN_SCREENSHOT_MAP.md
docs/DATABASE_SCHEMA.md
docs/API_DOCUMENTATION.md
docs/PERMISSION_MATRIX.md
docs/MIGRATION_PLAN.md
docs/SECURITY_REQUIREMENTS.md
docs/TEST_PLAN.md
docs/PROGRESS.md
docs/GRIDFS_ASSET_ARCHITECTURE.md
docs/PRICING_ENGINE.md
docs/inventory/ASSET_INVENTORY.md        (generated)
docs/inventory/PRODUCT_INVENTORY.md      (generated)
docs/inventory/asset-inventory.json      (generated)
docs/baselines/customer/*.png            (20 baseline screenshots, ~26 MB)
scripts/audit/generate-inventory.cjs
scripts/audit/capture-baselines.cjs
```

## Modified files

None. No reference file, app file or existing doc was changed.

## Installed packages

None in the project. `playwright-core@1.65.2` was installed in a temporary scratch folder **outside** the repo, only to run the baseline capture against the locally installed Google Chrome.

## Commands executed (summary)

- Directory listings and file reads of the project and `D:\Project` (screenshot search).
- `node` analysis scripts (catalogue stats, image existence, checksums, dimensions).
- `node scripts/audit/generate-inventory.cjs` → `products=123 categories=8 assets=466 unused=22 duplicateGroups=5`.
- `node scripts/audit/capture-baselines.cjs` (with `NODE_PATH` pointing at the scratch install) → 20 PNGs, `no console/page errors`.

## Database schema changes

None implemented. The design is in DATABASE_SCHEMA.md.

## API changes

None. The existing `GET /` and `GET /api/health` in `Backend/src/app.js` are unchanged. The design is in API_DOCUMENTATION.md.

## Test results (actually executed)

See TEST_PLAN.md §8: original site renders without errors (pass), 0 missing images (pass), category counts consistent (pass), no duplicate SKUs (pass), 5 byte-duplicate media groups (reported).

## Known issues (reference data / existing scaffold)

- No admin screenshots supplied.
- Duplicate photos: BD-N01 image 2 = BD-N08 image 1. BD-E08 images 1 = 2. `b/dosham.webp` = `b/guide.webp`.
- 22 unreferenced media files.
- 122 of 123 products have placeholder names and prices. Only 13 boilerplate descriptions are used.
- Reference pricing logic is invented: purity factors, ×1.12 "MRP", EF-VVS ×1.12.
- Hardcoded counts throughout the HTML: mega menu, bento, "123 designs", "120+".
- Footer social links are `#`. Newsletter, video call, "Designs in store", OTP login, orders and payments are client-side only.
- Existing scaffold: `Backend/prisma` + `cloudinary.js` + root `next.config.ts` contradict the MongoDB/GridFS/Vite stack. About 50 backend placeholders and all Admin-panel files are 0 bytes. The Admin-panel has no `package.json` content. `User-site/dist` contains a stale default Vite build.
- Not a git repository.

## Pending business decisions

| # | Decision | Blocks |
|---|---|---|
| D1 | Supply admin panel screenshots (→ `Reference/Admin-Screenshots/`) | Phase 9+ |
| D2 | Confirm project root `D:\Project\blumaq-diamonds` and leaving the reference at `blumaq-store/` | Phase 2 |
| D3 | Approve deletion of stray 0-byte placeholders (Prisma, Cloudinary, next.config.ts, unrelated controllers/pages, stub docs) | Phase 2 |
| D4 | Initialise git? | Phase 2 |
| D5 | MongoDB: local replica set or Atlas for development? | Phase 3 |
| D6 | All pricing questions (PRICING_ENGINE.md §3, 17 items) | Phase 12 |
| D7 | Dashboard "Total Sale" = order count or revenue? | Phase 10 |
| D8 | Meaning of "Bulk Product" | Phase 11 |
| D9 | Meaning of "Date" in Product In Wishlist | Phase 16 |
| D10 | Order status list and "order verification" workflow | Phase 17/19 |
| D11 | Payment methods: reference (payment link / pay at store / bank transfer / instalments) vs. proposed Razorpay + COD; is the displayed price final or indicative? | Phase 17 |
| D12 | Customer login: mobile OTP (reference) vs. email/password (spec) vs. both | Phase 15 |
| D13 | Banner type ↔ homepage section mapping and per-type ratios (4:1 conflict) | Phase 13 |
| D14 | Which homepage section "Latest Product / Deal of the day" feeds (Trending rail? Gifts rail? Header "New arrivals"?) | Phase 13 |
| D15 | Collections: tags vs. separate collection entity for posters | Phase 8/13 |
| D16 | Backends for reference-only features: video-call booking, newsletter, Designs in store, pincode serviceability, gift message, Gold Plan | Phases 8/16/17 |
| D17 | Compare-at/MRP: real values, or hide the struck price? | Phase 8 |
| D18 | Verified product data (names, prices, weights, specs): from the legacy DB export or provided directly? | Phase 5/22 |
| D19 | Authorized legacy MySQL export | Phase 22 |
| D20 | Approved jewellery-specific policy texts (Terms, Privacy, Shipping & Return, CSR) | Phase 14 |
| D21 | Confirm marketing claims (IGI, BIS, lifetime exchange, 15-day returns, free insured shipping, try-at-home, 2-hr call-back) | Launch |
| D22 | Loading GIF asset (none exists in the reference) | Phase 19 |

## Next implementation task

After approval of Phase 1 and decisions **D2–D5**, start **Phase 2: Project foundation**: clean the approved placeholders, create the Admin-panel Vite app, add gsap/lenis to User-site, structure the Backend (config, error handler, response envelope, logger), write the env examples and root README with CMD/PowerShell commands, and set up Playwright + Vitest.
