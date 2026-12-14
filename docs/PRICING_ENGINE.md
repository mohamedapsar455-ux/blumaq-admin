# Jewellery Pricing Engine — Open Rules

> Spec §16: **do not guess the production formula.** This file records what exists today, the proposed structure, and every question that must be answered before Phase 12. The backend is the only authoritative price source.

## 1. What the reference site does today (placeholder logic, `store.js` lines 59–63, 553, 638–642)

| Item | Current behaviour | Status |
|---|---|---|
| Base price | `p.p` hardcoded per product in data.js | placeholder (except 22NP3276 = ₹45,832) |
| Purity | 14 KT = `p.p × 0.86`, 18 KT = `× 1`, 22 KT = `× 1.11` | invented factors |
| Diamond quality | EF-VVS = `× 1.12` over GH-SI | invented factor |
| Metal colour | Yellow/Rose/White: no price effect | unknown |
| "MRP" (struck price) | `round(p.p × 1.12 / 10) × 10` | invented: must not be shown as MRP without approval |
| Cart "You save" | MRP − price | derived from invented MRP |
| Voucher | BLUMAQ5 = 5 % of subtotal ("on diamond value" in label, but code applies to whole subtotal), FIRST2K, GIFT1K | inconsistent; placeholder |
| Tax | "Price inclusive of GST" text; no calculation | unknown |
| Shipping | "FREE (insured)" | unknown |
| Gold rate | `BQ.RATES` 24K 13,680 · 22K 12,540 · 18K 10,265 · silver 172 ₹/g (03 Dec 2026) | placeholder, display only |
| Note | "Final value confirmed against today's gold rate"; order flow says the team calls to confirm the rate before payment | business process hint: price may be **indicative**, with a final price confirmed offline |

Notice the internal inconsistency: the 18K rate (10,265) is 75.0 % of 24K (13,680). That matches 18/24 purity exactly, while 22K (12,540) is 91.67 % (22/24). So rates may be derived from the 24K rate by purity. **This needs confirmation.**

## 2. Proposed structure (configurable, not final)

```
goldValue      = goldWeightG × goldRatePerG[karat]           (rate: central metal_rates or approved product override)
diamondValue   = diamondWeightCt × diamondRatePerCt[quality] (UI "cent price" × 100 = per-carat rate)
vaValue        = VA rule (flat ₹ | % of goldValue | ₹ per gram) — TBC
charges        = huid + certification + approved extras
base           = goldValue + diamondValue + vaValue + charges
discounted     = base − discount (flat | % — applied to which component? TBC)
tax            = discounted × taxPercent (GST 3 % on jewellery? TBC — inclusive or exclusive?)
shipping       = shippingCost × (multiplyByQty ? qty : 1)
lineTotal      = (discounted + tax) × qty + shipping
couponDiscount = per coupon rules, on order subtotal (before/after tax TBC)
rounding       = per step or final only; to ₹1 / ₹10? TBC
```

## Product page chart quote — approved 2026-12-15

The owner approved this product-page calculation specifically. Admin configures each product's chart rows: gold weight in grams, fixed component charge amounts, and a fixed discount amount. The backend calculates each gold row as `weightG × current central ratePerG` for the selected 18 KT or 22 KT purity; it adds charge rows, subtracts discount rows, floors a negative subtotal at zero, then adds 3% GST to that post-discount subtotal. Currency values round half-up to paise. The default `goldKarat` quote is stored when Admin approves price verification, while the storefront requests the selected 18 KT/22 KT quote from the backend and shows the same breakdown in **View chart**.

This approval covers product-page chart quotes and the default verified catalogue price only. It does not resolve the separate checkout/cart, coupons, shipping, diamond valuation, MRP, or offline payment questions below.

Implementation rules (fixed regardless of the answers):

- Decimal-safe arithmetic (`decimal.js`), with results stored as integer paise.
- Each calculation returns a **breakdown object**. It is stored in order item snapshots and powers the admin "price preview".
- Product modes: `computed` (formula) or `override` (approved fixed price). Static imports use `override` + `priceVerification: pending`.
- Checkout always recomputes and rejects a product with `priceVerification !== verified`.
- When a central rate changes, `POST /api/admin/pricing/recalculate?dryRun=true` shows old vs. new prices before applying.
- Historical orders are never recalculated.

## 3. Questions for the business (blocking Phase 12)

1. **Weight units:** Is "Gram" the gold weight in grams? What is "Total Gram Weight": gross weight (gold + stones), or gold weight × something? What is "Net Weight"?
2. **Gold formula:** Is gold value = net gold weight × that day's rate for the product karat? Is the rate per karat entered separately, or derived from 24K × purity?
3. **Gram Price:** Is it the per-product gold rate (override) or the central daily rate?
4. **Diamond:** Is "1 Diamond Cent Price" really per cent (1/100 ct), or per carat? Is "Diamond Carat" the total weight or a stone-size grade? Are "Total Diamond Weight" (section 4) and "Diamond Weight" (section 5) the same value?
5. **Diamond rate:** Is it per quality grade (GH-SI, EF-VVS …) centrally, or per product?
6. **Metal Purity:** Is it a label (e.g. 750 / 18K) or does it enter the calculation?
7. **VA (value addition / making charges):** flat ₹, % of gold value, or ₹ per gram?
8. **HUID hallmark and certification charges:** per piece flat amounts? Are they taxed?
9. **Tax:** GST rate(s). Are displayed prices inclusive? Is GST applied before or after discount? Do HUID and certification carry GST?
10. **Discount:** Which base does it apply to (whole price, VA only, diamond only)? Is it applied before tax?
11. **Coupons:** Applied before or after tax? Is "5 % off on diamond value" a real rule?
12. **Rounding:** final price to the nearest ₹1 or ₹10? Per line or per order?
13. **Purity options on PDP:** Can customers really choose 14/18/22 KT for every design? Is the price then recomputed with the same weights?
14. **Compare-at / MRP:** Is there a real MRP? If not, remove the struck-through price (this would change the card's appearance, so it needs approval).
15. **Indicative vs. final price:** Is online payment taken at the displayed price, or only after phone confirmation (as the reference copy says)? This decides whether checkout collects payment immediately.
16. **Shipping:** Is it always free? Is there a per-product shipping cost (form field)?
17. **Dashboard "Total Sale":** is it the order count or revenue? Paid orders only? (spec §11)
