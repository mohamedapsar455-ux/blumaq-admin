# Database Schema (MongoDB + Mongoose) — DESIGN

> Status: **designed in Phase 1, implemented in Phase 2B and extended for Custom Jewellery in Phase 2.** All 37 Mongoose models are in `Backend/src/models/`. Update this file whenever a schema changes.
> Conventions: all collections use `timestamps: true` (`createdAt`, `updatedAt`); money is stored as **integer paise** (`Number`, safe-integer validated) or `Decimal128` for rates (see §Money); soft delete uses `archivedAt: Date|null` + `archivedBy`; every importable record has `legacyId` (MySQL) and/or `sourceRef` (static site) for idempotent migration.

## Serverless connection lifecycle

- Each warm Vercel runtime reuses one in-flight Mongoose connection promise and one initialized Express handler. Failed initialization clears the promise so a later request can retry.
- The MongoDB pool is bounded per runtime: `maxPoolSize: 5`, `minPoolSize: 0`, `maxConnecting: 2`, `maxIdleTimeMS: 60000`, `serverSelectionTimeoutMS: 10000`, and `waitQueueTimeoutMS: 10000`.
- These limits are **per runtime and per replica-set member**, not a global cap. Vercel scaling or multiple active backend deployments can still multiply total Atlas connections.
- GridFS uses `mongoose.connection.db`; its bucket object is reused for that database and does not create another MongoDB client.
- Connection lifecycle logs include only event/error type metadata. Connection URIs, credentials, hosts, and raw driver errors are not logged.

## Money and units

- Monetary amounts are stored as **integer paise** (₹1 = 100). This avoids floating-point drift and is easy to sum. Display formatting depends on `business_settings.currencyPosition` and `decimalDigits`.
- Per-unit rates (gold ₹/g, diamond ₹/ct) use `Decimal128` and are converted with a decimal library (e.g. `decimal.js`) in the pricing service only.
- Weights: gold in **grams** (Decimal128, 3 dp). Diamond in **carats** (Decimal128, 3 dp). The UI may accept **cents** (1 ct = 100 cents) and must convert explicitly. Field names always carry the unit (`goldWeightG`, `diamondWeightCt`).

## Collections

### staff (Super Admin + employees, unified)
| Field | Type | Notes |
|---|---|---|
| name | String req | |
| email | String req, lowercase | **unique index** |
| phone | String | E.164 |
| passwordHash | String req, `select:false` | argon2id or bcrypt(12) |
| role | ObjectId→roles | required unless `isSuperAdmin` |
| isSuperAdmin | Boolean | only settable by script or another super admin |
| image | ObjectId→assets | private visibility |
| status | enum active/inactive | inactive ⇒ sessions revoked |
| mustChangePassword | Boolean | first-login setup |
| tokenVersion | Number | incremented to revoke all sessions |
| lastLoginAt, passwordChangedAt | Date | |
| legacyId | String sparse | |

### roles
`name` (unique, case-insensitive collation), `modules: [enum dashboard, order_management, product_management, promotion_management, help_support, reports_analytics, user_management, system_settings, custom_jewellery_management]`, `permissions: [String]` (fine-grained, e.g. `product.update`; see PERMISSION_MATRIX.md), `status`, `createdBy`, `isSystem` (cannot delete). Index `{name:1}` unique.

### users (customers)
`name`, `email` (unique, sparse, lowercase), `phone` (unique sparse), `passwordHash` (select:false, optional when OTP-only), `emailVerifiedAt`, `phoneVerifiedAt`, `avatar`→assets(private), `status` active/blocked/deleted, `addresses: [{label, name, phone, line1, line2, city, state, pincode, country, isDefault}]` (embedded, max 10), `tokenVersion`, `marketingConsent {whatsapp, email, push, at}`, `legacyId`.

### categories
| Field | Notes |
|---|---|
| name, slug (unique) | slug from static ids: rings, earrings, jhumkas, necklaces, pendants, bangles, bracelets, nosepins |
| logo → assets | admin "Category Logo" 1:1 |
| thumbImage, bannerImage, homeImage, lifestyleImage → assets | from CATS.thumb, CATS.img, bento image, BQ.LIFE |
| reelVideo → assets | PDP last gallery slide (per-category map in store.js) |
| homeTileSize | enum normal/big/tall (bento) |
| showOnHome | Boolean ("Home Category Status") |
| displayOrder | Number |
| status | active/inactive; `archivedAt` |
| sizeOptions | [String] (rings 8–22, bangles 2.2–2.8, bracelets 6.5–7.5 in) |
| seo {title, description, image} | |
| stats (cached) {productCount, minPricePaise} | recomputed on product change; never trusted for checkout |
Indexes: `{slug:1}` unique, `{status:1, displayOrder:1}`, `{showOnHome:1}`.

### brands
`name`, `slug` unique, `status`. ("Brand dropdown" on product form; a single default "Blumaq" brand until told otherwise.)

### products
| Group | Fields |
|---|---|
| Identity | `sku` (unique; static `c`), `slug` (unique), `name`, `descriptionHtml` (sanitized), `shortDescription`, `category`→categories (indexed), `brand`→brands, `tags: [Bestseller, New, Bridal, Signature, Gift, For Him]`, `isBridal`, `metalLabel` ("18K Yellow Gold"), `metalColour` enum yellow/rose/white |
| Gold detail | `goldKarat` (14/18/22/24), `goldWeightG`, `goldRatePerG` (override, nullable → central rate), `goldPricePaise` (computed snapshot), `totalGramWeight` (meaning TBC) |
| Diamond detail | `diamondCarat`?, `diamondRatePerCt` (stored per carat; UI "1 Diamond Cent Price" converted ×100), `diamondWeightCt`, `diamondPricePaise` (computed), `diamondPcs`, `clarity`, `color` |
| Additional | `metalPurity`, `vaCharges {type: flat/percent, value}`, `huidChargesPaise`, `certificationChargesPaise`, `netWeightG`, `extraCharges: [{label, amountPaise, approved}]` |
| Commercial | `taxPercent`, `discount {type: flat/percentage, value}`, `minOrderQty` (default 1), `shippingCostPaise`, `shippingMultiplyQty` |
| Pricing | `pricingMode` enum computed/override, `priceOverridePaise`, `compareAtPaise` (nullable, must be approved — **not** the ×1.12 invention), `pricePaise` (cached computed public price), `priceComputedAt` |
| Options | `purityOptions: [{karat, enabled}]`, `diamondQualityOptions: [GH-SI, EF-VVS]`, `metalColourOptions`, `sizeOptions` (falls back to category) |
| Media | `images: [{asset→assets, order, alt}]`, `thumbnail`→assets, `youtubeUrl` (validated youtube.com/youtu.be), `videoAsset`→assets |
| SEO | `metaTitle`, `metaDescription`, `metaImage`→assets |
| Status | `status` enum draft/published/archived, `isActive` (Active Status toggle), `verification` enum pending/verified (catalogue data), `priceVerification` enum pending/verified, `stock {mode: made_to_order/tracked, qty}`, `availableInStore` (for "Designs in store", pending decision), `publishedAt` |
| Provenance | `sourceRef` (e.g. `static:data.js#BD-R01`), `legacyId` |
**Public visibility rule:** `status=published AND isActive AND archivedAt=null AND category.status=active`. **Checkout rule:** also `priceVerification=verified`.
Indexes: `{sku:1}` unique, `{slug:1}` unique, `{category:1,status:1,isActive:1}`, `{tags:1}`, `{pricePaise:1}`, text index `{name:'text', sku:'text', metalLabel:'text', tags:'text'}` (weights name 10, sku 8).

### bulk_products
**Model deferred.** The business meaning of "Bulk Product" is unknown (see PROGRESS → decisions). Columns from the spec: `name`, `productType`, `purchasePricePaise`, `sellingPricePaise`, `isActive`. Kept separate from `products` and from CSV import.

### assets (metadata; binaries in GridFS bucket `media`)
| Field | Notes |
|---|---|
| fileId | ObjectId of `media.files` (unique) |
| filename, originalFilename | sanitized / original |
| mimeType, size, width, height, durationSec | |
| assetType | enum product_image, product_thumbnail, category_image, banner, collection, lifestyle, promo, blog, employee, customer_avatar, seo, logo_header, logo_footer, favicon, loading_gif, app_logo, video, video_thumbnail, decorative, other |
| variants: [{name: s/m/l/original, fileId, width, height, size, format}] | responsive variants (static -s 560 / -l 1300 imported as variants of one asset) |
| originalPath | e.g. `assets/p/BD-R01-1-l.webp` (migration mapping) |
| alt | |
| checksum | sha256, **index** `{checksum:1}` (duplicate detection, not unique — identical files may legitimately be referenced under two paths; dedupe stores one binary) |
| visibility | public / private |
| status | active / unmapped / pending_delete |
| usage: [{model, docId, field}] | maintained by services; deletion blocked when non-empty |
| uploadedBy | staff id or `migration` |
GridFS: bucket `media` → `media.files` / `media.chunks` (default 255 KB chunks). `media.files.metadata = {assetId, checksum, contentType, variant}`.

### orders
`orderNo` (unique, human: `BQ` + yymm + sequence), `user`→users (nullable for guest), `customerSnapshot {name, email, phone}`, `shippingAddress`, `billingAddress`, `storePickup`, `items: [{product, sku, name, image(assetId), purity, colour, diamondQuality, size, qty, unitPricePaise, priceBreakdown{gold, diamond, va, huid, cert, extras}, discountPaise, taxPercent, taxPaise, shippingPaise, lineTotalPaise}]` (immutable snapshot), `coupon {code, discountPaise}`, `giftMessage {to, message, from}`, `totals {subtotal, discount, tax, shipping, grandTotal}` (paise), `currency` ('INR'), `paymentMethod`, `paymentStatus` enum pending/paid/failed/refunded/partially_refunded, `status` enum **pending/confirmed/processing/out_for_delivery?/delivered/cancelled/returned** (final list TBC; dashboard needs pending, confirmed, processing, delivered), `statusHistory: [{status, at, by, note}]`, `shipment {carrier, trackingNo, trackingUrl, shippedAt, deliveredAt}`, `invoice {number, assetId, issuedAt}`, `idempotencyKey` (unique sparse), `legacyId`.
Indexes: `{orderNo:1}` unique, `{createdAt:-1}`, `{user:1, createdAt:-1}`, `{status:1}`, `{paymentStatus:1}`.

### payments
`order`, `provider` (razorpay/cod/…), `providerOrderId`, `providerPaymentId` (unique sparse), `amountPaise`, `status`, `signatureVerified`, `webhookEvents: [{id (unique), type, receivedAt}]`, `raw` (redacted). Index `{provider:1, providerPaymentId:1}` unique sparse.

### custom_order_settings (singleton)
Four versioned sections (`banner`, `form`, `options`, `guide`) hold scheduled homepage slides, editable popup text/field and step configuration, selectable product options, upload/budget/advance policy, and guide chart asset references. The public settings API filters disabled and out-of-window slides. First read seeds defaults with `$setOnInsert`, which does not overwrite administrator changes. Monetary limits use integer paise. Budget and advance are disabled until approved amounts are configured; guide is disabled until chart assets exist.

### custom_orders / custom_order_sequences
`custom_orders` stores a unique immutable `BQ-CUST-YYYY-NNNN` reference, settings version, customer details, selection and label snapshots, private design Asset IDs, integer-paise budget/advance snapshots, verified-only payment state, order status/history, admin notes, and draft expiry. Admin design-media streaming and order APIs are not mounted in Phase 2. `custom_order_sequences` atomically allocates a yearly reference counter; the custom order unique index remains the final duplicate guard.

### carts
`user` (unique sparse) or `guestId` (unique sparse), `items: [{product, purity, colour, diamondQuality, size, qty, addedAt}]` (**no prices stored**), `coupon`, `giftMessage`, `expiresAt` (TTL for guest carts).

### wishlists
`user` (unique), `items: [{product, addedAt}]`. Analytics (§21): aggregate `items.product` counts; products with zero entries are included via `$lookup` from products. Index `{'items.product':1}`.

### coupons
`code` (unique, uppercase), `title`, `discountType` flat/percentage, `value`, `minOrderPaise`, `maxDiscountPaise`, `startsAt`, `expiresAt`, `usageLimit`, `perCustomerLimit`, `usedCount`, `applicableProducts[]`, `applicableCategories[]`, `status`. Usage: `coupon_redemptions {coupon, user, order, at}` (index `{coupon:1,user:1}`). Static vouchers BLUMAQ5/FIRST2K/GIFT1K are seeded as **inactive drafts** only.

### banners
`type` enum hero, promo_duo, poster, education (4Cs), listing, campaign (final list per mapping in UI_REFERENCE §7), `image`→assets, `mobileImage`?, `smallTitle`, `bigTitle` (allows `<em>` emphasis via safe markup), `description`, `button1 {name, link}`, `button2 {name, link}`, `layout {theme: navy/teal/photo, gemImage, scatterImage, objectPosition}` (to reproduce the 3 hero slide styles), `displayOrder`, `published`, `startsAt`, `endsAt`. Index `{type:1, published:1, displayOrder:1}`.

### deal_of_day ("Latest Product")
`product`→products (**unique**), `status` active/inactive, `displayOrder`. Homepage section mapping TBC.

### homepage_sections
Key-based singleton documents: `key` (unique: promo_strip, stories, bento, trending, promo_duo, posters, promise_band, prices, gifts, recommended, usp, know_4cs, reels, store_block, seo_block), `heading`, `kicker`, `description`, `ctaText`, `ctaLink`, `rule` (e.g. `{tags:['Bestseller','New'], limit:14}`), `items` (typed array), `videos: [{video, poster, caption}]`, `enabled`, `order` (fixed to original order; reordering requires approval).

### announcements
Singleton-ish: `status` active/inactive, `backgroundColor` (#RRGGBB validated), `textColor`, `text` (plain, ≤200), `publishedAt`, `publishedBy`. History kept via `audit_logs`.

### blogs / blog_categories
blog_categories: `name` (unique), `slug`, `published`, `archivedAt`.
blogs: `title`, `slug` (unique), `category`, `description` (sanitized HTML), `briefDescription`, `image`→assets (4:1), `seo {}`, `status` draft/published, `publishedAt`, `author`. Indexes `{slug:1}` unique, `{status:1, publishedAt:-1}`.

### product_enquiries / enquiries
product_enquiries: `product` (+`productSnapshot {sku,name}`), `name`, `mobile`, `email`, `location`, `message`, `whatsappOptIn`, `status` new/in_progress/resolved, `resolvedBy`, `resolvedAt`, `ip` hash, `userAgent`.
enquiries (general/contact): `name`, `phone`, `email`, `location`, `message` (plain text), same status fields. Both rate-limited; CAPTCHA when configured.

### metal_rates
`metal` gold/silver, `karat` (24/22/18/14), `ratePerG` Decimal128, `effectiveFrom`, `setBy`, `source`. Current rate = latest `effectiveFrom ≤ now`. Index `{metal:1, karat:1, effectiveFrom:-1}`. Static BQ.RATES values seeded as **placeholder** (flagged).

### diamond_rates
`quality` (e.g. GH-SI, EF-VVS), `ratePerCt` Decimal128, `effectiveFrom`, `setBy`.

### business_settings (singleton, `key:'business'`)
maintenanceMode, company {name, phone, email, address, latitude, longitude, timeZone, country}, whatsapp, extraPhones[], business {currencyPosition left/right, forgotPasswordVia email/phone, otpVerification, emailVerification, orderVerification, copyrightText, paginationSize, decimalDigits}, branding {primaryColor '#0c1b2f', secondaryColor '#c39a5c', headerLogo, footerLogo, favicon, loadingGif, appLogo}, storeHours, footer {columns, links}, seoBlock.

### integration_configs
`provider` (unique: sms_releans, sms_twilio, sms_nexmo, sms_2factor, sms_msg91, mail_smtp, razorpay, cod, recaptcha, google_maps, fcm, login_google, login_apple, login_facebook), `category`, `active`, `mode` test/live, `publicConfig` (non-secret), `secretConfig` (**AES-256-GCM encrypted blob; key from env `CREDENTIAL_ENCRYPTION_KEY`, never in DB**), `updatedBy`. Only one SMS provider active (enforced in service).

### system_settings
sitemap {lastGeneratedAt, status, fileAssetId}, analytics {ga4Id, gtmId, metaPixelId, enabled, consentRequired}, environment display info (non-secret).

### pages (policies)
`type` unique enum terms-condition, privacy-policy, shipping-and-return, csr-policy; `contentHtml` (sanitized), `status` draft/published, `approved` Boolean (must be true to publish), `versions: [{contentHtml, savedAt, savedBy}]` (or separate `page_versions`). Index `{type:1}` unique.

### social_media_links
`name` enum youtube/facebook/instagram (+ whatsapp? TBC), `link` (https URL validated), `status`. Index `{name:1}` unique (duplicate prevention).

### currencies / languages
currencies: `name`, `code` (unique), `symbol`, `exchangeRate` (Decimal128, no invented values; INR=1), `isDefault`, `status`.
languages: `name`, `code` (unique), `direction` ltr/rtl, `isDefault`, `status`. Default English.

### sessions
`subjectType` staff/user, `subject`, `refreshTokenHash`, `userAgent`, `ipHash`, `createdAt`, `expiresAt` (TTL index), `revokedAt`.

### otps
`purpose`, `target` (phone/email hash), `codeHash`, `attempts`, `resendCount`, `expiresAt` (TTL). (Not in the spec's suggested list, but needed by §32.)

### audit_logs
`actor {type, id, name}`, `action`, `entity`, `entityId`, `diff` (redacted), `ip`, `at`. Index `{entity:1, entityId:1, at:-1}`, `{at:-1}`.

### migration_map
`source` (static/mysql), `sourceKey` (e.g. `assets/p/BD-R01-1-l.webp`, `product:BD-R01`, `mysql:products:123`), `targetModel`, `targetId`, `checksum`, `runId`. Index `{source:1, sourceKey:1}` unique (idempotency backbone).

## Relationships (summary)

```
categories 1─* products *─1 brands
products 1─* assets (images, thumbnail, meta image)   assets 1─1 GridFS file (+ variants)
users 1─1 carts, 1─1 wishlists, 1─* orders, 1─* product_enquiries
orders *─1 coupons (snapshot) ; orders 1─* payments
roles 1─* staff ; staff 1─* audit_logs
deal_of_day *─1 products ; banners/homepage_sections/business_settings/blogs ─* assets
```

## Index checklist (spec §39)

SKU ✓ · product slug ✓ · category slug ✓ · product category ✓ · product status ✓ · product search (text) ✓ · customer email ✓ · staff email ✓ · order ID ✓ · order date ✓ · coupon code ✓ · role name ✓ · page type ✓ · asset checksum ✓.
