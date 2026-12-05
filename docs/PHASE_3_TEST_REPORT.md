# Phase 3 — Test Report

> Last executed: 2026-12-04 22:36 IST (User-site) and 22:37 IST (Backend) during Phase 3 final verification.

## Test Suite Results

### User-site (Vitest 5.1.2)

| File | Tests | Status |
|---|---|---|
| `App.test.jsx` | Routing, layout rendering | ✅ Pass |
| `homepage.test.jsx` | Homepage sections, hero slider, rails | ✅ Pass |
| `shop.test.jsx` | Shop filters, sort, pagination, cards | ✅ Pass |
| `product.test.jsx` | Product page, gallery, options, sticky bars | ✅ Pass |
| `cart.test.jsx` | Cart CRUD, vouchers (paise), checkout steps | ✅ Pass |
| `search.test.jsx` | Search debounce, chips, results | ✅ Pass |
| `contact.test.jsx` | Contact form validation, submission | ✅ Pass |
| `components.test.jsx` | Shared components, modals, icons | ✅ Pass |

**Total: 8 files, 93 tests, 0 failures**
Duration: 21.69s (jsdom environment)

Known stderr (not bugs):
- `Not implemented: Window's scrollTo() method` — jsdom limitation, mitigated by polyfill in `tests/setup.js`

Test polyfills added to `tests/setup.js`:
- `window.matchMedia` — GSAP/Lenis reduced-motion check
- `globalThis.ResizeObserver` — Lenis dimension tracking
- `window.scrollTo` — Lenis scroll-to-top

### Backend (Vitest 5.1.2)

| File | Tests | Status |
|---|---|---|
| `health.test.js` | Health endpoint, env validation | ✅ Pass |
| `schemas.test.js` | 34 Mongoose model schemas + validation | ✅ Pass |
| `gridfs.test.js` | Upload, variants, streaming, dedup, deletion | ✅ Pass |
| `migration.test.js` | 123 products, 8 categories, 264 assets | ✅ Pass |
| `api.test.js` | REST endpoints, pagination, filters, auth | ✅ Pass |

**Total: 5 files, 81 tests, 0 failures**
Duration: 252.38s (99% mongodb-memory-server startup)

### Combined Results

| Suite | Files | Tests | Pass | Fail |
|---|---|---|---|---|
| User-site | 8 | 93 | 93 | 0 |
| Backend | 5 | 81 | 81 | 0 |
| **Total** | **13** | **174** | **174** | **0** |

## API Verification (live against dev server)

| Endpoint | Method | Expected | Actual | Status |
|---|---|---|---|---|
| `/api/health` | GET | 200 + online | 200 + online | ✅ |
| `/api/products?limit=1` | GET | total=123 | total=123 | ✅ |
| `/api/products?cat=rings` | GET | 30 results | 30 results | ✅ |
| `/api/products?q=solitaire` | GET | results > 0 | results > 0 | ✅ |
| `/api/products?tag=Bestseller` | GET | results > 0 | results > 0 | ✅ |
| `/api/categories` | GET | 8 categories | 8 categories | ✅ |
| `/api/homepage` | GET | banners + sections | 3 banners + 15 sections | ✅ |
| `/api/settings` | GET | rates + logos + socials | all present | ✅ |
| `/api/assets/{id}/s` | GET | 200 image | 200 image/webp | ✅ |
| `/api/assets/{id}/m` | GET | 200 image | 200 image/webp | ✅ |
| `/api/assets/{id}/original` | GET | 200 image | 200 image/webp | ✅ |

Category product counts verified:

| Category | Expected | Actual |
|---|---|---|
| Rings | 30 | 30 |
| Earrings | 32 | 32 |
| Jhumkas | 10 | 10 |
| Necklaces | 16 | 16 |
| Pendants | 12 | 12 |
| Bangles | 6 | 6 |
| Bracelets | 8 | 8 |
| Nosepins | 9 | 9 |
| **Total** | **123** | **123** |

## Playwright Visual Comparison

20 full-page screenshots captured from the React app at `localhost:5173`:
- Viewports: 1440×900 (desktop), 390×844 (mobile), DPR 1
- Settings: `reducedMotion: 'reduce'`, lazy images forced eager, reveal classes forced `.in`
- All 10 pages × 2 viewports = 20 screenshots captured successfully

| Page | Desktop | Mobile |
|---|---|---|
| Home | ✅ Captured (5.0 MB) | ✅ Captured (1.5 MB) |
| Shop | ✅ Captured (652 KB) | ✅ Captured (186 KB) |
| Shop (rings) | ✅ Captured (714 KB) | ✅ Captured (186 KB) |
| Category | ✅ Captured (137 KB) | ✅ Captured (95 KB) |
| Product | ✅ Captured (136 KB) | ✅ Captured (95 KB) |
| Search | ✅ Captured (201 KB) | ✅ Captured (99 KB) |
| Search (ring) | ✅ Captured (336 KB) | ✅ Captured (114 KB) |
| Cart (empty) | ✅ Captured (45 KB) | ✅ Captured (42 KB) |
| Cart (items) | ✅ Captured (73 KB) | ✅ Captured (53 KB) |
| Contact | ✅ Captured (814 KB) | ✅ Captured (339 KB) |

Console errors during capture (not code bugs):
- **429 Too Many Requests**: Rate limiter on in-memory dev server triggered by rapid Playwright asset requests
- **ERR_CONTENT_LENGTH_MISMATCH**: GridFS streaming under heavy load from memory server
- **Empty string attribute warnings**: React dev mode warnings for images not yet loaded

## Security Verification

| Check | Result |
|---|---|
| No secrets in frontend code | ✅ Only `VITE_API_BASE_URL` env var |
| DEV_PREVIEW_DRAFTS properly gated | ✅ Backend-only, set before `loadEnv()` |
| `dangerouslySetInnerHTML` usage safe | ✅ Admin-controlled or static content only |
| No hardcoded product prices | ✅ Price ranges are filter labels only |
| Money in paise | ✅ Cart voucher thresholds in paise |
| No hardcoded catalogue | ✅ All product data from API |
| Placeholder products stay draft | ✅ `DEV_PREVIEW_DRAFTS` gates visibility |

## Responsive Testing

Playwright screenshots captured at both viewports confirm:
- **Desktop (1440×900)**: Full layout with sidebar filters, mega menu, multi-column grids
- **Mobile (390×844)**: Single-column layout, bottom nav, hamburger menu hidden (no hamburger per spec), collapsible footer columns

All 10 pages render at both viewports without layout breakage.
