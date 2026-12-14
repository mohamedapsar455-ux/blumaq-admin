# Security Requirements

> Priority order (spec §50): **1. security and data integrity** > 2. HTML customer UI > 3. admin screenshots > 4. verified business rules > 5. proposed features.

## 1. Secrets and configuration

- Secrets live only in `Backend/.env` (git-ignored) or a hosting secret manager. `.env.example` files contain names and placeholders only.
- Required backend secrets: `MONGODB_URI`, `JWT_STAFF_SECRET`, `JWT_CUSTOMER_SECRET` (distinct), `REFRESH_TOKEN_SECRET`, `CSRF_SECRET`, `CREDENTIAL_ENCRYPTION_KEY` (32-byte base64; encrypts integration secrets in MongoDB with AES-256-GCM; **never stored in MongoDB**).
- Integration secrets (SMS, SMTP, Razorpay, OAuth, reCAPTCHA secret) are stored encrypted in `integration_configs.secretConfig`. The admin UI only ever receives masked values (`••••last4`); a secret can be replaced but not read back.
- The Environment Setup page is **read-only**: it shows app name, mode, URL, DB type "MongoDB", host (redacted), and database name. It never shows passwords or full connection strings. Editing `.env` from the browser is not allowed. Legacy "Buyer Username / Purchase Code" fields are disabled and marked "Not applicable".
- `NODE_ENV=production` disables stack traces, `/api/docs`, debug logs and dev-preview drafts.
- Nothing visible in screenshots (DB credentials, customer data, other businesses' policies) may be copied into code, docs, fixtures or seeds. Seeds use synthetic data.
- **Phase 1 observation:** `Backend/.env` (109 B) and `User-site/.env` (72 B) exist and are git-ignored by the root `.gitignore` (`.env`, `.env.*`, with `!.env.example`). Their contents were not read.

## 2. Authentication

| Area | Requirement |
|---|---|
| Password hashing | argon2id (or bcrypt cost ≥ 12; `bcrypt` is already in Backend deps). Policy: ≥ 8 chars, upper/lower/digit, checked against a common-password list |
| Staff sessions | Access JWT 15 min + rotating refresh token (hashed in `sessions`, 7 days, reuse detection); HttpOnly + Secure + SameSite=Strict cookies; `tokenVersion` check |
| Customer sessions | Separate secret, cookie names and audience (`aud: customer` vs `staff`) |
| Local development bypass | `LOCAL_ADMIN_AUTH_BYPASS` is allowed only for non-serverless development. App construction must disable it for production or Vercel regardless of the supplied environment object. |
| Revocation | Deactivating an employee, changing a password, or deactivating a role bumps `tokenVersion` and deletes sessions |
| First admin | `Backend/scripts/create-super-admin.js` is an explicit one-time operation, never run automatically at startup. It uses `MONGODB_DB_NAME` when configured so it targets the same database as the API, and enforces the minimum bootstrap password length, character classes and bcrypt byte limit. No public admin registration and no hardcoded credentials |
| New employee | Created with `mustChangePassword: true`, or via an invite or reset link |
| Brute force | Login rate limit per IP + per account (e.g. 5/15 min), progressive delay, generic error messages |
| OTP | 6 digits, crypto-random, stored hashed, 5 min expiry, ≤ 5 attempts, ≤ 3 resends per 15 min, never logged |
| Password reset | Single-use token (hashed), 30 min expiry, all sessions revoked on reset |
| Recent auth | Required for secrets, cleanup, live payment toggle and super admin management (≤ 10 min) |
| Verification toggles | Business-setting toggles (OTP, email or order verification) can add steps. They can never disable password checks, rate limits or token validation. |

## 3. Authorization

Deny by default, with per-route permission declarations (see PERMISSION_MATRIX.md). Ownership checks apply on customer resources: orders, addresses, cart and wishlist are always filtered by `req.user.id`, never by an id from the client. The admin and customer token audiences are mutually exclusive.

## 4. Input and output

- Zod validation on every route, with unknown keys stripped.
- NoSQL injection: reject `$`-prefixed or dotted keys (`express-mongo-sanitize`-equivalent; check Express 5 compatibility in Phase 2), cast query params, set Mongoose `strictQuery`, never pass raw `req.query` to `find`.
- Rich text (blogs, policies, product descriptions): sanitized server-side with an allow-list (`sanitize-html` or DOMPurify+jsdom). No `script`, `style` or event handlers; links get `rel="noopener noreferrer"`; images only from `/api/assets/*` or https.
- Enquiry messages are stored and rendered as **plain text**. React escaping is used, never `dangerouslySetInnerHTML`, and links are not auto-linked.
- Announcement text is plain text. Colours must match `^#[0-9a-fA-F]{6}$`, and a WCAG contrast warning is shown below 4.5:1.
- Analytics accepts IDs only (`G-XXXX`, `GTM-XXXX`, numeric pixel ID). Arbitrary script is never accepted.
- URL fields (banner links, social links) allow `https:` absolute URLs or site-relative paths only, never `javascript:`.

## 5. HTTP hardening

`helmet` with a strict CSP (self + fonts.googleapis/gstatic + maps embed + wa.me navigation + Razorpay checkout domains when enabled). CORS uses an exact origin allow-list with credentials: the first-party Vercel production sites are built in, `USER_SITE_URL` and `ADMIN_PANEL_URL` add configured sites, and `CORS_ORIGINS` adds comma-separated custom or preview origins. Do not allow arbitrary `*.vercel.app` origins. `express-rate-limit` runs globally plus stricter limits on auth, enquiry and OTP endpoints. JSON body limit is 1 MB. `trust proxy` is configured for the hosting platform. The `x-powered-by` header is off. CSRF uses a double-submit token on cookie-authenticated state-changing routes.

## 6. Uploads

Magic-byte validation, MIME allow-list, size limits, sanitized filenames, no SVG (unless sanitized), EXIF stripping, streaming straight into GridFS (no disk), private visibility for employee and customer images, and authorization on every private read. See GRIDFS_ASSET_ARCHITECTURE.md.

## 7. Payments

Payments are server-created with amounts from the server-computed order. Razorpay signature verification (HMAC SHA256) is done on the server. Webhooks are verified with a raw body + signature and are idempotent by event id. An order is marked paid **only** after verification or webhook, never from client callbacks alone. Live payments are never simulated. Sandbox keys are used in development. An idempotency key prevents duplicate orders.

## 8. Data integrity

Order totals are computed on the server only. Order items are immutable snapshots. Soft deletion applies to anything referenced historically. MongoDB transactions (replica set or Atlas required) cover order creation, coupon redemption and stock decrement. Audit logs record all admin mutations, with sensitive fields redacted.

## 9. Logging and privacy

Structured logs (pino). Passwords, tokens, OTPs, secrets, full card or UPI data and full addresses are never logged. Personal data in exports goes only to authorized roles and every export is audited. Customer account deletion anonymizes orders rather than deleting them. A cookie consent banner is needed if analytics is enabled (consent-aware loading).

## 10. Dependency hygiene

Only maintained packages are used: no legacy CKEditor 4. Candidates for the rich-text editor: TipTap or Lexical (MIT), chosen in Phase 14 to match the toolbar. `npm audit` runs in CI. Lockfiles are committed. Phase 2 checks that versions match the installed Node 24 (e.g. Backend currently pins `dotenv ^18` and `express ^5.3`).

## 11. Customer site specifics

- The reference stores everything in localStorage. Guest cart and wishlist can stay in localStorage, but **prices from localStorage are never used**; the server re-prices every request.
- WhatsApp deep links stay (business feature). Message text is built from server data and URL-encoded.
- The fake OTP login ("demo: any 4 digits") must be removed. Real authentication replaces it.
