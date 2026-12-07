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
| 3 | Exact HTML-to-React Customer Website Conversion | Seven customer pages, shared chrome, modals, motion, original media and rendered comparisons | Implementation complete. Acceptance corrections and verification in progress. |
| 4 | Exact Admin Panel Replica, Dashboard, Product Management and Jewellery Pricing Engine | Admin UI, product administration and the approved pricing engine | Pending explicit approval and reference screenshots |
| 5 | Promotions, Content, Customers, Shopping and Orders | Content administration and customer transactional workflows | Pending |
| 6 | Employees, Enquiries, Business Setup, Third-Party Integrations and System Settings | Back-office administration and integrations | Pending |
| 7 | Legacy Migration, Full Testing and Deployment | Authorized legacy migration, QA and deployment | Pending |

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

## Phase 3 acceptance follow-up

Phase 3 remains open for Atlas connectivity, visual acceptance and completion of the browser interaction matrix. Phase 4 still requires explicit approval.

## 2026-12-06 Phase 3 acceptance gate

Phase 3 remains open for the authenticated Atlas integration run and complete interaction review. Phase 4 requires explicit user approval.

## Atlas integration gate

Persistent media verification passed on Cluster0 blumaq_dev. The browser used a separate loopback, read-only Atlas preview because the main development server keeps draft preview disabled. Phase 3 closure still requires the outstanding interaction evidence and visual review. Phase 4 remains closed.

### Final acceptance checkpoint

Atlas regression completed with 98 backend passes, 93 frontend passes, 64 Playwright passes and four viewport-specific skips. The production build succeeded. The interaction matrix stands at 65 passed, 8 partial, 8 pending and 7 deferred. Phase 3 acceptance remains open for the unresolved interaction checks and visual exceptions. See the [test report](PHASE_3_TEST_REPORT.md#final-atlas-backed-regression).

## 2026-12-07 final Phase 3 gate

The interaction matrix has 81 passed and seven legitimately deferred. The desktop Home reel and Contact map visual differences have user approval. Final Atlas regression remains blocked before authentication and credential rotation remains unconfirmed. Phase 3 stays open pending those confirmations. Phase 4 requires explicit approval. [Atlas replay commands](PHASE_3_HANDOVER.md#final-closure-and-local-atlas-verification)

## Post-rotation acceptance gate

Read-only Cluster0 `blumaq_dev` verification passed after the owner restored connectivity. The owner reported rotating the application authentication and encryption keys. The replacement Atlas password was later exposed in a screenshot. Phase 3 remains open pending owner confirmation of a secure replacement. Phase 4 requires explicit approval. [Current verification record](phase3-verification.json)
