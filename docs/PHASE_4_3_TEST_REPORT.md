# Phase 4.3 Test Report

**Run date:** 2026-12-09 (final security review; previous baseline results 2026-12-08)
**Branch:** `phase-4-admin`
**Starting checkpoint:** `c4fb6204ce1f261cb81183efef7ae6f32b9455ef`

## Verification results

| Check | Result |
| --- | --- |
| Backend isolated tests (`npm.cmd test -- --reporter=dot`) | **120 passed, 0 failed** across 5 test files on the serial rerun |
| Admin ESLint (`npm.cmd run lint`) | Passed; zero errors or warnings |
| Admin production build (`npm.cmd run build`) | Passed |
| Admin Playwright (`npx.cmd --no-install playwright test --config=tests/playwright.config.mjs --reporter=list`) | **15 passed, 0 failed** |
| User-site tests (`npm.cmd test -- --run`) | **93 passed, 0 failed** across 8 test files |
| User-site production build (`npm.cmd run build`) | Passed; existing large-chunk advisory only |
| Admin route inventory | 40 registered routes, 40 unique paths (covered by Playwright route inventory) |
| Registered Admin routes | 40 registered, 40 unique; route inventory test passed |
| Browser runtime errors | None observed in the passing browser run |
| Atlas / live business data | No connection, read, or write performed |

**Total passing tests:** 228 (120 Backend + 15 Admin Playwright + 93 User-site).

The first backend run was started concurrently with the Admin and User-site verification. It reported 119 passes and one 30-second `beforeEach` hook timeout in `tests/gridfs.test.js`; the same unmodified suite passed 120/120 when rerun alone. This resource-contention timeout is recorded rather than hidden. No assertions or timeout thresholds were weakened.

## Backend test coverage

The 120 backend tests include existing catalogue/category/media regression checks and synthetic auth cases for:

- Active, invalid, unknown and inactive staff; same generic credential failure response.
- Per-IP and normalized-account throttling across distinct IPs; no raw account identity in limiter output.
- Production cookie attributes, cookie paths, access expiry, fixed seven-day session expiry, refresh expiry and token-version invalidation.
- Refresh rotation, old-token replay revocation, concurrent refresh, logout, and inactive staff/role handling.
- CSRF bootstrap and session binding, missing/mismatched CSRF rejection, origin rejection, and rate limiting.
- Current permission changes, deny-by-default unknown permissions, SuperAdmin access, all eight category/product admin operations, and no protected business mutation after denial.
- Fail-closed login, refresh, logout, authorization-denial and catalogue-mutation audit failures; sensitive response/log redaction.
- Isolated catalogue regression data: the memory fixture retains 123 synthetic products and 8 categories.

Review confirmed account throttling uses a keyed HMAC of the normalized identity, applies only to failures, expires after the configured 15-minute window, and does not expose identity in rate-limit responses. Production multi-instance deployments must provide a shared limiter store. Unknown and existing accounts return the same invalid-credential status and message.

The test helper starts a local memory replica set and rejects a non-loopback or credential-bearing URI. Tests do not load `Backend/.env` or invoke production database startup. Catalog and media regressions use synthetic fixture data only.

## Admin browser coverage and artifacts

The 15 Playwright cases preserve the Phase 4.2 route, shell, navigation, shared-component and API-client coverage. Phase 4.3 tests cover login UI, direct-route denial, permission-aware navigation, safe refresh behavior, and serial refresh across independent API clients using the shared Web Locks interface. Browser network fixtures block non-auth API calls and external services. Desktop/mobile login captures are generated under ignored `coverage/phase4-3/`:

- [Desktop login, 1875 × 841](../coverage/phase4-3/admin-login-desktop.png)
- [Mobile login, 390 × 844](../coverage/phase4-3/admin-login-mobile.png)
- Tablet shell coverage remains in the Phase 4.2 report; login has no tablet-specific reference capture.

The supplied PDF does not contain a login reference screen. These captures document the implementation and do not establish pixel-perfect equivalence.

## Isolation and security results

- Atlas was not contacted. The existing Atlas password and `MONGODB_URI` were not changed.
- No live catalogue data or GridFS files were read or written. Backend tests use the memory replica set.
- The credential-encryption key was not changed; its existing data dependencies remain unverified. Credential rotation remains a pre-production security issue.
- No secret values were read into test output or added to source. The owner authorized a local checkpoint after final review; no push or merge is authorized.
- Multi-instance deployment needs shared rate-limit storage, trusted-proxy configuration, HTTPS, same-site Admin/API hosting, transaction support and durable audit storage.
- Audit persistence is fail-closed for new sessions, refresh rotations, permission denials and catalogue writes. Logout/replay revocation persists and cookies clear even if the audit write fails; a 503 reports the missing audit record.
- Protected category/product API tests verify denied requests do not create or alter business records; public catalogue regression tests remained green. Admin browser fixtures observed no runtime errors and make no Atlas or live API calls.
- Production Admin and API must use HTTPS on the same site for `SameSite=Strict` cookies. Configure exact trusted proxy hops, shared rate-limit storage, and transaction-capable MongoDB with durable audit storage before multi-instance production use. Credential rotation remains unconfirmed and outstanding.

## Acceptance recommendation

Phase 4.3 implementation is accepted; local functional acceptance passed and local security verification passed within the tested scope. This local synthetic-data verification is not production clearance. Production requirements remain: exposed database credential rotation; credential-encryption key dependency verification and safe rotation; shared rate-limit storage; exact trusted proxy configuration; same-site HTTPS and credentialed CORS; transaction-capable database storage; durable audit storage and monitoring; and authentication/session verification in secured staging. Phase 4.4 and deployment have not started. A local checkpoint is authorized; no push or merge is authorized.
