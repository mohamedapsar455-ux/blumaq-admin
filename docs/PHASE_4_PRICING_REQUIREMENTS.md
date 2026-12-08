# Phase 4 Pricing Requirements

The backend is the price authority. Store final monetary amounts in integer paise and preserve decimal precision for rates and weights. Existing draft and pending records remain protected. The owner has supplied no new formula, rate schedule or publication approval for this phase. See [existing pricing design](PRICING_ENGINE.md) and [API plan](PHASE_4_API_MATRIX.md).

## Available inputs and model evidence

| Evidence | Fields and interpretation |
| --- | --- |
| PDF pp. 6, 8–9 | Listing displays Gold Karat, Gold Weight, Gold Price, Diamond Weight and Diamond Price. Form shows Gold Karat, Gram, Gram Price, Total Gram Weight, Diamond Carat, 1 Diamond Cent Price, Total Diamond Weight, Total Diamond Price, Metal Purity, VA, HUID Hallmark, Certification, Net Weight, Diamond Pcs, Diamond Weight, Clarity and Color. Labels and displayed values establish layout only. |
| PDF pp. 9–10 | Tax Percent, Discount, Discount Type, Minimum Order Quantity, Shipping Cost and Shipping Cost Multiply With Quantity. Page 10 shows Flat selected. [PDF map](ADMIN_SCREENSHOT_MAP.md) |
| Product | Decimal128 `goldWeightG`, `goldRatePerG`, `totalGramWeight`, `netWeightG`, `diamondCarat`, `diamondWeightCt` and `diamondRatePerCt`. Also `goldKarat`, `metalPurity`, `diamondPcs`, `clarity`, `color`, metal/quality options, component amounts, VA type/value, hallmark and certification paise, extra charges, discount type/value, taxPercent, minOrderQty and shipping fields. Current VA types are flat/percent, and discount types are flat/percentage. Model defaults, including taxPercent, are schema values without new business approval. [Product model](../Backend/src/models/Product.js) |
| Rates | `MetalRate`: metal, karat, Decimal128 ratePerG, effectiveFrom, setBy, source. `DiamondRate`: quality, Decimal128 ratePerCt, effectiveFrom, setBy. Both index rate identity with effectiveFrom descending. No current mounted rate or pricing API. [MetalRate](../Backend/src/models/MetalRate.js) · [DiamondRate](../Backend/src/models/DiamondRate.js) |
| Price and lifecycle data | `pricingMode` computed/override, pricePaise, priceOverridePaise, compareAtPaise, priceComputedAt, `verification`, `priceVerification`, `status`, `isActive` and publication/archive metadata. Product POST currently forces draft and pending; ordinary PUT requires hardening before admin use. Production storefront product filter requires published, active and non-archived. [Product routes](../Backend/src/routes/products.js) · [Visibility service](../Backend/src/services/catalogue.service.js) |

## Owner confirmations required

| Topic | Decision needed |
| --- | --- |
| Gold karat and purity | Approved karats, whether purity is display-only or affects pricing, and whether karat rates are entered independently or derived from a base rate. |
| Gold weight and rate per gram | Meaning of Gram and Gram Price, trusted source and whether or when a product-specific rate overrides a central rate. |
| Gross and net weight | What Total Gram Weight and Net Weight measure, whether stones are included and which weight determines charged gold. |
| Diamond carat and cent conversion | Confirm that cent means one hundredth of a carat in the legacy form. Distinguish stone size, total diamond weight and the second Diamond Weight field, and verify the unit of the entered rate. |
| Diamond pricing by grade | Grade keys, rate basis, thresholds or stone-size tiers, per-product overrides and behavior for missing grades. |
| Diamond clarity and colour | Allowed labels, mapping to grade, and effects on rate versus descriptive display. |
| VA and making charges | Whether they represent one charge, the permitted flat, percentage or per-gram basis, and applicability per piece or order. |
| HUID hallmark charges | Applicability, amount source, per-piece basis and treatment in discounts and tax. |
| Certification charges | Applicability by product/certificate, amount source, quantity treatment and tax. |
| Discounts | Eligible base, flat vs percentage units, stacking, coupon interaction, caps and priority. |
| Tax calculation order | Inclusive/exclusive pricing, approved rates and taxable components, and position relative to discounts, coupons and shipping. |
| Shipping charges | Free/paid thresholds, product vs order charge, multiply-by-quantity semantics and shipping tax. |
| Monetary rounding | Decimal precision, tie rule, rounding increment and whether to round components, lines or final totals. |
| Rate effective dates | Time zone, selection instant, future and backdated rates, duplicate/rate tie handling and provenance. |
| Automatic price recalculation | Manual vs automatic scheduling, eligible modes and statuses, dry-run/apply, review and stale-input handling. Established orders retain their recorded price history. |
| Product price verification | Who verifies, valid source evidence, review or expiry conditions, which edits invalidate verification and how overrides are approved. |
| Product publication | Required approvals, verification and media/availability checks, activation semantics, draft visibility and checkout eligibility. Existing 123 drafts remain unpublished. |

## Proposed calculation contract

Once owner examples and rules are approved, select the effective rate records or permitted override as of a recorded instant. Normalize approved units, calculate gold, diamond and charge components with decimal arithmetic, and apply discount, tax, shipping and rounding in the approved order. Return a breakdown with input and rate versions. Missing or ambiguous inputs leave pricing pending. Recalculation preview is read-only and guarded apply must reject stale inputs, preserve historical order values, and create an audit record. Implementation acceptance requires owner-provided expected totals for normal, boundary and override cases. No formula or rate is established by this contract.
