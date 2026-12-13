# Phase 3 Handover — Customer UI Conversion

> Phase 3 delivers a complete React + Vite customer site that replicates all 7 pages and shared chrome from `blumaq-store/`, with working backend integration via the dev server.

## Architecture

```
User-site/              React 19 + Vite 8, port 5173
├── src/
│   ├── api/client.js   Axios instance → localhost:5000/api
│   ├── components/
│   │   ├── home/       13 homepage section components
│   │   ├── layout/     Header, Footer, AnnouncementBar, MegaMenu, etc.
│   │   ├── shop/       FilterSidebar
│   │   ├── ui/         ProductCard, Modal, Toast, ScrollToTop, WhatsAppFAB
│   │   └── icons/      Icons.jsx (original IC set, inline SVG)
│   ├── hooks/          useSiteData, useHomepageData, useGsapAnimations, useLenis, useScrollReveal
│   ├── pages/          HomePage, ShopPage, CategoryPage, ProductPage, SearchPage, CartPage, ContactPage
│   ├── stores/         Zustand (uiStore: cart, wish, recent, toast, modal)
│   └── utils/          storage, assets, formatPrice
├── public/assets/css/store.css  Original CSS imported unchanged
└── tests/              8 test files, 93 tests
```

## Pages Implemented

| Page | Route | Reference | Components |
|---|---|---|---|
| Home | `/` | `index.html` | 13 section components + HeroSlider |
| Shop | `/shop` | `shop.html` | FilterSidebar, ProductCard grid, sort, pagination |
| Category | `/category` | `category.html` | Category rows with price-range chips |
| Product | `/product?code=X` | `product.html` | Gallery, options, sticky bars, similar/recent rails |
| Search | `/search` | `search.html` | Debounced API search, trending, recents, popular rail |
| Cart | `/cart` | `cart.html` | 3-step checkout (cart → delivery → payment → done) |
| Contact | `/contact` | `contact.html` | Form validation, success modal |

## Homepage Section Mapping (15 DB → 13 Components)

| DB Section Key | Order | React Component | Notes |
|---|---|---|---|
| `promo_strip` | 0 | — | Part of Layout chrome (AnnouncementBar) |
| `stories` | 1 | `StoriesStrip` | Category story circles |
| `bento` | 2 | `BentoGrid` | Category grid tiles |
| `trending` | 3 | `ProductRail` | Bestseller + new arrival rail |
| `promo_duo` | 4 | `PromoDuo` | Two promotional cards |
| `posters` | 5 | `PosterStrip` | Full-width poster cards |
| `promise_band` | 6 | `PromiseBand` | Brand promise section |
| `prices` | 7 | `PriceGrid` | Price range filter tiles |
| `gifts` | 8 | `ProductRail` | Gifts under ₹40K rail |
| `recommended` | 9 | `RecommendedFeed` | Category chips + load more grid |
| `usp` | 10 | `UspCounters` | Counter stats with animation |
| `know_4cs` | 11 | `FourCs` | Diamond education section |
| `reels` | 12 | `ReelsStrip` | Video reels auto-play |
| `store_block` | 13 | `StoreBlock` | Physical store CTA |
| `seo_block` | 14 | — | SEO metadata (not visual) |

HeroSlider uses 3 `Banner` documents from the API, not a HomepageSection.

## Interactions Implemented

88 JS interactions from store.js (778 lines) fully mapped to React equivalents:
- 4 state/storage interactions (localStorage cart, wishlist, recently viewed)
- 4 cart/wishlist interactions (add, remove, fly animation, badges)
- 1 toast system
- 3 product card interactions (image swap, stagger animation)
- 2 scroll reveal (IntersectionObserver)
- 4 modal system (open, close, overlay click, Escape key)
- 11 modal dialogs (enquiry, login, pincode, size guide, video call, voucher, gift, wishlist, quick view, share, video)
- 1 click delegation (converted to React onClick handlers)
- 6 chrome/layout interactions (promo rotate, header sticky, back-to-top, footer toggle, nav active, search)
- 6 motion/GSAP (Lenis, ScrollTrigger, reduced motion, counters, reels play, refresh)
- 4 home page (hero slider, trending rail, gifts rail, recommended feed)
- 8 shop page (filters, sort, chips, load more, campaign banner, category banner, in-store toggle)
- 15 product page (gallery, zoom, video, purity, metal, diamond, customise, size, pincode, add/buy, sticky bars, similar, recent, details)
- 10 cart/checkout (3-step flow, qty, remove, move-to-wishlist, voucher, gift, delivery form, payment, order confirmation, step indicator)
- 4 search page (live search, recents, popular rail, empty state)
- 2 category page (category rows, price chips)
- 2 contact page (form submission, counters+reels)
- 1 icon set (25 inline SVG icons)

Full mapping: `docs/INTERACTION_CHECKLIST.md`

## Animation Lifecycle

- **Lenis**: Single instance via `useLenis` hook, stopped on modal open, started on close
- **GSAP**: `gsap.context()` in `useLayoutEffect`, `revert()` on unmount
- **ScrollTrigger**: `refresh()` called after data loads and route changes
- **Scroll reveal**: `useScrollReveal` with IntersectionObserver on `[data-up]` elements
- **Reduced motion**: All hooks check `prefers-reduced-motion: reduce`

## Data Flow (Phase 3)

Products, categories, homepage sections, settings, and assets are served by the backend API.
The dev server (`Backend/scripts/dev-server.js`) uses mongodb-memory-server with the full static migration (123 products, 8 categories, 264 assets).

Cart, wishlist, recently viewed, vouchers, and gift messages use `localStorage` via the Zustand store.

## Closure Fixes (2026-12-05)

Hardcoded business images removed from admin-managed dynamic components:
- **MegaMenu.jsx** — Featured images derive from category `bannerImage`/`homeImage`/`lifestyleImage` via GridFS `assetUrl()`. Generic SVG placeholder when no asset populated.
- **BentoGrid.jsx** — `BENTO_IMAGES` dict removed. `imgSrc()` cascades `homeImage` → `bannerImage` → generic SVG placeholder.
- **StoriesStrip.jsx** — `thumbSrc()` uses `cat.thumbImage` via `assetUrl()`. Bridal story uses generic SVG placeholder.
- **CategoryPage.jsx** — `THUMB_FALLBACK` dict (8 hardcoded paths) replaced with `THUMB_PLACEHOLDER` SVG. `COLLECTIONS` array's `img` properties removed; poster images use `POSTER_PLACEHOLDER` SVG.

Asset count reconciliation: 264 uploads → 261 unique Asset documents (3 checksum-based deduplication pairs) → 755 GridFS files (original + s/m/l variants). See `docs/MIGRATION_REPORT.md` lines 87–99.

## Known Gaps (for Phase 4)

1. **HeroSlider fallback data**: Has static fallback banners for when API hasn't loaded yet — Phase 4 removes fallbacks
2. **Static content images**: Components like PosterStrip, HeroSlider, ShopPage banners still reference `/assets/` static paths — these are site template content (not admin-managed categories) served from GridFS via the backend
3. **data.js dependency**: The original `data.js` import is still present for fallback; Phase 4 removes it entirely
4. **Empty `src` warnings**: Some React dev-mode warnings remain for components where asset loading is asynchronous

## Dev Server Setup

```bash
cd Backend
node scripts/dev-server.js    # Starts in-memory MongoDB + Express on port 5000

cd User-site
npm run dev                    # Vite on port 5173
```

Requires: `process.env.DEV_PREVIEW_DRAFTS = 'true'` set before `loadEnv()` (already done in `dev-server.js`).

## Test Results

- **User-site**: 8 files, 93 tests, 0 failures
- **Backend**: 5 files, 81 tests, 0 failures
- **Playwright**: 20 screenshots captured (10 pages × 2 viewports)
- **API**: All endpoints verified with correct data counts

Full report: `docs/PHASE_3_TEST_REPORT.md`

## Codex acceptance checkpoint ? 2026-12-05

The latest user handover reopens Phase 3 acceptance. Phase 4 still requires explicit approval. The references and original baselines remain unchanged.

- Existing image records back the homepage banner decorative images, Bento tiles, stories, promotions, collection posters, 4Cs, reels, and store block. The category route also supplies catalogue banners, product-gallery lifestyle assets and configured featured products.
- Backend/scripts/restore-phase3-media.js resolves existing MigrationMap and Asset records and fills empty section media slots and category product or video references. The script preserves preconfigured references and performs no asset uploads. The API suite exercises replay in an isolated database.
- Atlas rejected a new connection on two attempts. The inherited port 5000 server uses MongoDB Memory Server. Persistent reference updates and current Atlas counts remain pending.
- The backend now enforces development-only draft preview. Local checkout no longer creates an order number, clears the cart, or renders a confirmation from a URL hash. No live payment or order action is supplied.
- See CODEX_HANDOVER.md for the remaining acceptance steps and actual results.

## Follow-up on checkpoint 4afcff2

Search now uses API-backed literal matching against reference fields and order. The UI restores category thumbnails, recents, suggestions, the popular rail and the enquiry drawer. Home trending and gift selection and interleaved recommendations use the original rules with database-backed results.

Atlas SRV and node DNS passed. All three TLS handshakes failed before authentication. No persistent media update ran. No product publication state changed.

## 2026-12-06 Phase 3 verification checkpoint

The listener on port 5000 was still the in-memory dev-server.js fixture when inspected. Direct MongoDB authentication to the configured Atlas blumaq_dev database could not begin because all three Atlas nodes returned ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR. The outside-sandbox diagnostic resolved all three SRV records and opened TCP on each. The TLS alerts persisted. The targeted updater was therefore not run against Atlas. Actual counts, allocated storage, persistence and duplicate checks remain unverified. No persistent writes or uploads were attempted.

## 2026-12-06 Atlas acceptance evidence

The running port 5000 process is Backend/src/server.js. The live API category IDs matched the authenticated Cluster0 blumaq_dev connection. The reference updater ran on Atlas, changed seven homepage sections and eight categories, and produced the same stored reference state when replayed after reconnect. No complete migration ran and the five product/category/GridFS baseline counts stayed unchanged. All 668 audited references resolved, with no missing GridFS files or duplicate asset checksums. All 234 mapped public image URLs returned image data. Actual original-image fallback returned identical 20,722-byte responses for the original, medium, and large requests.

### Final acceptance checkpoint

Atlas regression completed with 98 backend passes, 93 frontend passes, 64 Playwright passes and four viewport-specific skips. The production build succeeded. The interaction matrix stands at 65 passed, 8 partial, 8 pending and 7 deferred. Phase 3 acceptance remains open for the unresolved interaction checks and visual exceptions. See the [test report](PHASE_3_TEST_REPORT.md#final-atlas-backed-regression).

## Final closure and local Atlas verification

Checkpoint `31b553f` remains the latest authenticated Atlas evidence. The final direct connection attempt against the existing `blumaq_dev` configuration returned `ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR` on all three Atlas nodes before authentication. The actual `Backend/src/server.js` process exited with `MongooseServerSelectionError` and `ReplicaSetNoPrimary` before listening on port 5000. The final check performed no migration or media updates.

From the approved network, start the actual development backend in PowerShell:

```powershell
Set-Location D:\Project\blumaq-diamonds\Backend
$env:DEV_PREVIEW_DRAFTS = 'true'
npm.cmd start
```

After the API reports that it is listening on port 5000, use a second PowerShell terminal:

```powershell
Set-Location D:\Project\blumaq-diamonds
New-Item -ItemType Directory -Path coverage -Force | Out-Null
node scripts/verify-phase3-atlas.cjs 2>&1 | Tee-Object -FilePath coverage\phase3-atlas-local.log
$LASTEXITCODE
```

The checker authenticates to the configured development database, compares the API category IDs with Atlas, and checks selection across categories and price bands, facet and category counts, a ring search, sort order, pagination and GridFS image delivery. It prints test counts or an error class. The local replay is awaiting results. The final closure state is recorded in [phase3-verification.json](phase3-verification.json).

The December 6 credential review recorded no rotation. No secret-store or session-invalidation evidence is available to confirm an external rotation. The credential encryption key was left in place. [Credential review](CODEX_HANDOVER.md#credential-rotation-review)

## Post-rotation acceptance

The owner restored network access and reported rotating the staff and customer JWT, refresh, CSRF and credential-encryption keys before restarting the actual backend. The read-only replay authenticated to Cluster0 `blumaq_dev` and matched the API's category and product IDs to Atlas. The database has 123 products, all draft, eight categories, 261 unique assets, 755 GridFS files, 794 GridFS chunks, 15 homepage sections and three banners. The metadata snapshot matched after reconnecting. No migration, upload, publication or other Atlas write was performed during this replay.

The owner reported that the replacement Atlas password appeared in a screenshot. Phase 3 remains open pending owner confirmation of secure password re-rotation. [Current evidence](phase3-verification.json)

## Final owner approval and credential replay

The owner confirmed that the exposed Atlas password was replaced with a strong random password and revoked, and that the actual development backend was restarted. A fresh authenticated read-only connection to Cluster0 `blumaq_dev` matched the products and categories returned by port 5000. All acceptance counts remained unchanged. The two local secret files remain ignored and untracked, and the configured-secret scan found no literal matches in the repository, index or existing production bundle. [Final test evidence](PHASE_3_TEST_REPORT.md#owner-approved-credential-replay-and-browser-diagnosis)
## Final Phase 3 functional acceptance

The final unfiltered browser regression passed all 78 applicable tests with zero unexpected failures, zero flaky tests and four expected viewport-specific skips.

MongoDB Atlas integration, catalogue filtering, sorting, pagination, homepage content, GridFS media delivery and customer website interactions have passed acceptance verification.

All 81 required Phase 3 interactions have passed. Seven documented features remain deferred to their designated development phases.

Functional acceptance: APPROVED.

Security acceptance is complete as of 2026-12-13. The owner confirmed that the Atlas password was replaced after the latest screenshot, the exposed password was revoked, and the backend was verified with the replacement. This checkpoint relies on owner confirmation. No independent Atlas replay was performed today.

Phase 4 still requires explicit user approval.
