# Phase 4 Acceptance Checklist

Statuses use **passed**, **pending**, **blocked**, **deferred**, and **not applicable**. A passed source audit verifies documentation or repository evidence. Runtime checks require implementation and execution after approval. The existing [Phase 3 evidence](PHASE_3_HANDOVER.md) remains historical.

| ID | Individual criterion | Status | Evidence or blocker |
| --- | --- | --- | --- |
| A01 | Staff login works with secure production cookie, generic failures and throttling | Pending | Auth API exists. Admin UI and new regression run pending. |
| A02 | Logout invalidates the session and replays fail | Pending | Existing cookie clear must be extended to server revocation. |
| A03 | Direct protected URLs and APIs reject anonymous, customer, inactive and revoked sessions | Pending | [API matrix](PHASE_4_API_MATRIX.md) |
| A04 | Sidebar order, search, groups, independent scroll, active state and permission-filtered navigation work | Pending | Foundation navigation passed browser checks. Permission filtering awaits staff authorization. [Phase 4.2 tests](PHASE_4_2_TEST_REPORT.md) |
| A05 | Dashboard metrics and status counts come from backend with verified meaning | Blocked | Owner must define Total Sale and counting boundaries. Dashboard API missing. |
| A06 | Categories list, search, add, edit, home toggle and archive preserve references and public visibility | Pending | Existing APIs are partial. PDF pp. 3–5. |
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
| A23 | Deny-by-default per-action backend authorization is enforced including old catalogue routes | Pending | Staff-token middleware currently lacks action checks. |
| A24 | CSRF, validation of bodies/params/queries, and rate limiting are exercised at normal entry points | Pending | Current shared limits and partial Zod coverage audited. |
| A25 | Explicit nested allow-lists reject unsupported fields and prevent mass assignment | Pending | Existing product/category PUT body pass-through must be replaced. |
| A26 | Protected pricing and publication fields are restricted to authorized server commands | Pending | Requires lifecycle and pricing contracts. |
| A27 | Sensitive changes produce audit events without secrets or PII in logs | Pending | AuditLog model exists, action integration pending. |
| A28 | Phase 3 checkpoint and source trees are preserved in the documentation-only closure | Passed | `356f998` ancestor and source diff checks. |
| A29 | Existing backend, customer build and storefront browser regressions pass after implementation | Pending | No application tests run during this documentation closure. |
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
| Phase 4.2 overall acceptance | Accepted | User approval, 2026-12-08 | Credential rotation remains blocked; Phase 4.3 is not authorized. |
