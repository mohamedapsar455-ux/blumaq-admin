# Migration Plan

Two separate migrations:

- **A. Static HTML site → MongoDB/GridFS.** Phase 5; dev/staging data only.
- **B. Legacy MySQL → MongoDB.** Phase 22; needs an authorized export.

Neither touches the live website or the live database.

---

## A. Static site → MongoDB + GridFS

### A1. Inputs (read-only)

| Source | Extract |
|---|---|
| `blumaq-store/assets/js/data.js` (evaluated in a `vm` sandbox, never `require`d globally) | 8 categories, 123 products, `LIFE` lifestyle map, `RATES`, `WA` |
| `blumaq-store/*.html` | hero slides, stories, bento tiles (+ sizes), promo duo, posters (home + category page), promise band, USP, 4Cs, reels (video + poster + caption), store block, SEO block, footer, contact info, mega-menu featured products |
| `blumaq-store/assets/js/store.js` | per-category reel map, vouchers (seeded inactive), purity factors (recorded as placeholder pricing; **not** imported as rules), size tables, payment option labels |
| `blumaq-store/assets/{b,c,img,p,v}` | 466 media files (40.4 MB) — inventory in `docs/inventory/` |

### A2. Mapping

| Static | Mongo |
|---|---|
| `CATS[i].id/name` | `categories.slug/name`, `displayOrder = i` |
| `CATS.img` (`b:` key or product image) | `categories.bannerImage` |
| `CATS.thumb` | `categories.thumbImage` (+ `logo` = same asset until admin uploads a 1:1 logo) |
| bento tile image + class `big`/`tall` | `categories.homeImage`, `homeTileSize` |
| `LIFE[cat]` | `categories.lifestyleImage` (empty for nosepins) |
| reel map (`rings→reel-rings`, … `nosepins→reel-diamond`) | `categories.reelVideo` |
| `CATS.count/min` | **not imported** (computed) |
| `p.c` | `products.sku` (+ `sourceRef: static:BD-R01`) |
| `p.n` | `name`; `slug = kebab(name)-kebab(sku)` |
| `p.cat` | `category` |
| `p.m` | `metalLabel`; parsed → `goldKarat` 18/22, `metalColour` yellow/rose |
| `p.p` | `priceOverridePaise = p.p*100`, `pricingMode: override`, `priceVerification: pending` (**verified only for 22NP3276**) |
| `p.t` | `tags: [p.t]` |
| `p.br` | `isBridal` (+ tag `Bridal` for filter parity: store.js treats "Bridal" collection as `br`) |
| `p.im[n]` | `images[n] = {asset, order:n}`; `-s`/`-l` files become **variants of one asset** |
| `p.d` | `shortDescription` + `descriptionHtml` `<p>…</p>` (marked boilerplate) |
| all products | `status: draft`, `isActive: false`, `verification: pending`. A **dev-preview flag** (`DEV_PREVIEW_DRAFTS=true`, non-production only) lets the React site render drafts for visual comparison. |
| `RATES` | `metal_rates` (24K 13680, 22K 12540, 18K 10265, silver 172 ₹/g, effective 2026-12-03), `source: placeholder` |
| `WA`, phones, email, address | `business_settings` (from contact.html/footer) |
| hero slides, duo, posters, 4Cs | `banners` by type, with `layout` capturing gradient/teal/photo, gem & scatter images, object-position |
| home section copy, reels | `homepage_sections` |
| vouchers BLUMAQ5/FIRST2K/GIFT1K | `coupons` status inactive (pending approval) |
| logo-ink / logo-white / icon-192 / icon-512 | `branding.headerLogo / footerLogo / favicon / appLogo`. Loading GIF: none exists. |

### A3. Algorithm (`Backend/scripts/migrate-static.js`)

1. Start a `runId` and open the report.
2. **Assets:** walk the folders. For each file: sha256 → if `migration_map(static, path)` exists, skip. Otherwise, if an asset with the same checksum exists, **reuse its binary** (record the duplicate in the report) and add a map entry. Otherwise, stream it into GridFS bucket `media` and create an `assets` doc (`originalPath`, `width`, `height`, `assetType` by folder, `visibility: public` for used files, `private` + `status: unmapped` for the 22 unreferenced files).
3. **Product image pairs:** group `CODE-n-s` and `CODE-n-l` into one asset with variants `s` (560w) and `l` (1300w).
4. **Categories** upsert by `slug`. **Brands:** default "Blumaq Diamonds" (draft until confirmed).
5. **Products** upsert by `sku`. Image order is preserved exactly as `im[]`. Images are never inferred by name similarity: only the explicit `im[]` keys are used.
6. Homepage content, banners, settings and rates are upserted by natural keys (`banners.sourceRef`, `homepage_sections.key`, `business_settings.key`).
7. Recompute category stats and update `assets.usage`.
8. Write `Backend/scripts/reports/migration-<runId>.json` + `.md`.

**Idempotency:** every write is an upsert keyed by `migration_map` / natural key, and binaries are deduplicated by checksum. Re-running produces no new documents (asserted by an integration test). `--dry-run` reports without writing.

### A4. Report fields

Total discovered assets · imported · reused (duplicate checksum) · duplicate groups (currently 5: `dosham`=`guide`, BD-E08-1=BD-E08-2 (s,l), BD-N01-2=BD-N08-1 (s,l)) · missing images (currently 0) · failed imports · unmapped files (currently 22) · imported products (123) / categories (8) · unverified product info (122) · unverified prices (122) · placeholder rates.

### A5. Known data-quality items to raise with the business

- BD-N01 gallery image 2 = BD-N08 main image (same photo on two products).
- BD-E08 has the same photo twice.
- 4 non-`BD-` codes (18NP1187, 18NP1190, 18NP2041, 22NP3276) look like real legacy codes. Only 22NP3276 has a verified price.
- Only 13 distinct descriptions are used across 123 products.

---

## B. Legacy MySQL → MongoDB

### B1. Preconditions (none met yet)

- [ ] Written authorization and an **authorized SQL dump** (or read-only replica credentials supplied securely, not via screenshots).
- [ ] Schema documentation or the dump DDL (the System Setup screenshot suggests a vendor e-commerce script; table names are to be confirmed from the DDL, not guessed).
- [ ] Approved migration plan and staging environment.
- [ ] Backup and rollback plan for the target DB.

**Never** use credentials visible in screenshots. Never connect to the production MySQL.

### B2. Approach

1. Restore the dump into a local or staging MySQL (Docker), isolated from the network.
2. Profile: table list, row counts, FK relationships, encodings, money/weight column units.
3. Write `docs/LEGACY_MAPPING.md` (table → collection, column → field, transform rules) and get it approved.
4. ETL scripts `Backend/scripts/legacy/*.js`: read via `mysql2` (read-only user) → transform → upsert by `legacyId` → record `migration_map(source: mysql, sourceKey: table:id)`.
5. Order: settings → roles → staff → categories → brands → products (+ images, downloaded from the legacy storage path supplied by the business) → customers → addresses → coupons → orders + items (snapshots, original amounts and currency preserved exactly) → blogs → banners → announcements → social links → approved policy pages.
6. Validate: per-table row counts, FK integrity (orphans report), sum of order totals per month matches the source, sample-based manual check, image reachability.
7. Run on staging, get business sign-off, then plan the production cut-over (freeze window, final delta, DNS switch, rollback).

### B3. Mapping targets

Products · categories · specifications · real jewellery pricing inputs · product images · customers · employees · roles · orders · order items · blogs · blog categories · coupons · banners · announcements · social links · business settings · approved policy pages.

### B4. Accounts and passwords

Legacy password hashes are imported **only** if the algorithm is identified and verifiable (e.g. bcrypt `$2y$`, which can be verified and transparently rehashed on login). Otherwise accounts are created without passwords and users get a password-reset or OTP onboarding flow. Staff accounts always require a password reset.

### B5. Rules

Records are never invented. Missing data is reported, not filled in. Production data is not migrated until the plan is approved. The static site is **not** a backup of the business database.
