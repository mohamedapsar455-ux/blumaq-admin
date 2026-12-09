# Phase 4.3 Implementation Report

**Status:** Phase 4.3 implementation accepted for local functional scope; not production-ready
**Acceptance date:** 2026-12-09
**Branch:** `phase-4-admin`
**Starting checkpoint:** `c4fb6204ce1f261cb81183efef7ae6f32b9455ef`

## Delivered scope

- Added a staff login page and Admin auth provider, protected route guard, permission-filtered navigation, session restoration, logout, and CSRF-aware API client.
- Added ten-minute access tokens and seven-day fixed-lifetime sessions with opaque, rotating refresh tokens. Only keyed token hashes are persisted. Session records track expiry, revocation, token version, and previously used refresh hashes.
- Added CSRF bootstrap for pre-login, active sessions, and refresh sessions; same-site `Strict`, `HttpOnly` cookies for authentication credentials; origin validation; and login/refresh request limits.
- Added server-side authentication and action authorization to every currently mounted category/product admin list, create, update, and archive endpoint. Current staff status, session state, token version, active role, and current role permissions are checked on each request. Unknown permissions deny access. Super-admin bypass matches the approved permission matrix.
- Added audit events for login success/failure, refresh, replay/revocation, logout, denied permissions, and successful category/product mutations. Events exclude passwords, tokens, request bodies, and raw login email.
- Left all module page bodies as Phase 4.2 placeholders; later-phase workflows are not implemented.

## Session and browser behavior

Access tokens expire after ten minutes. A session has an absolute seven-day expiry that refresh never extends. Rotation uses a conditional database update and records old token hashes; use of an old token revokes the session. Concurrent refreshes within one tab share one promise. Across tabs, the Admin client serializes refresh through the Web Locks API. Browsers without Web Locks require the user to sign in again if refresh is needed; this avoids issuing parallel rotations without a cross-tab lock.

Authentication cookies use `SameSite=Strict`. Admin and API hosting must be same-site and HTTPS in production. The refresh cookie is scoped to `/api/admin/auth`, the access cookie to `/api`, and CSRF cookies to the routes that consume them. CSRF tokens are bound to the pre-login or session context. Login, refresh, logout, and category/product writes require the expected CSRF token. The API allowlist rejects untrusted origins. Browser storage is not used for tokens.

## Throttling and deployment requirements

Login has an eight-request per-IP limit per 15 minutes by default, plus a five-failure per normalized account limit per 15 minutes. Account keys are HMACs made with the refresh-token secret; successful logins do not consume the failure quota. Refresh defaults to 30 requests per IP per 15 minutes. Limits are finite and responses do not reveal whether an account exists. The default rate-limit store is process-local: production with more than one backend instance must configure a shared store and a consistent secret. A reverse proxy deployment must configure Express `trust proxy` to the exact trusted proxy hop count so IP throttling uses the client address safely.

Login audit persistence is mandatory: failure to record an authentication event prevents a session from being issued. Category and product mutations and their audit success events share a MongoDB transaction; an audit failure rolls back the write and returns service unavailable. Permission-denial events fail closed before the handler runs. Logout and replay/invalidation revoke the session and clear cookies even when audit storage fails; the response reports the audit failure, and revocation is not reversed. This requires a transaction-capable MongoDB deployment (for example, a replica set) and durable audit storage.

## Authorization coverage

| Operation | Permission |
| --- | --- |
| Category admin list / create / update / archive | `category.view` / `category.create` / `category.update` / `category.delete` |
| Product admin list / create / update / archive | `product.view` / `product.create` / `product.update` / `product.archive` |

Permission evaluation reads the current active role on every protected request; no role cache delays permission changes. Public catalogue routes retain their public access behavior. Sidebar hiding is a usability measure; API permission checks remain authoritative.

## Isolation and limitations

Backend authentication and authorization tests use only a local `mongodb-memory-server` replica set with synthetic data. The fixture helper rejects non-loopback or credential-bearing MongoDB URIs. Browser API calls are intercepted and synthetic responses are used. No Atlas connection, live catalogue read/write, authenticated Atlas operation, or GridFS operation was performed. The existing Atlas password and `MONGODB_URI` were not changed. The credential-encryption key was not changed because its stored-data dependencies are still unverified. Credential rotation remains an outstanding production security issue.

`Backend/src/config/environment.js` requires at least 32 characters for `JWT_STAFF_SECRET`, `JWT_CUSTOMER_SECRET`, `REFRESH_TOKEN_SECRET`, `CSRF_SECRET`, and `CREDENTIAL_ENCRYPTION_KEY`. The local environment file was not read, so the actual configured values were neither inspected nor changed. `Backend/.env` is ignored and untracked.

The source reference has no login-page capture. The login page is a design assumption based on the accepted Admin visual language; its visual match is not reference-verified. This local acceptance does not claim production readiness. Before production use, complete all of the following:

1. Rotate previously exposed database credentials.
2. Verify dependencies on the credential-encryption key and plan a safe rotation that preserves required ciphertext.
3. Configure shared rate-limit storage for multiple backend instances.
4. Set Express `trust proxy` to the exact trusted proxy hop count.
5. Use same-site HTTPS hosting for Admin and API and configure credentialed CORS for the exact allowed origins.
6. Use transaction-capable database storage.
7. Provide durable audit persistence and production monitoring.
8. Verify authentication and session behavior in a secured staging environment.

## Verification

Final acceptance verification on 2026-12-09: Phase 4.3 implementation accepted, local functional acceptance passed, and local security verification passed within the tested scope. Backend tests passed 120, Admin Playwright passed 15, and User-site tests passed 93 (228 total). Admin ESLint reported zero errors or warnings; both production builds passed; 40 Admin routes remain registered and unique. No unauthorized business-data mutation occurred, no Atlas operation occurred, and no User-site source files were modified. The first backend run overlapped other builds/browser tests and one GridFS setup hook exceeded its 30-second timeout (119 passed, one timeout); the unchanged isolated rerun passed all tests without changing assertions. See [Phase 4.3 Test Report](PHASE_4_3_TEST_REPORT.md). This acceptance is local and does not make the project production-ready. Phase 4.4 is not approved or started. A local checkpoint is authorized; no push or merge is authorized.

## Final security review — 2026-12-09

Reviewed distributed account throttling, refresh rotation and replay handling, cross-tab coordination, live staff/role/session authorization, CSRF and cookie scope, origin/CORS enforcement, audit-failure behavior, and protection of public catalogue routes. The implementation met the reviewed requirements; no security weakening or code change was needed. The regression suite exercises account throttling across distinct forwarded IPs and normalized email case, generic existing/unknown-account failures, fixed session expiry, atomic concurrent refresh, replay revocation, current role and staff state, denied writes, cookie security, and audit failures. Local security verification passed within this tested scope; production limits remain as listed above. The owner authorized a local checkpoint after this review; no push or merge is authorized.
