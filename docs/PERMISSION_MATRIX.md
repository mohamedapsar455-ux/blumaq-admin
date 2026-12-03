# Permission Matrix — DESIGN

> Status: designed in Phase 1, to be implemented in Phase 9 (enforcement) and Phase 18 (role UI).

## Model

- **Deny by default.** Every admin route declares `requirePermission('<module>.<action>')`. A route without a declaration fails at startup (a guard test enforces this).
- The role form shows 8 **modules** (spec §28). Each module expands to a fixed set of fine-grained **permissions**. Ticking a module grants all of its permissions. Finer per-action editing is a proposed extension and is not shown in the reference form.
- `isSuperAdmin` bypasses checks, except where re-authentication is required. It can only be set by `Backend/scripts/create-super-admin.js` or by another super admin.
- **No self-escalation:** a staff member cannot edit their own role, cannot assign a role holding permissions they lack, and cannot create or modify super admins.
- Permissions are resolved on every request from the role document (cached ≤ 30 s and invalidated on role change). Role changes therefore apply without re-login. Deactivating an employee or role bumps `tokenVersion`, which revokes active sessions.
- The frontend hides sidebar items for missing permissions, guards routes with a 403 page, and hides action buttons. The backend is the source of truth.
- Customers have no staff permissions. Customer tokens are rejected by all `/api/admin` routes.

## Module → permissions

| Module (role form) | Sidebar items | Permissions |
|---|---|---|
| Dashboard | Dashboard | `dashboard.view` |
| Order Management | Orders › All | `order.view`, `order.update_status`, `order.update_shipment`, `order.invoice`, `order.export` |
| Product Management | Category Setup, InHouse Products (Products, Bulk Product, Product Enquiry), Blog Category, Blog, Wishlisted Products, Coupon, Enquiry | `category.view/create/update/delete`, `product.view/create/update/archive/export/import`, `pricing.view/update`, `bulk.view/create/update/delete`, `enquiry.view/resolve`, `blog.view/create/update/delete/publish`, `wishlist.view/export`, `coupon.view/create/update/delete`, `asset.upload/update/delete` |
| Promotion Management | Banners, Latest Product, Announcement | `banner.view/create/update/delete/publish`, `promotion.deal_manage`, `promotion.announcement`, `promotion.home_sections`, `asset.upload` |
| Help & Support Section | *(no confirmed sidebar items)* | `support.view` (reserved; no screens until confirmed) |
| Reports & Analytics | *(no confirmed sidebar items)* | `reports.view` (reserved; dashboard export later) |
| User Management | Customers › Customer List; Employees › Employee Role Setup, Employees | `customer.view/update_status/export`, `role.view/create/update/delete/export`, `employee.view/create/update/update_status` |
| System Settings | Business Setup, 3rd party, Pages & Media (Pages, Social Media Links), System Setup | `settings.business`, `settings.maintenance`, `settings.integrations` (non-secret fields), `page.view/update/publish`, `social.manage`, `system.sitemap`, `system.analytics`, `system.currency`, `system.language`, `system.environment_view` |

## Super-admin-only actions (even with System Settings)

| Action | Extra requirement |
|---|---|
| View or replace integration **secrets** (SMS keys, SMTP password, Razorpay secret, OAuth secrets) | super admin + recent auth (≤ 10 min) |
| Clean Database execute | super admin + recent auth + dry-run token + typed confirmation + audit log |
| Create, deactivate or modify super admins | super admin |
| Audit log access | super admin |
| Payment method live-mode switch | super admin + recent auth |

## Sensitive data access

| Data | Who |
|---|---|
| Customer email/phone/address | `customer.view` (export needs `customer.export`, which is audited) |
| Order customer details | `order.view` |
| Employee data, images (private assets) | `employee.view` |
| Password hashes | **never returned** (`select:false` + response serializer allow-list) |

## Seeded roles (proposal; inactive until approved)

| Role | Modules |
|---|---|
| Super Admin | (flag, not a role) |
| Catalogue Manager | Dashboard, Product Management, Promotion Management |
| Order Manager | Dashboard, Order Management |
| Content Editor | Promotion Management, System Settings → pages/social only *(needs finer granularity: decision)* |
