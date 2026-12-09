# Phase 4.3 Staff Authentication and Role-Based Permissions

**Status:** approved plan implemented and accepted locally
**Branch:** `phase-4-admin`
**Starting checkpoint:** `c4fb6204ce1f261cb81183efef7ae6f32b9455ef`
**Scope approval:** owner-approved Phase 4.3 implementation handover, 2026-12-08

## Approved scope

Implement staff login, logout, session restoration and refresh; cookie and CSRF protection; rate limiting; permissions for existing category/product admin APIs; audit events; permission-aware Admin routes and sidebar; and isolated automated tests. Preserve the accepted 40-route Phase 4.2 foundation and public catalogue behavior.

## Security design

- Staff access JWT lifetime: 10 minutes. Refresh credential: 48 random bytes represented as base64url, stored only as an HMAC-SHA-256 digest keyed by `REFRESH_TOKEN_SECRET`, with a fixed seven-day session expiry.
- `staff_token` and `staff_refresh` cookies are HttpOnly and SameSite Strict; Secure is enabled in production. Cookie paths are scoped (`/api` and `/api/admin/auth`). Logout clears the cookies using their configured paths and security attributes.
- Session records bind staff ID and token version, expire at the original seven-day deadline, and record refresh hash history. Atomic compare-and-replace prevents two refresh requests from both issuing successors. Reuse of an old token revokes the session.
- Signed double-submit CSRF tokens are bound to a random pre-login context before login and to the session ID after login. Login, refresh, logout and all current cookie-authenticated category/product writes require the matching cookie and `X-CSRF-Token` header.
- CORS remains credentialed for configured User-site and Admin origins. A server-side origin guard rejects unconfigured Origin values. Login and refresh have per-IP limits; production multi-instance deployment needs a shared rate-limit store.
- Protected requests verify JWT type and claims, active staff status, token version, live session state and current active role. Permissions resolve from the current role on every request. The documented module grants and explicit role permission strings are both honored.
- Backend checks are authoritative. The Admin panel hides unavailable sidebar entries and renders an access-denied view for direct route visits. Tokens are not stored in localStorage or sessionStorage. The API client shares one refresh promise and retries safe read methods only.
- Audit events record login success/failure, refresh rotation/reuse, logout, permission denial, and successful current category/product mutations. Secrets, tokens, password hashes, cookies and connection strings are excluded.

## Implementation sequence

1. Harden staff authentication and the existing Session model.
2. Add CSRF bootstrap/validation, origin checks and strict auth rate limits.
3. Enforce permissions on existing category/product list and mutation routes.
4. Add safe audit events.
5. Add the login page using the accepted Admin typography, colors and logo.
6. Protect the Admin route tree and restore sessions without flashing protected content.
7. Filter sidebar links and guard direct page URLs by current permission.
8. Coordinate CSRF and safe refresh behavior in the API client.
9. Run isolated backend and Playwright regression tests, lint and build.
10. Record acceptance and remaining production restrictions.

## Test isolation

Backend tests explicitly connect to the URI returned by `mongodb-memory-server` and now reject any non-loopback or credential-bearing URI before Mongoose connects. The backend test code does not load `Backend/.env` or call `connectDB`. Browser tests intercept all API requests and fulfill only synthetic `/api/admin/auth/*` responses; all other backend/external requests are aborted. Synthetic staff, role, session and catalogue fixtures are used.

## Explicit exclusions

No Atlas connection or business-data read/write; no change to `MONGODB_URI` or the Atlas password; no credential-encryption-key rotation; no deploy; no customer auth, role/staff CRUD, recovery flow, Phase 4.4 dashboard implementation or later module functionality. Production credential rotation remains an unresolved deployment blocker. The owner subsequently approved local Phase 4.3 functional acceptance and authorized one local Git checkpoint after final verification on 2026-12-09. Push and merge remain unauthorized.
