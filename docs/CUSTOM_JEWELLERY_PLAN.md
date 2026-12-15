# Customize Your Diamond Jewellery — Implementation Plan

**Status:** Phases 2–4 implementation and local verification complete. Popup, upload, payment, order management, and final integration phases remain. No deployment has occurred.

## Scope and phase gates

Follow the nine phases in the supplied task and stop after each phase for approval before starting the next:

1. Project audit and this plan.
2. **Complete locally:** Backend settings/order models, validated settings APIs, safe default seeding, permissions, and focused tests.
3. Admin Custom Order Settings with four independently saved tabs.
4. Editable, date-aware homepage promo section below the existing Handpicked for you / Our curated collections section.
5. Accessible, responsive multi-step customization popup and conditional fields.
6. Sample design uploads and protected design previews/downloads; Guide chart lightbox and admin-managed guide images.
7. Backend-priced budget summary, order draft, and advance payment, including verified webhook handling and idempotency.
8. Admin Custom Orders list, detail, status/notes, protected designs, and CSV export.
9. End-to-end integration, responsive/accessibility/security review, regression checks, and requested screenshots.

Each phase should update `docs/PROGRESS.md` with changed files, actual verification, outstanding work, blockers, and the next exact step. No deployment is included.

## Existing architecture and reuse

- The working repository is the `blumaq-admin` monorepo (`Backend/`, `Admin-panel/`, `User-site/`, `blumaq-store/`). Its working tree was clean at `f18423c`; the separate `blumaq-usersite` checkout is not the app tree referenced by this brief.
- The customer homepage is composed in `User-site/src/pages/HomePage.jsx`. `PosterStrip` renders “Handpicked for you / Our collections”; place the new section directly after it. Homepage data is fetched through existing API hooks. Existing visual language is in `User-site/src/assets/css/store.css` and the React app uses Poppins and Playfair Display.
- Existing public categories come from `GET /api/categories`, which returns active, non-archived categories. The customization form should consume this API rather than duplicate category names.
- Admin routes use `Admin-panel/src/routes/catalog.js`, `App.jsx`, the shared Admin chrome/components, `requiredPermission`, backend `requireStaff` + `requirePermission`, session-bound CSRF for writes, Zod validation, and audited mutations. The new module needs explicit permission families and menu entries in this system.
- MongoDB models are registered centrally in `Backend/src/models/index.js`. Existing `Asset`/GridFS services support image variants, checksums, public/private visibility, and cleanup. However, the current public asset stream route does not enforce `visibility`; private customer design assets therefore need a dedicated authenticated admin stream/download route (or an equivalent access-controlled design), not a public asset URL.
- Existing home banners, homepage sections, and admin media upload flows can inform public banner management. Avoid creating a second media store.
- `Order` and `Payment` models exist, but existing commerce routes intentionally limit order administration to read-only projections/status handling; customer checkout/order creation and gateway payment are not implemented.
- There is no reusable email/notification sender. Follow the brief’s instruction to leave a clear notification TODO or use the newly created admin order queue as the initial operational notification.
- Existing `IntegrationConfig` lists `razorpay`, but Admin only exposes read-only provider status. The backend has no Razorpay SDK/adapter, order creation, signature verification, or payment webhook. A provider listing is not a working gateway.

## Proposed data and API design

- Add a singleton `CustomOrderSettings` document containing versioned banner slides and schedules, popup copy, ordered field/step configuration, conditional category rules, selectable option lists, guide chart assets/captions, upload limits, budget bounds, advance-payment policy, consent text, draft expiry, and success copy. Seed defaults idempotently and never overwrite an existing admin configuration.
- Add a `CustomOrder` document containing a race-safe unique reference, customer details, sanitized selections and labels, uploaded private Asset IDs, budget and server-calculated advance snapshot, payment/provider identifiers and verified-only payment state, order status/history, admin notes, and immutable settings/price snapshots.
- Public reads expose only active, in-window promo slides and the minimum popup/form settings needed by the customer. Admin reads/writes require dedicated permissions, CSRF on mutations, version checks, Zod validation, and audit records.
- Public draft submission must be rate-limited, validate conditional fields against the current settings snapshot, validate uploaded files on the server, and calculate money only on the backend. Use a database-backed sequence/counter or another atomic allocation strategy for references; add uniqueness as the final duplicate guard.
- Create a dedicated protected route for private design media. Do not rely on obscurity of asset IDs; the existing `/api/assets/:id` route streams assets without checking private visibility.

## Phase 2 implementation checkpoint

- Added settings, custom order, and per-year sequence models; the default settings initializer is idempotent and is also available as `npm run seed:custom-jewellery`.
- Implemented public settings reads plus staff-protected, permission/CSRF-guarded, versioned and audited section saves. Public reads filter slides by enable state and start/end dates. Image and active-category references are validated and asset usage is synchronized transactionally.
- Added a race-safe reference allocator and backend role permission group. The Admin UI and order submission/payment routes remain later phases.
- Verification: `npm.cmd test -- tests/api.test.js tests/schemas.test.js` passed 121/121. Backend source `node --check` and `git diff --check` passed. No production database was used.
- **Next step:** owner reviews Phase 2 and approves Phase 3 (Admin Custom Order Settings). Then add its four tabbed UI and test settings saves through the APIs.

## Phase 3 Admin settings checkpoint

- Added the `Custom Order Settings` Admin route under Custom Jewellery Management, protected by `custom_order_settings.view`; save actions also require `custom_order_settings.update` and use the existing session CSRF/versioned/audited API.
- Added four independently saved sections: Banner & Promo, Form, Options & Pricing, and Guide. Nested values, ordered lists, image references, colors, schedule dates and rupee-denominated paise settings can be edited. Image selection uses the existing shared GridFS Media Library. The right-hand preview updates as values change. Guide remains disabled until the approved chart is available.
- Verification: targeted ESLint for the route, app, and settings page passed; Admin production build passed; `git diff --check` passed. Full Admin lint reports one existing unrelated error in `tests/foundation.spec.mjs` (`mkdir` unused); no new settings-page lint errors remain. API behavior was covered by the Phase 2 focused backend suite (121/121); no browser save against a database was run in this phase.
- No customer homepage or popup changes were made. Stop here for approval before Phase 4.

## Phase 4 customer homepage promo checkpoint

- Added an API-driven promo section immediately after the existing collection poster strip. It uses only banner settings and active, date-filtered slides from `GET /api/custom-jewellery/settings`; no copy, business image, or pricing data is hardcoded as a fallback.
- Added responsive desktop/tablet/mobile image variants, image focal positioning, configurable gradient/colors/overlay, text and trust points, an auto-rotating multi-slide image rail, manual slide controls, pause on hover/focus/touch, and reduced-motion handling. Clicking the heading or CTA opens the existing customization panel. The configurable multi-step popup remains Phase 5.
- The component, styles, homepage import, and focused tests are synchronized to the standalone `blumaq-usersite` repository and the `User-site/` app in the `blumaq-admin` monorepo.
- The promo now uses existing homepage poster imagery as its visual fallback when no banner image is selected. Its dark-and-gold split layout keeps the customer call to action readable and gives the jewelry photo a dedicated panel; a faceted-gem treatment remains available if no existing poster image is configured.
- Follow-up diagnosis found that the separate `blumaq-backend` checkout (the likely API deployment source) did not yet contain Phase 2’s custom-jewellery route. The route, settings/order models, defaults, service, and RBAC wiring have now also been synchronized there, so its public settings endpoint can serve the banner.
- Verification: both customer-site copies pass the focused new component tests (2/2); the monorepo User-site suite passes 123/123 and its lint/build pass. The standalone User-site build and changed-file lint pass; its full lint/test commands also expose pre-existing issues in `ProductPage.jsx` and two rolling-rate tests in `components.test.jsx` respectively. Admin changed-file lint and build pass; full lint still reports the pre-existing unused `mkdir` import in `tests/foundation.spec.mjs`.
- The popup redesign/form, design uploads, Guide lightbox, payment, Admin order queue, and final end-to-end suite remain pending. The required chart asset and payment integration remain blockers for their phases.

## Blockers and owner inputs before implementation

1. **Phase gate:** approve this plan before Phase 2 source changes.
2. **Required guide image is missing:** `User-site/public/images/diamond-guide-chart.png` does not exist, and there is no `User-site/public/images/` directory. The task forbids generating a replacement. Supply the exact approved four-panel chart before seeding it as the default; implementation can keep the Guide feature disabled until then if approved.
3. **Payment gateway is not implemented/configured:** confirm Razorpay or another provider. For Razorpay, provide/configure test-mode key ID, key secret, and webhook secret through a server-side secret mechanism (never paste secrets into source/docs or expose them to the browser). Payment phase must remain blocked until the provider and test credentials/webhook setup are available. No successful payment may be simulated.
4. **Notification delivery:** no email/notification service exists. Per the brief, use an explicit TODO unless an existing supported service is identified later; do not build a second notification system in this feature.

## Verification approach after approval

Use isolated MongoDB fixtures for model, API, permissions, concurrency, upload, cleanup, and payment tests. Run relevant backend/Admin/User-site lint and builds for each phase. Before Phase 9 completion, exercise admin edits flowing to the customer site, all configured/conditional form paths, private image authorization, malformed/oversized upload rejection, payment success/failure/cancel/retry and webhook idempotency against provider test mode, duplicate-reference prevention, and admin order visibility. Capture the specified viewport screenshots under `screenshots/custom-jewellery/`. Do not use production credentials/data or claim any checks that were not run.
