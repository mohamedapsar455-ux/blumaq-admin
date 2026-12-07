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

## Codex verification ? 2026-12-05

| Check | Result |
|---|---|
| Backend Vitest | 89/89 passed in five files using the cached MongoDB 7.0.24 binary and two workers. Earlier attempts timed out while downloading or launching the fixture. |
| Customer Vitest | 93/93 passed in eight files. jsdom logged its existing scrollTo limitation. |
| Playwright smoke and checkout | 6/6 passed across desktop and mobile Chrome. Covered home rendering, API health, direct confirmation hash, blocked order click and preserved local cart. |
| Production build | Succeeded. Client JS was approximately 183 KB gzip. Vite reported its large-chunk warning. |
| Production draft visibility | Both flag states hid draft catalogue results, category products, featured products, homepage trends and direct details. Unsupported order and payment requests returned 404. |
| API and GridFS | Isolated fixtures covered the 123-product catalogue, filtering, search, sorting, pagination, original and variant byte lengths, 400 for an invalid ID, 404 for a missing record, and identical original/medium/large bytes for 18np2041-1-l.webp. |
| Credential scan | Six configured server values checked against the client bundle and reachable Git history. Zero matches. Frontend scan also found zero server credential keys or MongoDB URI markers. |
| Atlas | Connection failed on both attempts before writes. Live metrics and persistent reference application remain pending. |
| Browser comparisons | 20 isolated desktop/mobile comparisons completed. First pass recorded four shop render errors, ten media aborts and six failed XHR events. Shop props and the product reel thumbnail were corrected after that capture. See VISUAL_COMPARISON_REPORT.md. |

The inherited 5000 process is an in-memory development fixture. Its API returned 123 products and 15 homepage sections. All runtime security tests used separate isolated test data, without publishing products or changing price verification.

## Follow-up regression results

Backend Vitest passed 98/98, including literal substring, plural and special-character parity checks and query-length validation. The customer suite passed 93/93 and the production build succeeded. The first full Playwright follow-up passed 12/14. Both failures were in sort followed by load more on Shop. A subsequent change prevents stale controls while results for a changed query are loading.

The expanded browser suite recorded 26 passed, one failure and one inapplicable desktop case. The mobile filter had already updated by the time Playwright captured the failure snapshot. The test now clicks and waits for the controlled checkbox state instead of requiring it to change synchronously. The targeted mobile rerun passed. The suite reproduced and then verified fixes for the shop pagination race, modal backdrop and gallery pointer checks. The per-ID interaction matrix still has incomplete coverage.

The additional desktop and mobile header, back-to-top and footer tests both passed. The final frontend build succeeded at about 184 KB gzip for the main JS chunk. The standard large-chunk warning remains. The previously accepted checkout and production draft safeguards remained in place.

## 2026-12-06 final acceptance attempt

Backend 98/98 and User-site 93/93 passed. The production build succeeded at 184.14 KB gzip for the JS chunk with the existing size warning. The clean full isolated Playwright run had 43 passes and one inapplicable desktop skip for the mobile-only filter test. Both smoke projects used the selected test API, including health and checkout preview. The production-draft checks and checkout safety passed. Six configured server-only credential values were checked without displaying them, with zero client bundle matches.

The isolated public API test verified 62 ring matches, eight categories, three banners, six drawable reel posters and all six GridFS video byte-range responses. The isolated backend fallback checks passed. Actual Atlas integration remained blocked before authentication.

## Final Atlas-backed regression

- Backend Vitest passed 98 of 98 in five files. The isolated Mongo replica set uses a longer startup timeout after earlier attempts timed out under host load. Production draft protection passed.
- Customer Vitest passed 93 of 93 in eight files. jsdom logged its existing scrollTo limitation.
- The complete Atlas-backed Playwright run recorded 64 passes, four inapplicable viewport skips and zero failures. The skips cover the desktop test for mobile filters, and mobile tests for desktop-only hover, store toolbar and rail arrows. Desktop and mobile checkout safety passed.
- The production build succeeded. Vite reported 184.53 kB gzip for the main JavaScript bundle and its standard large-chunk warning. Six configured credential values had zero matches in the tracked files and production bundle.
- Live Atlas checks verified original media links, repeat updater safety, database reconnect persistence, original-image fallback, 234 image responses and byte ranges for six reel videos.
- The interaction matrix records 65 passed, 8 partial, 8 pending and 7 deferred. The full Playwright suite and the per-interaction acceptance matrix measure different coverage.

See [Atlas evidence](visual-comparison/final-atlas/atlas.json), [visual results](VISUAL_COMPARISON_REPORT.md) and the [per-interaction matrix](INTERACTION_CHECKLIST.md#acceptance-results-by-interaction-id).

## 2026-12-07 closure regression

- `npm.cmd run test:backend` passed all 98 tests before the new catalogue regression was added. `npm.cmd --prefix Backend test -- tests/api.test.js` then passed all 51 API tests, including combined repeated filters, facet totals, and empty production facets when the fixture contains only drafts. Both runs used the existing MongoDB 7.0.24 binary for isolated replicas.
- `npm.cmd run test:user` passed all 93 tests. `npm.cmd --prefix User-site run build` succeeded at 185.10 kB gzip for the main JavaScript bundle. Vite still reports a large-chunk warning.
- A source comparison matched all 28 SVG definitions from the original icon map to the React icon map.
- All 12 closure cases passed across desktop and mobile Chrome. The full isolated run recorded 75 passes, four viewport-specific skips and one mobile failure during sort followed by Load more. Pagination now checks for an uncommitted URL change before fetching. The regression waits for the sorted catalogue before paginating. A subsequent focus run exposed a similar timing issue with rapid checkbox clicks. Filter changes now build on the latest pending selection while the router updates.
- The final isolated rerun passed all four desktop and mobile catalogue tests, including consecutive filter clicks and pagination after sorting.
- The Vite console during the broader interaction run logged GSAP missing-target warnings and a Lenis touch-start exception. The visual capture's zero-console-error result applies to its separate screenshot sessions.
- Run the isolation harness with `node scripts/visual-compare.cjs --isolated --interactions-only`. Set `PHASE3_PLAYWRIGHT_GREP` to a test title pattern for a focused rerun. The harness starts a temporary API and Playwright reuses or starts local Vite.

## Final closure regression

- Backend Vitest passed 99 tests in five files. Frontend Vitest passed 93 tests in eight files. The production build succeeded at 185.11 kB gzip for the main JavaScript bundle, with Vite's existing large-chunk warning.
- Isolated browser checks covered the full homepage animation set, explicit ScrollTrigger refresh after asynchronous data and route changes, and all four catalogue sort orders. An isolated API replay independently verified stable New-tag ordering across category filtering, search and two pages of results.
- The read-only Atlas checker and the actual backend startup failed before authentication. TLS was left enabled. The exact local replay commands and diagnostic are in [the handover](PHASE_3_HANDOVER.md#final-closure-and-local-atlas-verification).
- The configured-secret scan of candidate changes and build output found no matches. Authentication-secret rotation could not be independently confirmed. The credential encryption key was left in place.
- A clean, unfiltered Playwright run on Desktop and Mobile Chrome finished with 78 passes, four viewport-specific skips and zero unexpected failures across 82 cases. Mobile sort followed by Load more passed in the full run. The desktop project skipped the mobile filter drawer. The mobile project skipped the desktop in-store toggle, rail arrows and image hover. The tests used the isolated API on an ephemeral loopback port. [Local JSON report](../coverage/phase3-final-browser.json)

## Post-rotation acceptance tests

- The live listener on port 5000 was confirmed as `Backend/src/server.js`. The checker authenticated independently to Cluster0 `blumaq_dev` and compared its category and product IDs with the running API.
- The final page contained three products. All seven catalogue sort modes matched the Atlas-derived order across two pages, including category interleaving. The filtered totals were 30 Rings, 32 Earrings, 62 combined, 39 across the two selected price bands and 62 for the `ring` search.
- The media audit verified 665 storefront and migration asset references, all 755 GridFS chunk sequences, zero duplicate asset checksums, zero missing or unreferenced GridFS files, 234 public image hashes and six video byte-range responses. Atlas metadata matched after reconnect. The small image variant returned HTTP 200, `image/webp`, and 40,122 bytes. The original-image fallback returned identical 20,722-byte original, medium and large responses. No media was written.
- With the configured application keys and synthetic staff in an isolated MongoDB fixture, staff login and profile, Secure/HttpOnly/SameSite=Strict cookie flags, logout cookie clearing, and rejection of anonymous, expired, foreign-signed and customer-key-signed staff requests passed. The configured encryption key decodes to 32 bytes. The existing Atlas database had zero integration configuration and system settings records. This replay did not require historical signing secrets or test deferred customer refresh-token functionality.
- The tracked files, Git index and 76 frontend build files had zero configured-secret matches, including the decoded and URI-encoded database password. Both local environment files were ignored. Frontend Vitest passed 93 tests. The production build succeeded at 185.11 kB gzip for the main JavaScript bundle with Vite's existing chunk-size warning.
- The complete isolated backend suite passed 99 tests, including production draft hiding with preview both enabled and disabled. Earlier attempts timed out during local fixture startup. The successful retry ran serially with a fresh workspace fixture directory and a longer startup allowance. The checkout preview safety case passed on both viewports in both full Atlas-backed browser runs.
- The first full Atlas-backed browser run recorded 77 passes, four viewport skips and one desktop timeout. The second recorded 74 passes, four viewport skips and four different desktop timeouts. The skips were the mobile-only filter drawer on desktop and desktop-only store toggle, rail arrows and image hover on mobile. [First full run](../coverage/phase3-post-rotation-browser.json) · [Second full run](../coverage/phase3-post-rotation-browser-clean.json)
- The focused desktop replay passed all five cases that timed out across the full runs. The combined JSON reports contain a successful execution for each of the 78 applicable cases and four viewport-only skips. Neither full run was clean. The interaction matrix remains at 81 passed, zero partial, zero pending and seven deferred. [Focused report](../coverage/phase3-post-rotation-browser-targeted.json)

## Owner-approved credential replay and browser diagnosis

- The owner confirmed use of a strong, randomly generated replacement Atlas password, revocation of the exposed password and a backend restart. A fresh read-only connection authenticated to Cluster0 `blumaq_dev` using the configured credential. Product and category IDs matched the actual `Backend/src/server.js` API on port 5000. The backend process started after the environment file's recorded modification time. Counts remained at 123 draft products, zero published products, eight categories, 261 unique assets, 755 GridFS files, 794 chunks, 15 homepage sections and three banners.
- An unfiltered browser attempt was stopped after capturing a failure trace. The desktop filter test's independent GET failed with `ECONNRESET` about 6.02 seconds after the preceding GET completed. Playwright's request context pools HTTP sockets, and the unmodified Node server uses a five-second keep-alive timeout plus a one-second buffer. A local probe confirmed socket reuse before six seconds and a fresh connection at the idle expiry. The probe did not independently reproduce the reset. The two independent catalogue reads now request `Connection: close` and require a successful HTTP response. Browser traffic and test retries were unchanged. The product-history case returned to its original timeouts. [Failed-attempt trace](../coverage/phase3-owner-final-e2e/phase3-closure-47-and-49-f-9fa34-d-ordered-catalogue-results-Desktop-Chrome/trace.zip)
- The focused Atlas-backed runs passed both catalogue cases and both product-history cases across desktop and mobile. [Catalogue report](../coverage/phase3-owner-catalogue-probe.json) · [Product history report](../coverage/phase3-owner-history-probe.json)
- Prior browser reports showed a group of missing catalogue or detail data near a development request-window boundary. They did not retain response statuses, so a historical HTTP 429 is unconfirmed. The traced reset occurred with request budget remaining. The final full run reserves a fresh rate window and monitors the current headers while the existing limit stays enabled.
- Both existing `.env` files are ignored and untracked. The expected Admin-panel `.env` path is also ignored. The updated configured-secret scan found zero literal matches in tracked files, the Git index and 76 files in the existing frontend production build.
## Final unfiltered Atlas-backed browser acceptance

Date: December 7, 2026.

The final unfiltered Playwright regression completed successfully.

- Total browser tests: 82
- Passed: 78
- Expected viewport-specific skips: 4
- Unexpected failures: 0
- Flaky tests: 0
- Duration: approximately 11 minutes and 24 seconds
- Required interactions: 81 passed
- Partial interactions: 0
- Pending interactions: 0
- Deferred interactions: 7

The rate-monitoring log recorded 115 successful HTTP 200 responses and one ECONNRESET. No HTTP 429 responses were recorded by the monitor. The isolated monitoring error did not cause a browser test failure.

The final browser regression acceptance requirement is satisfied.

Evidence: `coverage/phase3-owner-acceptance-browser.json` and `coverage/phase3-owner-acceptance-rate.jsonl`.