# Development Plan (Revised — 7 Phases)

> **Stop at the end of every phase and wait for approval** (spec §47). Each phase ends with the §47 report, and PROGRESS.md is updated. Phases may have subtasks (A–G) that run sequentially within the phase.

## Ports and environment

| App | Port | Env |
|---|---|---|
| User-site | 5173 | `VITE_API_BASE_URL=http://localhost:5000/api` |
| Admin-panel | 5174 | `VITE_API_BASE_URL=http://localhost:5000/api` |
| Backend | 5000 | `PORT, NODE_ENV, MONGODB_URI, JWT_STAFF_SECRET, JWT_CUSTOMER_SECRET, REFRESH_TOKEN_SECRET, CSRF_SECRET, CREDENTIAL_ENCRYPTION_KEY, USER_SITE_URL, ADMIN_PANEL_URL, DEV_PREVIEW_DRAFTS, UPLOAD_MAX_IMAGE_MB, UPLOAD_MAX_VIDEO_MB, RAZORPAY_* (placeholders), SMTP_* (placeholders)` |

Windows: use `npm.cmd` from PowerShell when the execution policy blocks `npm.ps1`. Commands are documented for both CMD and PowerShell in the README.

MongoDB: local MongoDB 7+/8 **as a single-node replica set** (transactions need it), or Atlas. The connection URI is configured via `MONGODB_URI` in `Backend/.env`.

## Phases

| # | Phase | Subtasks | Status |
|---|---|---|---|
| 1 | Project Audit | Audit, inventories, baselines, all design docs | ✅ Done |
| 2 | Backend Foundation | **A** Project foundation · **B** MongoDB foundation · **C** GridFS asset storage · **D** Data & asset migration · **E** REST APIs · **F** Testing · **G** Documentation | ✅ Done (2A–2G) |
| 3 | Customer UI Conversion | Static React pages matching reference HTML, all 7 pages + shared chrome, modals, motion lifecycle; visual diff against baselines | ✅ Done (3A–3G) |
| 4 | Dynamic Customer Website | Wire APIs, GridFS images, homepage content; remove data.js dependency; visual re-verify | ⏳ Pending |
| 5 | Admin Panel | All admin features: layout, auth, RBAC, dashboard, CRUD for all modules, pricing engine, promotions, content, customers, shopping, checkout, orders, enquiries, employees, business setup, integrations, system setup | ⏳ Pending (blocked on admin screenshots) |
| 6 | QA & Integration | Full visual/functional/API/security/build verification, legacy migration (if authorized), final fixes | ⏳ Pending |
| 7 | Deployment | Staging, Atlas, hosting, domains, SSL, backups, rollback | ⏳ Pending |

## Phase 2 subtask detail

| Sub | Name | Key deliverables | Depends on |
|---|---|---|---|
| 2A | Project Foundation | Clean placeholders, Backend structure (config, middleware, logging, health), User-site (gsap, lenis, store.css), Admin-panel (Vite app), env examples, README, Playwright + Vitest, git init | ✅ Done |
| 2B | MongoDB Foundation | 34 Mongoose models, all indexes, validation, connectivity test, mongodb-memory-server | ✅ Done |
| 2C | GridFS Asset Storage | Upload pipeline, sharp variant generation (s/m/l webp), streaming, checksum dedup, secure deletion | ✅ Done |
| 2D | Data & Asset Migration | 123 products, 8 categories, 264 unique media files, banners/logos/videos, rates, settings, MigrationMap idempotency | ✅ Done |
| 2E | REST APIs | Products, categories, homepage, settings, assets, admin auth (JWT HttpOnly), protected CRUD, Zod validation | ✅ Done |
| 2F | Testing | 81 tests across 5 files: health, schemas, gridfs, migration, api — all passing | ✅ Done |
| 2G | Documentation | PROGRESS.md updated, DEVELOPMENT_PLAN.md updated, Phase 3 handover | ✅ Done |

## Notes

- Phases 2–4 (backend + customer side) can proceed without admin screenshots.
- Phase 5 should start only once admin screenshots arrive; otherwise the admin would be built from the text spec alone and would need rework.
- The original 24-phase plan from Phase 1 was consolidated into this 7-phase plan on 2026-12-03 at the user's direction.

## Definition of done (every phase)

Code + tests executed and passing (with output recorded), docs updated (PROGRESS, plus the schema/API docs if changed), §47 report delivered, then stop.
