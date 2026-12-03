# Master Specification — Blumaq Diamonds MERN Platform

> **Verbatim source:** [`phase-1.md`](../phase-1.md) at the project root (51 sections, 3,525 lines). It remains the authoritative requirement text.
> This file consolidates it, records how each requirement maps to the design docs, and lists the **interpretations and adjustments** made after auditing the real project. If this file and `phase-1.md` disagree, `phase-1.md` wins unless an adjustment below has been approved.

## 1. Goal

Migrate the existing static Blumaq Diamonds store (`blumaq-store/`) to a dynamic jewellery e-commerce platform. **This is a technology migration, not a redesign.**

- **User-site:** React (Vite) customer site, visually identical to the HTML site.
- **Admin-panel:** React (Vite) admin that replicates the supplied admin screenshots.
- **Backend:** Node/Express API on MongoDB, with all business media in GridFS.

## 2. Non-negotiables (spec §50, condensed)

No redesign (customer or admin) · reference files never modified · no generic templates · no replacement images · no hardcoded catalogue, counts or business content · no fake buttons · no exposed credentials · no insecure legacy dependencies (e.g. CKEditor 4) · no guessed pricing formula · no unverified policies published · no unrequested modules · no connection to the live DB · no live-site changes · one phase at a time with approval · no claims about unexecuted tests · no claim that proposed layouts are exact replicas · one backend + one MongoDB · separate React apps · media in GridFS · docs maintained every session.

Conflict priority: security/data integrity > HTML customer UI > admin screenshots > verified business rules > proposed features.

## 3. Requirement → document map

| Spec § | Topic | Design doc |
|---|---|---|
| 3, 44 | Structure, environment | §5 below, DEVELOPMENT_PLAN |
| 4 | Stack | §6 below |
| 5, 6, 9 | Customer UI preservation & audit | UI_REFERENCE |
| 5, 10–35 | Admin UI, pages | ADMIN_SCREENSHOT_MAP |
| 7 | GridFS | GRIDFS_ASSET_ARCHITECTURE |
| 8, 43 | Static & legacy migration | MIGRATION_PLAN |
| 16 | Pricing engine | PRICING_ENGINE |
| 28, 35 | RBAC | PERMISSION_MATRIX |
| 39 | Database | DATABASE_SCHEMA |
| 40, 41 | API + admin↔site sync | API_DOCUMENTATION |
| 42 | Security | SECURITY_REQUIREMENTS |
| 48 | Testing | TEST_PLAN |
| 45, 47 | Docs & phase reporting | PROGRESS, CLAUDE.md |
| 46 | Phases | DEVELOPMENT_PLAN |

## 4. Customer website scope

**Migrated pages (exact replicas):** Home, Shop, Category, Product, Search, Cart/Checkout, Contact. All shared chrome is reproduced 1:1, including the promo strip, header with live search and mega menus, footer, bottom nav, FAB, back-to-top, all 12+ modals, GSAP/ScrollTrigger/Lenis motion and reveal effects.

**New pages (proposed designs, built in the existing design system; never claimed as replicas):** Login, Register, Forgot/Reset password, Account, Addresses, Wishlist page, Order confirmation, My Orders, Order detail/tracking, Blog list/detail, Terms, Privacy, Shipping & Return, CSR Policy, Maintenance page, 404.

**Dynamic catalogue:** browse, search, sort (featured/new/price), filters (category, price bands, metal, collection; facet counts as in the reference), availability, galleries with zoom, specifications, server price, enquiries, related products, wishlist, cart. Only `published + active` products are public.

**Homepage:** every existing section becomes editable (UI_REFERENCE §7), keeping the same order, layout, dimensions and animations. No new sections without approval.

## 5. Project structure (as found → as planned)

The spec assumes `D:\Project\{Reference, User-site, Admin-panel, Backend, docs}`. **Actual root: `D:\Project\blumaq-diamonds\`** (D:\Project also holds unrelated projects `shoponzy`, `uniformkart-site`). Planned:

```
D:\Project\blumaq-diamonds\
├── blumaq-store\          ← HTML reference (left in place; read-only)
├── Reference\Admin-Screenshots\   ← to be created when screenshots are supplied
├── User-site\             ← Vite React scaffold exists (React 19, router 7, zustand 5, RHF, zod, axios, lucide)
├── Admin-panel\           ← empty placeholders (0-byte files, 35 empty page folders)
├── Backend\               ← Express 5 skeleton (app.js + server.js work); ~50 zero-byte placeholders; Prisma/Cloudinary placeholders
├── data\                  ← empty JSON placeholders ([] / {})
├── scripts\               ← 4 empty .mjs placeholders + scripts/audit/ (Phase 1 tools)
├── docs\                  ← this documentation (+ 6 earlier stub files)
├── phase-1.md, CLAUDE.md, README.md, .gitignore, next.config.ts (stray)
```

## 6. Technology stack (confirmed from spec + current packages)

| App | Stack |
|---|---|
| User-site | React 19, Vite 8, React Router 7, Axios, Zustand 5, React Hook Form 7 + Zod 4, existing `store.css`, **GSAP 3.12 + ScrollTrigger + Lenis (to add as npm deps, same versions as the reference: gsap 3.12.5, lenis 1.1.13)**. `lucide-react` is installed but **must not** replace the reference's inline SVG icons. |
| Admin-panel | React, Vite, React Router, Axios, Zustand, RHF + Zod, Lucide (or icons matching the screenshots), custom CSS, maintained rich-text editor (TipTap/Lexical, Phase 14) |
| Backend | Node 24, Express 5, MongoDB + Mongoose, GridFSBucket, streaming Multer, sharp, bcrypt/argon2, jsonwebtoken, helmet, cors, express-rate-limit, zod, cookie-parser, pino |
| Testing | Playwright, Vitest, Supertest, mongodb-memory-server |

## 7. Interpretations and adjustments (need approval where marked ⚑)

1. **Project root** is `D:\Project\blumaq-diamonds`, not `D:\Project`. The reference stays at `blumaq-store/` instead of being moved to `Reference\HTML-Website\`, because moving it would modify reference files. ⚑ confirm.
2. **Remove the stray architecture:** `Backend/prisma/*` (empty schema/seed + empty migrations folder), `Backend/src/config/cloudinary.js`, root `next.config.ts` (Next.js is not in the stack), plus the generic empty controllers, routes and pages that are not in the spec (appointments, gift cards, jewellery plans, stores, reviews, returns, …). All of them are 0-byte files. ⚑ approve deletion in Phase 2.
3. **Superseded stubs** `docs/API.md`, `DATABASE.md`, `DEPLOYMENT.md`, `DEVELOPMENT.md`, `REQUIREMENTS.md`, `UI-AUDIT.md` contain only a heading. They are replaced by the spec-named docs and can be deleted (`DEPLOYMENT.md` can be repurposed in Phase 24). ⚑
4. **README.txt mentions a Laravel admin panel.** It is superseded by this MERN specification.
5. **No admin screenshots were supplied.** Admin UI work (Phase 9+) is blocked on visual fidelity. ⚑ supply screenshots.
6. **Money stored as integer paise; diamond rates stored per carat**, with cent-based UI fields converted explicitly.
7. **Banner ratio 4:1** applies only to banner types that render at 4:1. Public hero and posters keep their original aspect ratios (spec §24 "do not distort"). ⚑
8. **No MobileMenu/hamburger exists in the reference.** Mobile navigation is the bottom nav plus the Category page. None will be added without approval.
9. **Placeholder pricing in store.js** (purity factors, ×1.12 "MRP", EF-VVS ×1.12) is **not** carried into the backend. During development the React site displays the server price. The visual layout of the purity selector and struck price is kept, with values from the server. If no compare-at price exists, the struck price is hidden. ⚑ (affects appearance)
10. **Unconfirmed reference features** with no admin module: video-call booking, newsletter, "Designs in store", pincode serviceability, Blumaq Gold Plan instalments, gift message. They are kept visually. Their backends need a decision: store them as enquiry types or settings (proposed), or leave the UI untouched and clearly non-transactional. ⚑
11. **Order statuses** (proposed): pending, confirmed, processing, out_for_delivery, delivered, cancelled, returned. The dashboard needs pending, confirmed, processing and delivered. ⚑
12. **Payment methods** in the reference (payment link, pay at store, bank transfer, instalments) differ from the spec's proposed Razorpay + COD. ⚑
13. **Dev-preview drafts:** imported placeholder products stay drafts. In non-production only, an env flag lets the site render drafts for visual comparison, and checkout always refuses them.
14. **`otps` and `migration_map` collections** are added beyond the spec's list (required by §32 and §8 idempotency).

## 8. Admin ↔ website synchronization (spec §41)

Each sync pair is implemented through backend data plus client refetch (React Query-style cache with short TTL, invalidated on focus). No frontend redeploys. Admin controls that are disconnected from a backend must not appear functional. Sync pairs: product add/edit/image/price/deactivate, category add/home status, banner publish, latest product, announcement, coupon, blog, order status, header/footer logo, favicon, business details, policies, social links, mail/SMS/payment config, maintenance mode, role change.

## 9. Acceptance definition (spec §47)

A page counts as complete only with: correct UI, working actions, backend integration, persistence, validation, error handling, authorization and tests. A page with only its UI built is not complete.
