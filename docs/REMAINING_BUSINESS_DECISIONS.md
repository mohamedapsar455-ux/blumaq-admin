# Remaining business decisions

This list records decisions that block business behavior. Options below are proposals for review, not implemented rules. Safe validation, draft editing, auditability, and test infrastructure can continue independently.

## Product option defaults

- **Feature:** Cart acceptance of purity, metal colour, diamond quality, or size when the product has no corresponding configured option list.
- **Missing decision:** Whether an empty `purityOptions`, `metalColourOptions`, `diamondQualityOptions`, and product/category `sizeOptions` means the option is unavailable, uses a documented legacy default, or allows a customer-entered value.
- **Relevant fields:** Product `goldKarat`, `metalColour`, `clarity`, `color`, `purityOptions`, `metalColourOptions`, `diamondQualityOptions`, `sizeOptions`; Category `sizeOptions`.
- **Proposed options:** Fail closed for unconfigured selections; or define explicit legacy defaults that match the customer UI and record that these selections do not imply a recalculated price.
- **Example inputs required:** One product per jewellery type with missing option arrays, the allowed selections shown to customers, and whether category sizes may override product sizes.
- **Blocked:** Confirming unsupported cart variants and displaying a configuration-independent option set as authoritative.
- **Can continue independently:** Validate all selections when explicit product/category options exist, and preserve the selected option in the cart without calculating a price.

## Pricing and product publication

- **Feature:** Customer-visible product price and publication.
- **Missing decision:** Which metal/stone rates, weights, making charges, taxes, and rounding rules produce the displayed price; which approval publishes imported or edited products.
- **Relevant fields:** Product price, metal type/weight, stone data, status, visibility; GoldRate and DiamondRate values and effective dates.
- **Proposed options:** Keep a reviewed fixed price per SKU; or approve a documented formula with inputs, currency precision, effective-time behavior, and rounding. Require an explicit authorized publish action for drafts.
- **Example inputs required:** One product with metal/stone weights, rate sources, all charges, tax treatment, currency, expected final price; roles allowed to publish and whether scheduled publication is needed.
- **Blocked:** Automated price calculation and any automatic promotion of migrated drafts to customer-visible listings.
- **Can continue independently:** Rate CRUD, draft editing, validation, media, audit logs, and displaying only explicitly approved prices.

## Coupon activation and redemption

- **Feature:** Coupon eligibility, activation, and discount application.
- **Missing decision:** Discount type/formula, eligible products/categories, stacking, minimums, usage limits, time zone, customer limits, and whether activation alone makes it redeemable.
- **Relevant fields:** Coupon status, code, validity dates, discount fields, product/category references, usage counters/limits.
- **Proposed options:** Percentage or fixed amount with explicit currency and caps; exclusive coupons by default; explicit active state plus valid time window; atomic usage reservation at order creation.
- **Example inputs required:** Coupon fields and expected discount for a sample cart, boundary dates, stacking example, and concurrent redemption expectation.
- **Blocked:** Customer-side application/redemption and interpreting an activation as a financial discount.
- **Can continue independently:** Admin draft CRUD, validation, search, and status display.

## Checkout and order creation

- **Feature:** Cart-to-order conversion.
- **Missing decision:** Price-lock point, inventory reservation/decrement policy, address coverage, shipping/tax calculation, cancellation and expiry behavior.
- **Relevant fields:** Cart items and quantities, customer address fields, product availability, Order line items/status/address/price snapshots, idempotency key.
- **Proposed options:** Validate address and cart server-side; accept only server-verified and explicitly approved product prices; snapshot item names/SKUs/prices/quantity and address at order creation; make creation idempotent per customer and key; reserve stock only under an approved policy.
- **Example inputs required:** Required address fields and supported regions, stock policy, price validity duration, duplicate-submit behavior, and a sample cart with expected order snapshot.
- **Blocked:** Creating payable or confirmed orders, collecting money, and promising inventory/shipping.
- **Can continue independently:** Address/cart validation, ownership checks, order history access controls, immutable snapshots, idempotency plumbing, and rejection of unverified prices.

## Order status transitions

- **Feature:** Staff and customer order lifecycle.
- **Missing decision:** Allowed transition graph, who may transition, whether transitions require evidence, and cancellation/refund effects.
- **Relevant fields:** Order status, timestamps, actor/audit history, payment and fulfillment references.
- **Proposed options:** Define an explicit transition matrix with role checks and append-only actor/time/reason history; disallow edits to historical line snapshots.
- **Example inputs required:** State diagram, allowed role per edge, cancellation/refund rules, and required carrier/payment evidence.
- **Blocked:** Marking orders paid, confirmed, dispatched, delivered, cancelled, or refunded without approved transition rules.
- **Can continue independently:** Read-only order management, ownership-scoped history, validation, and audit scaffolding.

## Payment

- **Feature:** Payment initiation, confirmation, refunds, and reconciliation.
- **Missing decision:** Provider, supported methods/currencies, authoritative confirmation mechanism, refund rules, and reconciliation ownership.
- **Relevant fields:** Order payment state/reference, provider identifiers, webhook/audit fields.
- **Proposed options:** Integrate an approved provider; treat only verified server-to-server provider events as payment evidence; keep secrets in deployment secret storage and redact them from logs.
- **Example inputs required:** Provider/account, sandbox credentials through an approved secret channel, currencies/methods, webhook verification method, refund and settlement procedures.
- **Blocked:** Real payment, simulated payment success, paid status, and refunds.
- **Can continue independently:** Provider-neutral interfaces and synthetic tests that cannot mark real orders paid.

## Shipping, tax, and external integrations

- **Feature:** Shipping/tax quotes and supported provider configuration (analytics, email, storage, shipping, tax, payment).
- **Missing decision:** Providers, jurisdictions, rates, consent requirements, event schemas, retention, retry behavior, and credential ownership.
- **Relevant fields:** Business/integration settings, customer consent, address, order totals, provider references.
- **Proposed options:** Per-provider allowlisted settings with secret values held outside the database; explicit consent gates for customer tracking; server-side verified quotes and callbacks.
- **Example inputs required:** Provider names/environments, enabled regions and services, tax registrations/rules, consent wording, event/retention policy, and secret provisioning method.
- **Blocked:** Live calls, computed shipping/tax, customer tracking injection, and any workflow dependent on provider results.
- **Can continue independently:** Non-secret configuration validation, connection status UI, mock adapters, and audit-safe scaffolding.

## Publication of editorial content and promotions

- **Feature:** Blog, policy, banner, and promotion publication/scheduling.
- **Missing decision:** Approval roles, publication time zone, scheduling semantics, revision/rollback policy, and customer-visible placement rules.
- **Relevant fields:** Draft/status, publishAt/unpublishAt, slug, revision/author fields where present.
- **Proposed options:** Draft by default; explicit publish permission; schedule using a named time zone; preserve prior revisions and record actor/time.
- **Example inputs required:** Role matrix, schedule time zone, publication lifecycle, rollback expectations, and banner placement/priority rules.
- **Blocked:** Automatic publishing, scheduling, or exposing draft content to customers.
- **Can continue independently:** Draft CRUD, previews restricted to authorized staff, validation, and search.
