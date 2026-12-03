# Progress

_Last updated: 2026-12-03 (Phase 2 session)_

## Current phase

**Phase 2 — Project Foundation: COMPLETE, awaiting approval.**

## Phases

| Phase | Status |
|---|---|
| 1 Project audit | ✅ Complete (approved) |
| 2 Project foundation | ✅ Complete (awaiting approval) |
| 3–24 | ⏳ Pending (see DEVELOPMENT_PLAN.md) |

## Completed modules

No application features yet. Phases 1–2 are infrastructure only.

## Phase 2: what was done

### Cleanup (D2 ✅, D3 ✅)

Deleted stray files that contradict the MERN/GridFS/Vite stack:
- `next.config.ts` (root)
- `Backend/prisma/` (empty schema, seed, migrations)
- `Backend/src/config/cloudinary.js`
- 42 zero-byte Backend controllers, routes, services and middleware
- All zero-byte Admin-panel source files and 48 empty directories
- Superseded stub docs: `docs/API.md`, `DATABASE.md`, `DEVELOPMENT.md`, `REQUIREMENTS.md`, `UI-AUDIT.md`
- Empty `data/` directory (4 empty JSON files)
- 4 empty `scripts/*.mjs` placeholders
- Stale `User-site/dist`

Kept: `docs/DEPLOYMENT.md` (repurposed in Phase 24), `Backend/README.md`.

### Backend structure

- **Config:** `environment.js` (Zod-validated env with all required secrets), `database.js` (Mongoose connection with logging)
- **Middleware:** `errorHandler.js` (AppError, Mongoose ValidationError, CastError, duplicate key, JSON parse, 500), `notFound.js` (404 envelope), `sanitize.js` (rejects `$`-prefixed and dotted keys), `validate.js` (Zod schema middleware)
- **Utilities:** `logger.js` (pino with redaction of auth/secrets), `AppError.js` (operational error class), `response.js` (success/created/paginated/fail envelope helpers)
- **app.js** rewritten: helmet, CORS allow-list, rate limit, JSON 1 MB, cookie-parser, sanitizer, request logger, health endpoint, 404, error handler
- **server.js** rewritten: loads env, connects MongoDB, starts Express
- `scripts/create-super-admin.js` stub (Phase 9)

Installed: `mongoose`, `pino`, `pino-pretty`, `express-mongo-sanitize`, `cookie-parser`

### User-site

- Installed `gsap@3.12.5` and `lenis@1.1.13` (exact reference versions)
- Copied `store.css` from reference (802 lines, unchanged)
- Google Fonts preconnect (Playfair Display + Poppins) in `index.html`
- Route stubs for all 7 pages + 404 catch-all
- Axios API client configured from `VITE_API_BASE_URL`
- `@` path alias
- Directory structure: `components/{layout,shared,modals,motion}`, `pages`, `hooks`, `stores`, `utils`, `api`

### Admin-panel

- Created as a full Vite React app (was just empty files and a name-only package.json)
- Matching dependency versions to User-site (React 19, Router 7, Zustand 5, RHF 7, Zod 4, Axios, Lucide)
- Inter font, route stubs (Dashboard, Login, 404), Axios API client
- Directory structure: `components`, `hooks`, `layouts`, `pages`, `stores`, `styles`, `utils`, `api`

### Testing

- **Backend:** Vitest + setup file. 3 tests: health endpoint, 404 envelope, NoSQL injection rejection. All pass.
- **User-site:** Vitest + jsdom + Testing Library. 2 tests: home route, 404 route. All pass.
- **E2E:** Playwright configured at root with Chrome channel, desktop (1440×900) and mobile (390×844) viewports, auto-start webServer config, smoke test file.
- Installed: `vitest`, `supertest`, `mongodb-memory-server` (Backend); `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` (User-site); `@playwright/test` (root)

### Environment and documentation

- `.env.example` for all three apps with documented variables and generation commands
- Root `README.md` with structure, prerequisites, CMD and PowerShell setup, test instructions, docs index
- Root `package.json` with convenience scripts (`dev:*`, `test:*`)
- Updated `.gitignore` for the full project

### Git (D4 ✅)

- Initialized repository, verified no `.env` or secrets staged, committed.

## Created files

```
Backend/src/config/environment.js
Backend/src/config/database.js
Backend/src/middleware/errorHandler.js
Backend/src/middleware/notFound.js
Backend/src/middleware/sanitize.js
Backend/src/middleware/validate.js
Backend/src/utils/logger.js
Backend/src/utils/AppError.js
Backend/src/utils/response.js
Backend/scripts/create-super-admin.js
Backend/vitest.config.js
Backend/tests/setup.js
Backend/tests/health.test.js
User-site/src/assets/css/store.css  (copied from reference)
User-site/src/api/client.js
User-site/tests/setup.js
User-site/tests/App.test.jsx
Admin-panel/index.html
Admin-panel/vite.config.js
Admin-panel/src/main.jsx
Admin-panel/src/App.jsx
Admin-panel/src/styles/index.css
Admin-panel/src/api/client.js
Admin-panel/.env.example
User-site/.env.example
package.json                       (root)
playwright.config.js
e2e/smoke.spec.js
```

## Modified files

```
Backend/.env.example               (expanded with all required vars)
Backend/package.json               (added deps + test scripts)
Backend/src/app.js                 (rewritten)
Backend/src/server.js              (rewritten)
User-site/index.html               (added fonts preconnect)
User-site/vite.config.js           (added alias + test config)
User-site/src/main.jsx             (imports store.css)
User-site/src/App.jsx              (route stubs)
User-site/package.json             (added test scripts)
Admin-panel/package.json           (full Vite React app)
README.md                          (full project README)
.gitignore                         (expanded)
```

## Deleted files

```
next.config.ts
Backend/prisma/*
Backend/src/config/cloudinary.js
Backend/src/controllers/*.js       (all 21 — 0 bytes)
Backend/src/middleware/*.js         (all 6 — 0 bytes)
Backend/src/routes/*.js            (all 13 — 0 bytes)
Backend/src/services/*.js          (all 8 — 0 bytes)
Admin-panel/src/**                 (all 0-byte source files + 48 empty dirs)
data/*.json                        (4 empty files)
scripts/*.mjs                      (4 empty files)
docs/API.md, DATABASE.md, DEVELOPMENT.md, REQUIREMENTS.md, UI-AUDIT.md
User-site/src/App.css
User-site/dist/                    (stale build)
```

## Installed packages

| App | Package | Version | Purpose |
|---|---|---|---|
| Backend | mongoose | 9.13.2 | MongoDB ODM |
| Backend | pino | 10.4.0 | Structured logging |
| Backend | pino-pretty | 13.2.0 | Dev log formatting |
| Backend | express-mongo-sanitize | 2.2.0 | NoSQL injection |
| Backend | cookie-parser | 1.4.7 | Cookie parsing |
| Backend (dev) | vitest | 5.1.2 | Unit testing |
| Backend (dev) | supertest | 7.3.2 | HTTP testing |
| Backend (dev) | mongodb-memory-server | 11.4.0 | In-memory MongoDB |
| User-site | gsap | 3.12.5 | Animation (reference version) |
| User-site | lenis | 1.1.13 | Smooth scroll (reference version) |
| User-site (dev) | vitest | 5.1.2 | Unit testing |
| User-site (dev) | @testing-library/react | 16.3.3 | Component testing |
| User-site (dev) | @testing-library/jest-dom | 8.0.0 | DOM assertions |
| User-site (dev) | jsdom | 31.0.1 | DOM environment |
| Admin-panel | (all) | — | Full Vite React app created |
| Root (dev) | @playwright/test | 1.65.2 | E2E testing |

## Commands executed (summary)

- File listings, reads, size checks across all project directories
- `npm install` in Backend (5 new deps), User-site (2 new deps + 4 dev), Admin-panel (all deps), root (1 dev)
- `npm run build` in User-site and Admin-panel (both succeed, dist removed)
- `npx vitest run` in Backend (3/3 pass) and User-site (2/2 pass)
- Manual fetch tests: health 200, 404 envelope, sanitizer 400
- `git init`, `git add -A`, `git status` (verified no secrets), `git commit`

## Test results (actually executed)

| Test | Result |
|---|---|
| Backend: GET /api/health → 200 success envelope | **Pass** |
| Backend: GET /api/nonexistent → 404 NOT_FOUND | **Pass** |
| Backend: NoSQL injection ($gt in query) → 400 INVALID_INPUT | **Pass** |
| User-site: Home route renders | **Pass** |
| User-site: Unknown route renders 404 | **Pass** |
| User-site: `npm run build` succeeds | **Pass** |
| Admin-panel: `npm run build` succeeds | **Pass** |

## Database schema changes

None implemented. The design is in DATABASE_SCHEMA.md.

## API changes

`GET /api/health` now returns `{ success: true, data: { status, env, timestamp } }` (was `{ success, message, status }`). The root `GET /` is removed (the response envelope replaces it; `/api/health` is the canonical check).

## Known issues

- No admin screenshots supplied (unchanged from Phase 1).
- All reference data issues from Phase 1 remain (placeholder names/prices, duplicate photos, unreferenced files, hardcoded counts).
- E2E smoke tests are written but not executed (require running MongoDB + Backend + User-site).
- `express-mongo-sanitize` is installed but the custom `sanitize.js` middleware is used instead (the package is available as a fallback if Express 5 compatibility issues arise).

## Decisions resolved

| # | Decision | Resolution |
|---|---|---|
| D2 | Project root | Confirmed: `D:\Project\blumaq-diamonds`, reference at `blumaq-store/` |
| D3 | Stray placeholder deletion | Approved and executed |
| D4 | Git init | Initialized, initial commit made |
| D5 | MongoDB | Config supports both local replica set and Atlas (URI from .env) |

## Pending business decisions

| # | Decision | Blocks |
|---|---|---|
| D1 | Supply admin panel screenshots (→ `Reference/Admin-Screenshots/`) | Phase 9+ |
| D6 | All pricing questions (PRICING_ENGINE.md §3, 17 items) | Phase 12 |
| D7 | Dashboard "Total Sale" = order count or revenue? | Phase 10 |
| D8 | Meaning of "Bulk Product" | Phase 11 |
| D9 | Meaning of "Date" in Product In Wishlist | Phase 16 |
| D10 | Order status list and "order verification" workflow | Phase 17/19 |
| D11 | Payment methods | Phase 17 |
| D12 | Customer login method | Phase 15 |
| D13 | Banner type ↔ homepage section mapping | Phase 13 |
| D14 | "Latest Product / Deal of the day" section | Phase 13 |
| D15 | Collections: tags vs. separate entity | Phase 8/13 |
| D16 | Backends for reference-only features | Phases 8/16/17 |
| D17 | Compare-at/MRP values | Phase 8 |
| D18 | Verified product data source | Phase 5/22 |
| D19 | Authorized legacy MySQL export | Phase 22 |
| D20 | Approved policy texts | Phase 14 |
| D21 | Marketing claims confirmation | Launch |
| D22 | Loading GIF asset | Phase 19 |

## Next implementation task

**Phase 3: MongoDB foundation** — connect to MongoDB (replica set), implement base Mongoose schemas with indexes and validation, write connectivity and schema tests.
