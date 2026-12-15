# Admin Replica and Storefront Sync Report

## Reference inventory

The path requested in the brief (`Reference/Admin-Screenshots/`) is not present in this workspace. The available visual inventory is `screenshots/requested-qa/admin/`: 141 PNGs covering 47 named route states at 1440, 768, and 375 px. The prior screenshot map documents the source reference as 53 pages across 26 distinct routes, including list, form, detail, and scroll states. Screenshots supplied in chat add the Dashboard, wishlist, coupon, enquiry, banner, deal, announcement, customer, role, employee, business settings, integrations, policy, and currency/language states.

The screenshot map covers these page families:

| Page family | Captured states/components |
|---|---|
| Dashboard | Header/sidebar/footer, welcome line, analytics card, three metrics, four order status tiles |
| Orders | Date filters, status totals, search/export, order table, detail/action controls |
| Products | List/search/filter/export, add/edit/detail forms, jewellery and price fields, media, active state, bulk and product enquiries |
| Categories and media | Category form/list, logo preview/upload, home visibility, media library |
| Promotions | Banner list/form/publish, deal of the day, announcement colors and text |
| Editorial | Blog categories/list/form, policy editors and tabs, social links |
| Customers and staff | Customer list, employee list/form, role permissions and role list |
| Other operations | Coupons, wishlist, general enquiries, custom jewellery settings, metal and diamond rates |
| Settings | Business setup/branding, environment diagnostics, SMS and third-party setup tabs, profile, login and password change |

The visible reference theme uses a navy sidebar, bright blue actions, pale gray page background and table headers, white rounded cards, muted row striping, and green active navigation/status indicators. Color sampling from the available 1440 Dashboard PNG measured sidebar `#063A75`, page background `#F9F8FA`, and footer background `#FAF9FB`. Typography appears to use a system sans-serif; the exact source font files are not present in the Admin app.

## File plan

1. `Admin-panel/src/styles/tokens.css` — shared color, type, spacing, shell, radius, and shadow tokens.
2. `Admin-panel/src/styles/index.css` and shared shell/components — match reference spacing and responsive controls without changing route behavior.
3. Existing page modules under `Admin-panel/src/pages/` — audit the visible state and actions against authenticated Backend APIs; preserve validated CRUD and surface unsupported operations as unavailable.
4. `User-site/src/api/`, `src/hooks/`, and content components — ensure published data comes from the shared API, refreshes after mutations, and does not show stale business counts as live values.
5. `screenshots/admin-replica-qa/` — generated desktop/tablet/mobile captures and action evidence.
6. This report — record completed screens, API behavior, QA evidence, and gaps.

## Work completed in this pass

### Dashboard and shared tokens

- Added reusable Admin design tokens and wired the stylesheet into the app entry point.
- Set the sidebar tone from pixel sampling of the supplied QA Dashboard PNG.
- The Dashboard uses `GET /api/admin/dashboard/analytics`; values are not embedded in the frontend. The title/subtitle and analytics panel match the supplied Dashboard structure, with three summary cards and four order status tiles. Paid INR order totals are formatted from integer paise.
- Existing dashboard loading, retry, forbidden, and API error states remain in place.

**Files touched:** `Admin-panel/src/main.jsx`, `Admin-panel/src/styles/tokens.css`, `Admin-panel/src/styles/index.css`. Dashboard data/UI implementation is in `Admin-panel/src/pages/FoundationPages.jsx`; its paid-sales API is in `Backend/src/routes/dashboard.js`.

**Verification:** Admin production build and ESLint passed after token integration. Dashboard behavior tests are present in `Admin-panel/tests/foundation.spec.mjs`; no test suite was run in this pass. No live API or production database was accessed.

**Remaining Dashboard differences:** the original reference PDF folder is missing, so pixel comparison against the authoritative source cannot be completed. The chat screenshots are separate browser captures and do not include every hover/focus state. A fresh screenshot using the current build is pending.

## Module audit status

The existing app already has dedicated Admin pages for Products, Categories, Media, Rates, Orders, Customers, Employees/Roles, Banners, Announcement, Deal of the Day, Editorial, Enquiries, Coupons, Wishlist, Custom Jewellery settings, Business Settings, integrations, and system setup. Existing Backend routes cover catalogue CRUD and uploads, order/customer reads and order status updates, content drafts, staff/roles, rates, integration configuration, and custom jewellery settings.

This inventory is not a claim that every visible legacy control is fully implemented. Several routes intentionally show deferred or read-only sections; blog and policy publication, some setup/integration tabs, and legacy environment database fields need separate verification against business/security rules. The legacy MySQL data source is not connected or migrated. All storefront data work must use the existing MongoDB API and must not manufacture values to resemble the old site.

## Storefront data audit

Initial source review found bundled fallback data referenced by storefront components for categories, hero/banner copy, posters, reels, and other media. Some are visual fallbacks on API failure; category fallbacks include fixed product counts. This can present stale counts when the API is unavailable and does not satisfy a strict “all displayed business data is live” requirement. The next sync pass will distinguish decorative asset defaults from business content and remove stale catalogue counts from fallback paths while preserving the original reference images and layout.

## QA and acceptance

## Banner sync and category fallback correction

- The User-site hero renders published homepage banner titles, descriptions, button labels and links, theme, desktop image, and mobile image returned by `GET /api/homepage`. Emphasis is rendered as React text nodes rather than injected HTML.
- The public homepage endpoint populates both desktop and mobile banner assets.
- The category story strip and home collection grid no longer substitute bundled category names or product counts when API data is unavailable. A category fetch failure now yields an empty category list.
- Removed the unused `useSiteData` import from `ProductPage` and kept the quote reset with an explanatory lint suppression.

**Files touched:** `User-site/src/components/home/HeroSlider.jsx`, `User-site/src/components/home/HeroSlider.test.jsx`, `User-site/src/components/home/StoriesStrip.jsx`, `User-site/src/components/home/BentoGrid.jsx`, `User-site/src/hooks/useSiteData.js`, `User-site/src/pages/ProductPage.jsx`, `Backend/src/routes/homepage.js`, `Backend/tests/phase5-content.test.js`.

**Verification:** focused HeroSlider test passed (1 test); Backend Phase 5 content tests passed (10 tests), including responsive hero image population. User-site lint and production build passed; Admin lint/build passed. The User-site build reports a large-chunk advisory. Full browser visual QA and Admin-to-store integration captures have not been produced.

**Remaining sync gaps:** hero copy still has a bundled visual fallback if there are no published banners. Other homepage areas (poster tiles, reels/reviews, and marketing copy) still contain defaults and need an API/configuration audit. BentoGrid can still use bundled decorative images when category assets are missing. These gaps are not covered by the current focused test.

## Custom jewellery settings page

- Added the existing backend-supported Form & Fields and Options & Pricing sections to the editor navigation; these sections were previously hidden from the Admin page.
- Added a live customer preview beside the editor. Banner preview includes the selected desktop image; form fields, options, guide, and offer ticker preview their current unsaved values.
- The layout uses two columns on wide screens and stacks on tablet/mobile widths.

**Verification:** Admin ESLint and production build passed after the page update. The local reference screenshot inventory does not include this route, and no browser capture has been generated. The public Vercel page could not be loaded by the browser inspection tool, so the deployed release could not be compared directly.

## Banner management reference

- Reworked the banner list around the supplied screenshot: Banner Table count, search, Add banner, 4:1 image thumbnails, Published toggles, and edit/delete icon actions.
- Reworked the create/edit form to show a large image preview, image upload, Small Title, Big Title, Button 1 and Button 2 labels/links, Reset, and Update/Save. Description, banner type, order, theme, and optional mobile image remain available under More banner settings or the optional upload.
- Added version-checked publish/unpublish and delete API actions with staff permissions, CSRF enforcement, audit events, and asset usage cleanup. Banner search now matches banner type as well as text.
- Publishing requires an active public banner image. The public homepage API already returns only published banners, so toggle changes flow to the User-site on refresh.

**Verification:** Backend Phase 5 content tests cover publish/unpublish, search, delete, permissions, CSRF, version checks, homepage visibility, and asset reference cleanup. Admin lint/build is run after this change. The supplied screenshots are the visual reference; no automated browser screenshot comparison is available in this workspace.


| Area | Status |
|---|---|
| Reference screenshots enumerated | Done from local inventory and existing screenshot map |
| Shared design tokens | Started; Dashboard/sidebar sample tokens recorded |
| Dashboard API wiring | Existing and retained; paid sale total added earlier |
| Full Admin page-by-page visual QA | In progress |
| CRUD and authorization review | In progress; existing protected APIs retained |
| Admin mutation to storefront refresh proof | Not run in this pass |
| Three-app local integration run | Not run in this pass |
| Desktop/tablet/mobile QA screenshot set | Not generated in this pass |
| Backend focused content tests | Passed, 10 tests |
| Admin lint and production build | Passed |
| User-site focused hero test, lint, and production build | Passed; build reports large-chunk advisory |
| Backend/Admin/User-site complete test suites | Not run |

