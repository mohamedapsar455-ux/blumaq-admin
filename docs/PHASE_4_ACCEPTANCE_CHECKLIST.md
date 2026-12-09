# Phase 4 Acceptance Checklist

Statuses use **passed**, **pending**, **blocked**, **deferred**, and **not applicable**. A passed source audit verifies documentation or repository evidence. Runtime checks require implementation and execution after approval. The existing [Phase 3 evidence](PHASE_3_HANDOVER.md) remains historical.

| ID | Individual criterion | Status | Evidence or blocker |
| --- | --- | --- | --- |
| A01 | Staff login works with secure production cookie, generic failures and throttling | Passed locally | Phase 4.3 tests cover production cookie attributes, generic invalid/unknown failures, throttling and the isolated login UI. Shared rate-limit storage remains a production deployment requirement. |
| A02 | Logout invalidates the session and replays fail | Passed locally | Session revocation, stale access rejection and refresh-token replay are covered by [Phase 4.3 tests](PHASE_4_3_TEST_REPORT.md). |
| A03 | Direct protected URLs and APIs reject anonymous, customer, inactive and revoked sessions | Passed locally | API checks cover anonymous/customer token rejection, staff token-version change, role deactivation/permission change, session revocation and UI direct-route denial. |
| A04 | Sidebar order, search, groups, independent scroll, active state and permission-filtered navigation work | Passed locally | Existing foundation navigation checks plus limited-role filtering/direct-route denial. See [Phase 4.3 tests](PHASE_4_3_TEST_REPORT.md). |
| A05 | Dashboard metrics and status counts come from backend with verified meaning | Accepted locally, 2026-12-09 | Owner approved Phase 4.4 implementation and functional use. Dashboard API/permission checks passed within tested scope; six count metrics, loading/error/retry/zero/unavailable states passed. Backend 123, Admin 19, User-site 93 tests passed (235 total). [Test report](PHASE_4_4_TEST_REPORT.md). Total Sale remains deferred. |
| A06 | Categories list, search, add, edit, home toggle and archive preserve references and public visibility | Accepted locally, 2026-12-09 | Owner accepted Phase 4.5 local implementation and functional behavior. API, Admin, relationship integrity, isolated regression and reference comparison evidence are in the [implementation report](PHASE_4_5_IMPLEMENTATION_REPORT.md) and [test report](PHASE_4_5_TEST_REPORT.md). |
| A07 | Product list searches and paginates real catalogue fields, exports authorized rows and opens valid actions | Pending | Requires projection and workflow changes. Export format and barcode behavior need evidence. |
| A08 | Add/edit forms load real options, validate inputs, preserve section layout, and save draft data correctly | Pending | PDF pp. 7–12 and 14, edit appearance uncaptured. |
| A09 | Media upload enforces content, size and slot/ratio rules, handles errors and retries safely | Pending | Upload service exists. Admin HTTP upload absent. |
| A10 | GridFS reads variants and originals, falls back correctly, maintains references on edit and protects private media | Pending | Existing read path. Phase 4 runtime and new writes unverified. |
| A11 | Metal rates are validated and selected by approved karat and effective time | Blocked | Owner rules and mounted rate API outstanding. |
| A12 | Diamond rates are validated and selected by approved grade and effective time | Blocked | Owner grade/unit rules and mounted rate API outstanding. |
| A13 | Jewellery price breakdown matches approved examples for discounts, tax, shipping and rounding | Blocked | [Pricing requirements](PHASE_4_PRICING_REQUIREMENTS.md) |
| A14 | Activity changes cannot accidentally publish and explicit publication requires separate authorization and verification | Blocked | Publication rules and implementation outstanding. |
| A15 | Development Atlas draft count stays protected through admin lifecycle changes | Pending | No Phase 4 connection or mutation. Historical count is 123 drafts and zero published. |
| A16 | Authorized admin changes refetch correctly through existing public contracts | Pending | Verify Atlas persistence and storefront lists/details/home behavior with approved isolated fixtures first. |
| A17 | Reference inventory covers every physical page and identifies what each capture proves | Passed | [Screenshot map](ADMIN_SCREENSHOT_MAP.md) |
| A18 | Rendered desktop UI matches the app viewport, typography, colors, icons, spacing and component arrangement | Passed with limitations | Dashboard/footer geometry accepted. Minor font/icon differences are accepted because source assets are unavailable; exact pixel parity is not claimed. Module bodies remain placeholders. [Visual comparison](PHASE_4_2_TEST_REPORT.md#visual-comparison) |
| A19 | Tablet/mobile and constrained desktop preserve hierarchy, form readability and table/navigation usability | Pending | Shell passed mobile and tablet checks. Module forms/tables await implementation. PDF supplies desktop captures only. |
| A20 | Loading states avoid misleading values and permit recovery from slow requests | Pending | Shared loading and retry fixtures passed. Module request lifecycles await integration. |
| A21 | Empty lists match reference treatments and reflect backend emptiness | Pending | Shared empty table fixture passed. Backend-driven screens await integration. |
| A22 | Validation/server errors show useful redacted feedback and preserve the last saved state | Pending | Axios and shared error fixtures passed. Write workflows remain disabled. |
| A23 | Deny-by-default per-action backend authorization is enforced including old catalogue routes | Passed locally | All currently mounted category/product admin list/create/update/archive operations enforce current staff, session, role and action permission. Tests cover all eight operations, unknown permissions, SuperAdmin bypass and unchanged records after denied writes. Later module APIs remain out of scope. |
| A24 | CSRF, validation of bodies/params/queries, and rate limiting are exercised at normal entry points | Passed locally | Auth schema validation, session-bound CSRF, origin allowlist, per-IP limits and normalized account-based failure throttling are covered by isolated tests. Multi-instance deployments still require shared limiter storage and trusted proxy configuration. |
| A25 | Explicit nested allow-lists reject unsupported fields and prevent mass assignment | Pending | Existing product/category PUT body pass-through must be replaced. |
| A26 | Protected pricing and publication fields are restricted to authorized server commands | Pending | Requires lifecycle and pricing contracts. |
| A27 | Sensitive changes produce audit events without secrets or PII in logs | Passed locally | Auth outcomes, denials and category/product mutations are audited with allow-listed fields. Failure tests confirm login/session or catalogue write does not proceed silently; mutations roll back with audit failure. |
| A28 | Phase 3 checkpoint and source trees are preserved in the documentation-only closure | Passed | `356f998` ancestor and source diff checks. |
| A29 | Existing backend, customer build and storefront browser regressions pass after implementation | Passed locally | Backend 120/120, User-site tests 93/93 and User-site production build passed. Admin 15/15 Playwright, lint and production build also passed. Backend used only the local memory replica set; no Atlas or GridFS operation. See [Phase 4.3 test report](PHASE_4_3_TEST_REPORT.md). |
| A30 | Latest credential rotation after screenshot exposure is owner-confirmed | Blocked | Earlier rotations reported historically. Latest secure Atlas re-rotation remains unconfirmed. |
| A31 | Later modules and uncaptured views receive separate implementation acceptance | Deferred | [Development plan](DEVELOPMENT_PLAN.md) and [visual coverage](ADMIN_SCREENSHOT_MAP.md). |
| A32 | Pixel matching for browser chrome and the operating-system taskbar | Not applicable | Comparison covers the admin app viewport. |

## Phase 4.1 final acceptance

| Requirement | Status | Evidence file | Remaining blocker |
| --- | --- | --- | --- |
| Preserve existing audit, map and implementation plan | Passed | [Audit](PHASE_4_1_AUDIT.md) · [Map](ADMIN_SCREENSHOT_MAP.md) · [Plan](PHASE_4_1_IMPLEMENTATION_PLAN.md) | None |
| Complete source-verified API matrix | Passed | [API matrix](PHASE_4_API_MATRIX.md) | Missing API contracts are tracked for implementation. |
| Record acceptance criteria with evidence-based statuses | Passed | [Feature checklist](#phase-4-acceptance-checklist) | Feature tests await implementation. |
| Document pricing and owner decisions without inventing rates or a formula | Passed | [Pricing requirements](PHASE_4_PRICING_REQUIREMENTS.md) | Owner confirmations block pricing implementation and publication. |
| Account for all 53 PDF pages, 26 routes, duplicates, scroll/tab states, p. 14 and missing views | Passed | [Screenshot map](ADMIN_SCREENSHOT_MAP.md) | Missing visual states are listed there. |
| Reconcile legacy 36 numbered entries and subentries | Passed | [Legacy reconciliation](ADMIN_SCREENSHOT_MAP.md#reconciliation-with-the-earlier-spec-matrix) | Uncaptured layouts remain unverified. |
| Document mandatory write security and credential status | Passed | [API matrix](PHASE_4_API_MATRIX.md) · A23–A27, A30 | Security implementation pending. Latest credential rotation unconfirmed. |
| Preserve checkpoint, source and data during documentation | Passed | [Progress](PROGRESS.md) · [Phase 3 history](PHASE_3_HANDOVER.md) | No Atlas/GridFS access in closure and no fresh database count claimed. |
| Verify environment tracking, link changes and Git diff | Passed | [Progress](PROGRESS.md) | None |
| Finish Phase 4.1 documentation before starting Phase 4.2 | Passed | [Progress](PROGRESS.md) | Phase 4.2 was started under the later explicit handover request. |

## Phase 4.2 final acceptance — 2026-12-08

| Requirement | Status | Evidence | Remaining blocker |
| --- | --- | --- | --- |
| 40 unique routes, invalid-route fallback, navigation/tab regression | Passed | [11-test Playwright run](PHASE_4_2_TEST_REPORT.md) | None for the foundation preview. |
| Third Party and System Setup tab coverage | Passed | [7/7 and 6/6 regression](PHASE_4_2_TEST_REPORT.md) | Screens remain placeholders by scope. |
| Admin-only lint/build/browser regression | Passed | [Final verification](PHASE_4_2_TEST_REPORT.md) | None. |
| Responsive shell at desktop, tablet, and mobile viewports | Passed | [Captures and measurements](PHASE_4_2_TEST_REPORT.md#visual-comparison) | Tablet/mobile reference captures do not exist. |
| Visual acceptance | Accepted with documented limitations | [Final measured comparison](PHASE_4_2_TEST_REPORT.md#visual-comparison) | Minor font and icon differences accepted because source assets are unavailable; no pixel-perfect claim. Module views and dashboard values are outside this foundation milestone. |
| Environment-file isolation without Vite deprecation warning | Passed | `Admin-panel/tests/server.mjs`, [test report](PHASE_4_2_TEST_REPORT.md) | None. |
| Latest credential rotation confirmed | Blocked | [Implementation report](PHASE_4_2_IMPLEMENTATION_REPORT.md) | Owner confirmation is absent. |
| Phase 4.2 foundation implementation | Accepted | User approval, 2026-12-08 | None for this milestone. |
| Phase 4.2 functional acceptance | Passed | [11-test regression](PHASE_4_2_TEST_REPORT.md) | None for the local foundation preview. |
| Measurable layout corrections | Passed | [Geometry comparison](PHASE_4_2_TEST_REPORT.md#visual-comparison) | None; sidebar/topbar dimensions preserved. |
| Phase 4.2 overall acceptance | Accepted | User approval, 2026-12-08 | Credential rotation remains an outstanding production issue; Phase 4.3 was subsequently authorized under the separate approved scope below. |

## Phase 4.3 final acceptance review — 2026-12-09

| Requirement | Status | Evidence | Remaining limitation |
| --- | --- | --- | --- |
| Staff login, logout, refresh and `/me` session lifecycle | Passed locally | [Implementation report](PHASE_4_3_IMPLEMENTATION_REPORT.md) and [test report](PHASE_4_3_TEST_REPORT.md) | Requires production deployment and operational review before real accounts are used. |
| CSRF, origin validation, cookies and auth throttling | Passed locally | Backend synthetic integration tests | Multi-instance production must configure a shared rate-limit store; Admin/API deployment must be same-site for `SameSite=Strict` cookies. |
| Action-level RBAC for existing category/product admin APIs | Passed locally | [Permission matrix](PERMISSION_MATRIX.md); allow/deny and no-write tests | Only currently mounted category/product admin operations are enforced in this phase. |
| Admin login, session restore, guards, logout and permission navigation | Passed locally | [Login screenshots and Playwright results](PHASE_4_3_TEST_REPORT.md) | Login view is an evidence-based design assumption because the PDF has no Login/Forgot/Reset capture. |
| Isolated backend and frontend regressions | Passed locally | [Test report](PHASE_4_3_TEST_REPORT.md) | No Atlas or live business data was accessed. |
| Existing Phase 4.2 route inventory and Admin layout | Passed locally | 40 unique routes; regression report | Later module pages remain placeholders. |
| Production credential rotation | Outstanding security blocker | Existing Atlas password and `MONGODB_URI` were preserved as instructed | Rotate Atlas/application credentials under a separate controlled production-readiness task. |
| Phase 4.3 overall acceptance | Accepted locally, 2026-12-09 | Owner approved Phase 4.3 local implementation and functional acceptance; final regression: 120 Backend + 15 Admin Playwright + 93 User-site tests passed | Not production-ready; see the eight production requirements below. Phase 4.4 is not approved or started. No deployment or push is authorized. |

### Final security review — 2026-12-09

The targeted authentication, refresh, RBAC, CSRF/cookie, audit and catalogue regression review is complete. The user accepted Phase 4.3 for local implementation and functional use on 2026-12-09. Local functional acceptance passed; local security verification passed within the tested scope. The isolated backend rerun passed 120/120; Admin Playwright passed 15/15, lint/build passed, and User-site tests/build passed (228 tests total). The first overlapping backend run had one GridFS setup hook timeout; the unchanged serial rerun passed. There were no unauthorized business-data mutations, Atlas operations, or User-site source modifications. The login page is an evidence-based design assumption because the supplied reference has no login screenshot.

This acceptance does not mark the project production-ready. Before production, complete: (1) rotation of previously exposed database credentials; (2) credential-encryption key dependency verification and safe rotation; (3) shared rate-limit storage for multiple backend instances; (4) correct trusted proxy configuration; (5) same-site HTTPS hosting; (6) credentialed CORS configuration; (7) transaction-capable database storage; (8) durable audit persistence and production monitoring; and (9) authentication/session verification in secured staging. No Atlas operation or credential change was performed. Phase 4.4 was accepted for local implementation and functional use on 2026-12-09; see [its acceptance evidence](PHASE_4_4_TEST_REPORT.md). This acceptance does not claim fresh pixel-perfect equivalence because the original dashboard PDF could not be independently rendered during the planning pass.

## Phase 4.5 final acceptance review - 2026-12-09

| Requirement | Status | Evidence | Remaining limitation |
| --- | --- | --- | --- |
| Category API list/detail/create/edit/home visibility/archive contracts | Passed locally | [API matrix](PHASE_4_API_MATRIX.md), [implementation report](PHASE_4_5_IMPLEMENTATION_REPORT.md), Backend 133/133 | Owner acceptance pending. |
| Category names/slugs and concurrent duplicate prevention | Passed locally | Unique case-insensitive name index, unique generated slug index, synthetic parallel create test | Existing migrated slugs are left unchanged. |
| Square Category Logo upload, validation, GridFS variants, checksum reuse, replacement and cleanup | Passed locally | Backend upload, shared-asset, replacement and failed-audit cleanup cases | Existing generic media management remains deferred. |
| Archive dependency and category/product assignment race protection | Passed locally | Draft/inactive dependency count and concurrent create/archive transaction test | One-time static migration utility remains offline and is not an Admin assignment route. |
| Category permissions, CSRF and transactional audit behavior | Passed locally | Direct backend tests, permission matrix and audit-failure rollback tests | Existing production security blockers remain. |
| Admin Category Setup flow, permissions, API retry, session expiry, responsive behavior and all existing route coverage | Passed locally | Admin Playwright 24/24; 40 routes registered and unique | Synthetic intercepted APIs only. |
| User-site public compatibility | Passed locally | User-site 97/97 and build; synthetic coverage for StoriesStrip, BentoGrid, RecommendedFeed chips and shop filters | Homepage-only filtering is local; full category list remains for non-home routes. |
| Visual review at desktop/tablet/mobile and footer | Passed locally with visual differences recorded | [Test report](PHASE_4_5_TEST_REPORT.md); ignored captures under `coverage/admin-phase4-2/` | Preview placeholder glyph, synthetic profile, typography/spacing differ; no pixel-perfect claim. |
| Backend/Admin/User-site regression and builds | Passed locally | 133 + 24 + 97 = 254 tests; Admin lint and both production builds passed | User-site build emits a large-chunk advisory (568.05 kB largest chunk). |
| Phase 4.5 overall local acceptance | Accepted, 2026-12-09 | Owner approved local implementation and functional use; 133 Backend + 24 Admin Playwright + 97 User-site tests passed (254 total) | Visual acceptance includes documented minor differences; project is not production-ready. |

Visual acceptance is approved with the documented preview glyph, synthetic profile, typography and spacing limitations. No pixel-perfect equivalence is claimed. No Atlas or live business-data operation occurred. The Atlas password and `MONGODB_URI` were not read or changed. A local Git checkpoint records this approved work; it is not pushed or merged. The project remains not production-ready; see the prior Phase 4 security limitations.

## Phase 4.6 Product Management planning — 2026-12-09

| Planning item | Status | Evidence / next approval |
|---|---|---|
| Existing Product model, Admin/public APIs, User-site consumers, migration and permissions audited | Reviewed locally; no live data access | [Phase 4.6 plan](PHASE_4_6_IMPLEMENTATION_PLAN.md) and [Product Field Matrix](PHASE_4_6_PRODUCT_FIELD_MATRIX.md). |
| Product reference pages | Visually reviewed | Reference PDF pp. 6–12 and 14; Bulk Product page 13 is a separate empty page, not a proven import workflow. |
| Product list, creation, editing, lifecycle, media and API contracts | Implemented; verification in progress | Targeted Product API cases passed; full serial Backend regression and Admin Playwright pending. See [Phase 4 completion report](PHASE_4_COMPLETION_REPORT.md). |
| Product verification and publishing | Implemented; acceptance pending | Dedicated permissions, stale-write checks, production verified-product/price gate, active category and public media prerequisites. Migrated drafts were not changed. |
| Media management | Implemented; targeted tests passed | Permission-gated listing and validated uploads, checksum deduplication, shared asset retention; complete advanced library operations deferred. |
| Gold/diamond rate management | Implemented; targeted tests passed | Append-only effective-dated records with established units. No rates or formulas invented. |
| Dynamic jewellery pricing | Partially implemented by design | Formula-derived values remain unavailable until owner-approved inputs, calculation order and rounding rules exist. |
| Admin routes | Implemented; verified | Playwright confirms 44 registered and unique routes, including Product edit/details, Rates, Media and approved existing route catalog. |
| Phase 4.6–4.10 overall acceptance | In progress; not accepted yet | Full Backend, Admin lint/build/Playwright and User-site tests/build remain required. |

The prior Phase 4.5 baseline remains 133 Backend, 24 Admin Playwright and 97 User-site tests (254 total), 40 unique Admin routes, Admin ESLint and both production builds passed. Current Phase 4 tests are not accepted until final regression completes. Phase 5 currently has draft-only Banner/Announcement support and read-only Customer/Order management; remaining Phase 5 modules are open. No Atlas/live business data access occurred. The project remains not production-ready.
