# Phase 4.4 — Dashboard and Analytics Implementation Plan

**Status:** Phase 4.4 implementation accepted; local functional acceptance passed — 2026-12-09<br>
**Branch:** `phase-4-admin`<br>
**Accepted parent checkpoint:** `be4903db5969d2c7ac6c9d547209f089abc28a5a`

## Owner approval and accepted definitions — 2026-12-09

The owner approved the implementation and local functional acceptance. This section resolves the draft options below for this phase:

- **Total Sale:** always unavailable (`financial_rules_deferred`) until financial reporting rules are approved. It is not reported as zero.
- **Total Products:** count records with `status !== 'archived'` and `archivedAt == null`; drafts, published products, and inactive products are included. The Product model has no deleted flag.
- **Total Customers:** count only registered `User` records with `status === 'active'`. Blocked/deleted users and separate staff records are excluded; there are no guest customer records in this model.
- **Order tiles:** count the current exact status values `pending`, `confirmed`, `processing`, and `delivered`; each is available even when zero. Other statuses, including `out_for_delivery`, are not merged into a tile. The Order model has no archive/delete fields.
- The endpoint is read-only, aggregate-only, authenticated through `requireStaff` and `dashboard.view`, rejects unsupported query parameters, and uses `Cache-Control: private, no-store`. Query failures return a generic 503 rather than zero values.
- No date control, chart, widget, or route was added. The existing seven-card layout and 40 route definitions remain.

Implementation details and local evidence are in [the implementation report](PHASE_4_4_IMPLEMENTATION_REPORT.md) and [test report](PHASE_4_4_TEST_REPORT.md). Phase 4.3 production security requirements remain open; Phase 4.4 is not a production-readiness determination.

## 1. Pre-implementation audit (historical baseline)

The following repository audit records the state before Phase 4.4 implementation; the accepted behavior and final evidence are recorded above and in the reports linked there.

- The Admin root route (`/admin`) is protected by the Phase 4.3 `AuthProvider` and `ProtectedRoute`. `requiredPermission('/admin')` maps to `dashboard.view`. The backend permission map also defines `dashboard.view`, and the current backend gives the SuperAdmin bypass.
- `Admin-panel/src/pages/FoundationPages.jsx` renders the Dashboard placeholder. It contains the reference’s three headline cards and four order-status tiles in the existing `FormCard`/`StatsCard` layout. Its subtitle says analytics are unavailable; no API request or metric value is wired.
- `StatsCard` already displays a supplied value or an em dash for an unavailable value. `DateRangeFilter`, `LoadingState`, `EmptyState`, and `ErrorState` exist in `AdminComponents.jsx`. `DateRangeFilter` is used for the Orders reference, not the Dashboard.
- The existing Axios client sends cookies, handles the Phase 4.3 refresh flow, retries safe reads only, and emits a session-expired event. Dashboard requests can use that client without storing credentials in browser storage.
- The backend has no dashboard route or analytics aggregation. The route catalog still contains 40 unique Admin routes; Phase 4.4 should keep those routes and the accepted root dashboard layout.
- Backend tests use `mongodb-memory-server`; Admin Playwright fixtures intercept API traffic. The accepted baseline is 120 backend, 15 Admin Playwright, and 93 User-site tests. User-site source is outside this phase.

## 2. Reference inventory

`docs/ADMIN_SCREENSHOT_MAP.md` records PDF page 1 as: Dashboard heading/welcome, Business Analytics card, three headline metrics (Total Sale, Total Products, Total Customers), four order status tiles (Pending, Confirmed, Processing, Delivered), and the existing footer. There is no date-range control, chart, or additional analytics widget on that page. Preserve the accepted card order, shell, spacing, responsive behavior, sidebar, topbar, and footer.

The repository’s page-by-page screenshot map says all 53 source PDF pages were individually rendered and visually reviewed. This planning pass used that recorded page 1 inventory. A fresh headless Chromium preview of the local PDF failed because the PDF viewer plug-in could not load; no new pixel measurement is claimed here. The reference PDF and screenshots remain read-only.

## 3. Data model and evidence audit

| Collection/model | Relevant fields and existing indexes | What the model can support | Data and later-phase caveats |
| --- | --- | --- | --- |
| `products` / `Product` | `status` (`draft`, `published`, `archived`), `isActive`, `archivedAt`, timestamps; indexes include `{category,status,isActive}` and `pricePaise` | Count catalog records or a chosen status subset | Static migration creates 123 products, all drafts. This is a synthetic/import baseline, not proof of live product totals. No production database was read. Product lifecycle work is Phase 4.6. |
| `users` / `User` | `status` (`active`, `blocked`, `deleted`), timestamps; unique email and phone indexes, no status index | Count customer accounts according to a confirmed deletion/block rule | The static migration does not create customer records. Customer registration and management are later work; no real count is known from this review. |
| `orders` / `Order` | `status` (`pending`, `confirmed`, `processing`, `out_for_delivery`, `delivered`, `cancelled`, `returned`), `paymentStatus` (`pending`, `paid`, `failed`, `refunded`, `partially_refunded`), `totals.grandTotal` in paise, `currency`, `createdAt`; indexes on status, paymentStatus, createdAt | Count orders by current workflow status; potentially aggregate recorded totals under approved financial rules | No orders are seeded by the static migration, and order/checkout workflows belong to later phases. No real order status counts are known. The schema still flags the terminal status list as a business decision. |
| `payments` / `Payment` | `amountPaise`, `status` (`pending`, `paid`, `failed`, `refunded`), `signatureVerified`, `order`, timestamps, provider IDs and `raw`; unique provider/payment index | Support payment reconciliation if a confirmed sale definition requires it | No payment records are seeded. There is no `partially_refunded` payment status or explicit refunded amount/capture timestamp. `raw` payment data must never be returned by dashboard APIs. Payment processing is later work. |

These schema facts establish model capability, not populated business data or authoritative business meaning. Dashboard implementation must use real query results at runtime; it must not hardcode historical migration counts or treat missing/unverified data as zero.

## 4. Metric definitions and open decisions

All values are current snapshots, not date-filtered totals, because page 1 has no date control. Permission for the dashboard is `dashboard.view`; authentication must pass the existing active staff, session, role, and token-version checks. The owner-approved definitions are recorded above; the initial proposal text below is retained as design history.

| Metric | Proposed source/calculation | Status filters and date behavior | Availability / unresolved decision |
| --- | --- | --- | --- |
| **Total Sale** | Not queried; returned unavailable with `value: null` and reason `financial_rules_deferred`. | Current snapshot; no date range. | Deferred until payment, refund, currency, and sale recognition rules are approved. It is never represented as zero in this phase. |
| **Total Products** | Count `Product` records matching `status !== 'archived'` and `archivedAt == null`. | Current snapshot; drafts, published, and inactive records are included. | The Product model has no deleted flag. Archived records or records with non-null `archivedAt` are excluded. |
| **Total Customers** | Count registered `User` records where `status === 'active'`. | Current snapshot; no date range. | Blocked/deleted users and separate Staff records are excluded. There are no guest customer records in this model. |
| **Pending orders** | Count `Order` records grouped by current `status`. | `status === 'pending'`; all-time current-state snapshot, not order-created-in-range. | Model supports the status; no seeded/live order data was examined. |
| **Confirmed orders** | Same status aggregation. | `status === 'confirmed'`; no date range. | Model supports the status; no seeded/live order data was examined. |
| **Processing orders** | Same status aggregation. | `status === 'processing'`; no date range. | Model supports the status; no seeded/live order data was examined. |
| **Delivered orders** | Same status aggregation. | `status === 'delivered'`; no date range. Do not fold `out_for_delivery` into `delivered`. | Model supports the status; no seeded/live order data was examined. |

Canceled, returned, out-for-delivery, and other statuses have no tile in the approved dashboard reference; do not add tiles or silently merge statuses. Order tiles count current workflow state regardless of payment state unless the owner approves a different rule.

### Deferred financial decisions

1. Confirm what **Total Sale** means and its payment/order/refund/cancellation rules, event date, and currency policy.
2. Product inclusion is approved as implemented above; any future lifecycle change needs a separate decision.
3. Customer inclusion is approved as implemented above; any future guest-account model needs a separate decision.
4. Exact current-state order statuses are approved and implemented above.

Until approved, Total Sale is returned as unavailable, not zero. For count metrics, only a successful query returning no matching records may be displayed as zero. A request/database failure is an error state, not an unavailable business metric or zero.

## 5. Implemented dashboard API

**One read endpoint** loads the dashboard metrics in a single frontend request:

```http
GET /api/admin/dashboard/analytics
```

- **Authentication:** existing staff cookie/session auth (`requireStaff`).
- **Permission:** `dashboard.view` (`requirePermission`); deny by default. Existing SuperAdmin behavior applies.
- **Request parameters:** none for the reference-matched first version. Dashboard page 1 has no date filter. Reject unsupported query parameters instead of silently implying that a date range was applied. `asOf` is generated by the server in UTC.
- **Date range/timezone:** not applicable to the all-time/current-state snapshot. If a date control is separately approved later, define `from`/`to` as strict calendar dates, require `from <= to`, cap the maximum interval, and interpret boundaries in the configured `BusinessSettings.company.timeZone` (default `Asia/Kolkata`) using an inclusive start and exclusive next-day end converted to UTC. Do not add that control in this plan’s initial implementation.
- **Response envelope:** existing `{success:true,data}`. Include `asOf` and an explicit snapshot period. Return per-metric availability; a metric can be `available` with value `0`, or `unavailable` with `value: null` and a stable reason code.

Implemented response shape:

```json
{
  "success": true,
  "data": {
    "asOf": "<server-generated ISO timestamp>",
    "period": { "kind": "all_time_snapshot" },
    "metrics": {
      "totalSale": {
        "availability": "unavailable",
        "value": null,
        "reason": "financial_rules_deferred"
      },
      "totalProducts": { "availability": "available", "value": 0 },
      "totalCustomers": { "availability": "available", "value": 0 },
      "orders": {
        "pending": { "availability": "available", "value": 0 },
        "confirmed": { "availability": "available", "value": 0 },
        "processing": { "availability": "available", "value": 0 },
        "delivered": { "availability": "available", "value": 0 }
      }
    }
  }
}
```

The zero values above show the response type only; they are not claimed project counts. `totalSale` remains unavailable until its financial rules and source data are approved.

**Errors:** `401 UNAUTHORIZED` for absent/invalid staff session; `403 FORBIDDEN` for missing `dashboard.view`; `400 INVALID_QUERY` for unsupported/invalid parameters; existing `429 RATE_LIMIT` when throttled; and a redacted `503 ANALYTICS_UNAVAILABLE` (or existing service-unavailable envelope) if required aggregation fails. Keep public catalogue APIs and responses unchanged. Use `Cache-Control: private, no-store`; do not cache protected values across staff sessions.

## 6. Aggregation, indexes, and performance

- One HTTP request; compact server-side operations only. Use `countDocuments` for product/customer counts and an indexed aggregation grouping Orders by `status`. Run independent collection operations concurrently within the endpoint; never load documents into Node memory.
- Keep revenue calculation disabled/unavailable until the owner rule is settled. If the approved calculation needs Payments/refunds, add only the minimum aggregation and schema fields needed to make it correct; never return `Payment.raw`, order/customer snapshots, line items, addresses, provider IDs, or individual records.
- Existing useful indexes: `Order.status`, `Order.paymentStatus`, and `Order.createdAt`; `Product` has `{category,status,isActive}` but no lifecycle-count index; `User` has no status index. Confirm proposed filters with `explain('executionStats')` on representative synthetic data. Add an index only if the chosen filter needs it: likely a Product lifecycle/archival index and `User.status`; a compound Order/Payment index depends on the approved sale predicate. Measure index/storage impact before selection.
- Apply the existing API request limit and bound query cost. Because the first-version endpoint has no user-controlled period, it cannot trigger arbitrary historical scans. Set an explicit aggregation time budget and observe query latency in secured staging before production; define an agreed performance target from staging measurements rather than assuming one here.
- Read-only operations only. No shared protected-result cache; use private/no-store responses. Keep output limited to counts, an approved aggregate amount, availability metadata, and `asOf`.

## 7. Frontend integration plan

- Wire data into the existing `Dashboard` and its current seven `StatsCard`s. Preserve card order, colors, icons, shell, spacing, and responsive breakpoints; do not change the Admin navigation or add charts/widgets/date controls.
- Keep loading, empty, unavailable, and error states distinct: loading uses existing `LoadingState` or a dimension-preserving skeleton; available zero displays `0`; an unapproved metric displays an em dash with accessible unavailable text; request failure uses `ErrorState` with Retry. Do not display fake `0` during loading or after API errors.
- A `403` shows the existing permission-denied treatment. `401` follows the Phase 4.3 safe refresh/session-expiry path and returns the user to login when the session cannot be refreshed. Do not create a parallel token store or retry a failed read indefinitely.
- No date filter is shown on Dashboard because it is absent from page 1. Keep `DateRangeFilter` for screens whose references show it (including Orders); do not move it to Dashboard.
- Use a small frontend API method and Dashboard request hook/state. No new Admin route is needed. Preserve all 40 unique route paths and all Phase 4.3 auth behavior.

## 8. Permissions and privacy

Reuse existing `dashboard.view`; do not introduce a broad analytics permission. Protect the endpoint with live Phase 4.3 staff/session/role checks and backend `requirePermission('dashboard.view')`. Sidebar filtering and `ProtectedRoute` remain usability layers, not authorization. GET is read-only and does not require mutation CSRF, while existing origin allowlist and credentialed CORS apply. Return only aggregate values; no customer identity/contact, address, order detail, or payment/provider detail.

## 9. Isolated testing strategy

Use `mongodb-memory-server` and deterministic synthetic fixtures only. Never load `Backend/.env`, connect to Atlas, or seed real customer/order/payment data. Run the resource-intensive backend suite by itself before Admin browser/build and User-site regressions. Preserve all Phase 4.3 assertions.

### Backend

- Allowed `dashboard.view` staff and SuperAdmin receive the aggregate shape; anonymous, customer, revoked/expired session, inactive staff/role, and role without `dashboard.view` are rejected.
- Assert no business write occurs on success or denial; dashboard query is read-only. Assert response omits customer/payment/order detail and secrets.
- Product fixtures across draft, published, inactive, archived, and inconsistent archive fields prove the approved product definition. Customer active/blocked/deleted fixtures prove the approved customer definition.
- Order fixtures for each dashboard status plus `out_for_delivery`, cancelled, returned, and differing payment states prove current-status mapping and exclusions. Empty collections return available zero counts.
- Test Total Sale only after the owner rules are approved: each eligible/ineligible order/payment status, signature verification if relevant, full/partial refunds, mixed currency behavior, paise precision, and no unrelated payment detail. Before that, assert explicit unavailable state rather than a fabricated amount.
- Test strict query validation. Since v1 has no date range, confirm unsupported `from`/`to` are rejected. If a future date range is approved, add invalid order, maximum span, timezone/day-boundary, start-inclusive/end-exclusive, and DST tests before enabling it.
- Test database aggregation failure returns redacted service-unavailable response, not zero. Check index query plans on representative fixtures as a non-flaky performance review, not a hard-coded wall-clock test.

### Admin and regression

- Add frontend tests for loading, zero, unavailable, error/retry, permission denial, and 401 session expiry. Keep responsive checks at accepted desktop, tablet, and mobile sizes and compare page 1 geometry against the existing reference capture/map.
- Run Admin lint, build, and Playwright; verify 40 registered unique routes and no browser runtime errors. Run the isolated backend suite independently, then existing User-site unit tests/build and public-catalogue API regression. No User-site source edits.

## 10. Dependencies and implementation order

1. Owner approves this plan and confirms the metric semantics above, particularly Total Sale. Keep Total Sale visibly unavailable if its financial rule is still pending.
2. Confirm the chosen product/customer count rules and current Order status vocabulary. Treat lack of migrated data as no evidence, not a fabricated value.
3. Implement the protected read-only backend endpoint, query validation, aggregations, any justified indexes, and synthetic backend tests.
4. Integrate the endpoint into the existing Dashboard cards and add loading/zero/unavailable/error/session states without redesign.
5. Run serial backend verification first; then Admin lint/build/Playwright and User-site tests/build. Review public API behavior and the visual comparison.
6. Record final outcomes in the acceptance checklist and progress report. Stop for owner acceptance before any later phase or production use.

Later checkout/payment and order-management work is required for reliable, populated order and revenue metrics. Customer registration/management work is required for populated customer totals. The dashboard can aggregate those models when data and definitions are valid, but the implementation must not claim production analytics merely because schemas exist.

## 11. Acceptance checklist

- [x] Owner approved Phase 4.4 implementation and functional acceptance on 2026-12-09; Total Sale remains deferred.
- [x] `GET /api/admin/dashboard/analytics` uses active staff/session and `dashboard.view`; request is read-only.
- [x] Seven values use the approved filters; unavailable metrics and legitimate zero values are distinct.
- [x] Response contains aggregate counts only, with no customer/order/payment records.
- [x] No date filter was added; snapshot semantics are documented.
- [x] Existing card arrangement, shell, footer, responsive behavior, and 40 unique routes remain.
- [x] Loading, zero, unavailable, error/retry, permission denial, and API authentication coverage passed.
- [x] Isolated backend, Admin lint/build/Playwright, and User-site tests/build passed; no assertions were weakened.
- [x] No Atlas operation, real business-data mutation, or User-site source change occurred. Local acceptance passed; this does not imply production readiness.

## 12. Scope boundary

Implementation is limited to the dashboard API/UI, tests, and documentation in this phase. No live-data access, deployment, push, or merge is included. Category management (Phase 4.5), product management (Phase 4.6), full order/customer management, payment processing, and User-site changes remain out of scope. The Phase 4.3 production-security prerequisites remain outstanding as documented in `PHASE_4_3_IMPLEMENTATION_REPORT.md`.
