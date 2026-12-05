# CLAUDE.md — Blumaq Diamonds (permanent project instructions)

## Before changing any code — every session

1. Read `docs/PROGRESS.md` (current phase, decisions, next task).
2. Read `docs/MASTER_SPECIFICATION.md`, then the docs for the area you will touch:
   `UI_REFERENCE.md` (customer UI) · `ADMIN_SCREENSHOT_MAP.md` (admin UI) · `DATABASE_SCHEMA.md` · `API_DOCUMENTATION.md` · `PERMISSION_MATRIX.md` · `GRIDFS_ASSET_ARCHITECTURE.md` · `PRICING_ENGINE.md` · `MIGRATION_PLAN.md` · `SECURITY_REQUIREMENTS.md` · `TEST_PLAN.md` · `DEVELOPMENT_PLAN.md`.
3. The full original requirement text is `phase-1.md`. It is authoritative.
4. Work on **one phase only** (phases may have subtasks A–G). Do not start the next phase until the user approves the current one.

## What this project is

A technology migration (not a redesign) of the static store in `blumaq-store/` into:
- `User-site/`: React + Vite customer site, **pixel-identical** to `blumaq-store/` (reuse `store.css` and class names).
- `Admin-panel/`: React + Vite admin, replicating the supplied admin screenshots (`Reference/Admin-Screenshots/`, **not yet supplied**).
- `Backend/`: Node + Express + MongoDB (Mongoose) with all business media in **GridFS**. One backend, one database.

Ports: User-site 5173, Admin-panel 5174, Backend 5000 (configurable). Windows: use `npm.cmd` if PowerShell blocks `npm`.

## Hard rules

- **Never modify** `blumaq-store/`, admin screenshots, or `phase-1.md`.
- No redesigns, generic templates, new homepage sections or extra sidebar menus without approval.
- No hardcoded catalogue, counts, prices or business content in the frontends.
- **Pricing:** the backend is the only price authority. Never trust client prices. Never guess the jewellery formula (open questions are in `PRICING_ENGINE.md`). Money is stored as integer paise; rates are Decimal128.
- Placeholder products/prices (all except 22NP3276) stay `draft` / `pending` and can never be checked out.
- Media goes to GridFS only (no Cloudinary, S3 or Firebase). Never store base64 in documents.
- Security first: deny-by-default RBAC, separate staff and customer auth, HttpOnly cookies, CSRF, Zod validation, sanitized rich text, plain-text enquiries, encrypted integration secrets, no secrets in logs, code or docs. Never read or print `.env` contents.
- Never copy credentials, personal data or other businesses' policy text from screenshots. Use synthetic seed data.
- Never connect to the live/legacy database or modify the live website. Never deploy without approval.
- Do not install insecure or unmaintained packages (e.g. CKEditor 4). Check existing `package.json` before installing.
- Do not claim a test passed unless it was executed. Do not call a page done unless it has UI, actions, backend, persistence, validation, error handling, authorization and tests.
- Proposed layouts (no screenshot or HTML reference) must be labelled "proposed", never "exact replica".

## Customer UI conversion rules

- Convert HTML → JSX, keeping structure, classes and inline styles. Import the original `store.css` unchanged.
- Keep the reference's inline SVG icons (the `IC` set in `store.js`). Do not swap them for lucide.
- Replace DOM manipulation with state, hooks and handlers. GSAP: use `gsap.context()` in `useLayoutEffect` and `revert()` on unmount. Use a single Lenis instance and call `ScrollTrigger.refresh()` after data and route changes.
- Preserve URLs (redirect `*.html` and query keys `cat, price, metal, tag, q, code`).
- Compare against `docs/baselines/customer/` using the capture conventions in `scripts/audit/capture-baselines.cjs`.

## End of every phase (spec §47)

Report: completed functionality, created and modified files, installed packages, executed commands, **actual** test results, remaining errors, unresolved decisions. Update `docs/PROGRESS.md` and any affected design docs, give testing instructions, then **stop**.

## Useful scripts

- `node scripts/audit/generate-inventory.cjs`: regenerates `docs/inventory/*` from the reference.
- `node scripts/audit/capture-baselines.cjs`: re-captures original-site baselines (needs playwright-core + Chrome).
