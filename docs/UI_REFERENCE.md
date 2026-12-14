# UI Reference — Customer Website Audit

> Source of truth: `blumaq-store/` (original HTML site — **never modify**). Audited in Phase 1 (2026-12-03).
> Visual baselines: `docs/baselines/customer/*.png` (see §9). Generated inventories: `docs/inventory/`.

## 1. Reference location and composition

The spec expects `D:\Project\Reference\HTML-Website\`. The reference actually lives at
`D:\Project\blumaq-diamonds\blumaq-store\` and is left in place (moving it would modify reference files).

| File | Size | Role |
|---|---:|---|
| `index.html` | 40 KB | Home (`data-page="home"`) |
| `shop.html` | 23 KB | Listing + filters (`shop`) |
| `category.html` | 24 KB | All categories (`category`) |
| `product.html` | 23 KB | Product detail page (PDP) shell, rendered by JS (`product`) |
| `search.html` | 24 KB | Search (`search`) |
| `cart.html` | 3.5 KB | Cart → Delivery → Payment → Done (`cart`, body class `pg-cart`) |
| `contact.html` | 26 KB | Contact & store (`contact`) |
| `assets/css/store.css` | 60 KB, 802 lines | Whole theme (mobile-first) |
| `assets/js/data.js` | 30 KB | `window.BQ` catalogue: CATS, PRODUCTS, LIFE, RATES, WA, `img()` helper |
| `assets/js/store.js` | 67 KB, 778 lines | Engine: state, cart, wishlist, modals, motion, page renderers |
| `assets/vendor/` | | GSAP 3.12.5, ScrollTrigger 3.12.5, Lenis 1.1.13 (UMD) |
| `README.txt` | | States names/prices are placeholders except 22NP3276; mentions a "Laravel admin panel" (superseded by the MERN spec) |

Media: 466 files, 40.4 MB (see `docs/inventory/ASSET_INVENTORY.md`). **No admin screenshots exist anywhere under `D:\Project`** (see `ADMIN_SCREENSHOT_MAP.md`).

External dependencies loaded at runtime: Google Fonts (Playfair Display 400/500/600 + italic 400/500; Poppins 300–700), Google Maps embed iframe (contact), wa.me links, Facebook sharer.

## 2. Page inventory

Every page except cart shares an **identical** header (13,221 chars, byte-equal), promo strip, SEO block, footer, mobile bottom nav, WhatsApp FAB and back-to-top button. The cart page uses its own checkout header (`.ckh`), no footer, no promo, no FAB, but keeps `.bnav`.

| Page | URL params | Static sections (in order) | JS-rendered regions |
|---|---|---|---|
| Home | — | promo · header · **hero slider (3 slides)** · category stories (9) · Shop by category bento (8) · Trending rail · Promo duo (2) · Collections posters (6) · Promise band · Shop by price (5 tiles) · Gifts under ₹40K rail · Recommended feed with sticky chips · USP counters (4) · 4Cs (4 images) · Reels (6 videos) · Store block · SEO · footer | `#trend`, `#gifts`, `#feed` (+chips, load more) |
| Shop | `cat` (multi), `price`, `metal`, `tag`, `q` | crumb · listing banner `.lban` · title+count · toolbar (Filter[m], All designs/Designs in store[d], Pincode, Sort) · filter chips `#fby` · sidebar `#side` + grid `#grid` · Load more | all |
| Category | — | crumb · heading ("123 certified designs across 8 categories" — **hardcoded**) · `#catlist` · Shop by collection posters (6) · Shop by price | `#catlist` (from CATS) |
| Product | `code` (falls back to first product) | `#pdp` · `#pdet` · Similar rail · Recently viewed rail · mobile `#pbar` · desktop `#pstick` | all |
| Search | `q` | big search box · idle blocks (trending searches, recent searches, browse categories) · result count · grid · Popular rail | results, recents, `#spop` |
| Cart | hash `#cart` `#delivery` `#payment` `#done` | checkout header with steps · `#ckmain` + `#cksum` · `#ckbar` · trust strip | all |
| Contact | — | crumb · banner · store card (address, 3 phones, email, quick actions) · map iframe · enquiry form `#cf` · USP strip | form handling |

URL compatibility to preserve in React (redirects): `/index.html → /`, `/shop.html?… → /shop?…`, `/category.html → /category`, `/product.html?code=X → /product/X` (or keep `?code=`), `/search.html?q= → /search?q=`, `/cart.html#step → /cart#step` (or `/cart/:step`), `/contact.html → /contact`. Filter query keys (`cat`, `price`, `metal`, `tag`, `q`) and price keys (`u25`, `25-50`, `50-1l`, `1l-2l`, `2l`) must be kept.

Owner-approved extension: `/our-story` is a separate page based on the user's supplied Our Story screenshots; it is not present in the original static page inventory above. It uses the shared storefront announcement bar, header, navigation and footer; the shared footer receives the page's Admin-managed contact details. Manage its copy and 11 visible image slots through the Banner screen. The legacy contact-background asset remains stored for compatibility but is not rendered or editable. This page is not part of the original-site baseline capture set.

## 3. Shared chrome — structure and behaviour

| Element | Classes | Behaviour (store.js) | Dynamic source (target) |
|---|---|---|---|
| Promo strip | `.promo .pi` (3 items) | rotates every 3.8 s (`on`/`out`) | Announcement + gold rates (rates text is hardcoded: 22K ₹12,540, 18K ₹10,265) |
| Header | `.hdr .hdr-top` | `.sc` class when scrollY>10 | Header logo (Business Setup) |
| Header search | `.hsearch` + `.sdrop` | live top-5 results on input (≥2 chars); submit → `shop.html?q=` | `/api/products/search`; trending chips + 3 "New arrivals" (hardcoded BD-R04/R20/R23) |
| Logo | `.logo img` `logo-ink.png` 330×83 | — | header logo asset |
| Header icons | `.hicons .hi` | Store→contact, Wishlist modal, Cart (badge `[data-cartn]`), Account→login modal | counts from cart/wishlist store |
| Nav + mega menus | `.navbar .mi .nl .mega .mega-in .col .feat` | CSS hover; `.on` for active `cat` | 8 category menus: price links, collection links, metal links, 2 featured products each, counts in parentheses — **all hardcoded**; must be generated from categories + product facets |
| Rate pill | `.navbar .rate` | — | "Gold 22K ₹12,540/g · 03 Dec" → metal_rates |
| SEO block | `.seo` | — | category links + About text → CMS/business settings |
| Footer | `.ftr .fgrid .fcol .fbot` | `.fcol h5` toggles accordion on mobile (<900px) | footer logo, address, phones, email, newsletter, social links (all `href="#"` except WhatsApp), link columns, copyright, payment badges |
| Newsletter | `.nlf` | inline `onsubmit` → toast only (**not persisted**) | needs a backend endpoint or removal approval |
| Bottom nav | `.bnav` | `.on` per `data-page` | static |
| WhatsApp FAB | `.fwa` | link to wa.me/918807360600 | Business Setup phone/WhatsApp |
| Back to top | `.totop` | shows after 900 px; Lenis scrollTo(0) | static |

## 4. Interaction inventory (store.js)

| # | Feature | Trigger | Current implementation | Target |
|---|---|---|---|---|
| 1 | Storage | — | `localStorage` keys prefixed `bq_`: `cart`, `wish`, `recent`, `recentq`, `pin`, `user`, `voucher`, `gift`, `addr`, `enq`, `orders`, `lastorder` (memory fallback) | guest: localStorage; logged-in: MongoDB, merged on login |
| 2 | Wishlist toggle | `[data-wish=code]` | unshift/splice code list, toast, `.pop` animation, badge | `/api/wishlist` |
| 3 | Add to cart | `[data-add=code]` | key `code|purity|size|colour`; qty++; **fly-to-cart** animation; toast | `/api/cart`; server price |
| 4 | Toast | — | single `.toast` element, 2.8 s | `<Toast>` |
| 5 | Product card | `card(p,i)` | `.pc` with primary img, hover img (2nd image or category lifestyle), tag badge, wishlist, quick view, video-call button, name, price + struck MRP, Add to cart, WhatsApp enquire | `ProductCard` |
| 6 | Reveal | IntersectionObserver | `[data-up]`, `[data-zoom]`, `.lines`, `.lgrid .pc` get `.in` | `useReveal` hook |
| 7 | Modal system | `openM/closeM` | single `.ov` + `.modal`; Esc/overlay close; stops Lenis | `<Modal>` portal + store |
| 8 | Enquiry modal | `[data-enq]` (with/without code) | validate name/mobile/email/location; stores in `bq_enq`; success + WhatsApp deep link | `POST /api/enquiries/product` (with code) or `/api/enquiries` |
| 9 | Login modal | `[data-open=login]` | mobile → fake OTP ("demo: any 4 digits"); sets `bq_user` | real OTP / password auth (Phase 15) |
| 10 | Pincode check | `[data-open=pin]`, PDP form | pins starting `62` → +2 days & try-at-home Madurai; else +5 days | **business rule needed** (serviceability) |
| 11 | Size guide | `[data-open=sizer]` | static Indian ring size table; WhatsApp "free sizer" | static/CMS |
| 12 | Video call booking | `[data-open=vcall]` | name/mobile/slot (4 hardcoded slots); success message only — **not stored** | needs backend module decision (not in admin spec) |
| 13 | Voucher | `[data-open=voucher]` | 3 hardcoded codes BLUMAQ5 (5%), FIRST2K (₹2,000 ≥₹40K), GIFT1K (₹1,000 ≥₹20K) | Coupon module (server-validated) |
| 14 | Gift message | `[data-open=gift]` | to/msg(200)/from in `bq_gift` | order field |
| 15 | Wishlist modal | `[data-open=wish]` | grid of cards / empty state | Wishlist page/modal |
| 16 | Video modal | `[data-reel]` | plays reel mp4 | GridFS range streaming |
| 17 | Quick view | `[data-quick]` | image, name, desc, price, add/view | modal |
| 18 | Share | `[data-share]` | `navigator.share` on touch, else modal (WhatsApp, Facebook, copy) | same |
| 19 | Form validation | `validate()` | regex: name `^[A-Za-z][A-Za-z .']{1,48}$`, mobile `^[6-9]\d{9}$`, email, pin `^[1-9]\d{5}$`; numeric masking on mobile/pin/otp | Zod schemas shared FE/BE |
| 20 | Search | `find(q)` | substring on name+code+category+metal+tag(+"bridal"), naive plural strip | Mongo text/regex index |
| 21 | Hero slider | `.hslide`, `.hdots`, `.harr` | 6 s autoplay, dots progress restart, arrows, swipe 50 px | Banners (type `hero`) |
| 22 | Rails | `rail(el,list)` | horizontal scroll, arrows scroll 80 % | `ProductRail` |
| 23 | Home feed | `#feed`, `#fchips` | "All" interleaves categories round-robin; 8 (desktop)/6 (mobile) per page; chip scrolls back to section | paged API |
| 24 | Shop filters | `#side`, `#fbtn` modal | multi-select cat/price/metal/tag(collection) with counts; chips; sort pop/new/lo/hi; 12 per page + campaign tile after 5th card; empty state | `/api/products` facets |
| 25 | "Designs in store" | `.tb[data-mode]` | **visual only** — toast, no filtering | needs decision (store-stock flag) |
| 26 | PDP gallery | `#gt`, `#gth` | scroll-snap slides, thumbs, counter, lens zoom on mousemove, final slide = category reel video (auto play/pause) | `ProductGallery` |
| 27 | PDP purity | `#pur` | 14 KT ×0.86, 18 KT ×1, 22 KT ×1.11 of `p.p`; EF-VVS ×1.12 | **placeholder pricing — replace with pricing engine** |
| 28 | PDP options | metal colour (Yellow/Rose/White), diamond (GH-SI/EF-VVS), size (rings 8–22, bangles 2.2–2.8, bracelets 6.5–7.5 in) | required size for sized categories | product variant options |
| 29 | Sticky buy bars | `#pbar` (mobile), `#pstick` (desktop) | show when `.buy` scrolled above viewport | same |
| 30 | Recently viewed | `bq_recent` (12) | rail, removed if empty | localStorage |
| 31 | Cart | `#cart` | qty 1–5, remove (animated `.rm`), move to wishlist; subtotal shown as **MRP** (`p×1.12` rounded to 10) with "You save" | server totals |
| 32 | Delivery | `#delivery` | name, mobile, email, address, pin, city, store pickup checkbox → `bq_addr` | addresses |
| 33 | Payment | `#payment` | 4 options: payment link, pay at store, bank transfer, "Blumaq Gold Plan" instalments; order no `BQ`+7 digits; saved to `bq_orders` only | Orders + approved payment methods |
| 34 | Done | `#done` | summary + WhatsApp message | order confirmation page |
| 35 | Contact form | `#cf` | validate; saves to `bq_enq`; success modal + WhatsApp link | `POST /api/enquiries` |
| 36 | Counters | `[data-count]` | 1.6 s ease-out count-up on view | `useCountUp` |
| 37 | Reels autoplay | `.reel video` | play when 50 % visible | `VideoReel` |
| 38 | Category list | `#catlist` | per category: thumb, count, "from" price, 4 price chips | `/api/categories` with computed stats |

**Notable gaps for the "real functionality" rule:** newsletter, video-call booking, "Designs in store", pincode serviceability, login OTP, payment, order storage — all currently client-side only.

## 5. Motion inventory (must be preserved)

Lenis: `new Lenis({duration:1.1, smoothWheel:true})` driven by `gsap.ticker`, `lagSmoothing(0)`; disabled on cart page and under `prefers-reduced-motion`. Lenis is stopped while a modal is open.

| Target | Effect |
|---|---|
| `[data-par]` | parallax `yPercent ±value` scrubbed over parent |
| `.hero .hs` | yPercent 18 on scroll (scrub) |
| `.hero .hgem` | rotate 40°, scale .8 (scrub) |
| `[data-spin]` | rotate −25→25°, scale .82→1.05 (scrub) |
| `.bento .bt` | from y 60, opacity 0, scale .94, stagger .08 |
| `.posters .poster` | from rotateY −25, x 80, opacity 0, stagger .1 |
| `.prices a` | from y 40, scale .9, `back.out(1.6)`, stagger .07 |
| `.band .tx > *` | from x −40, stagger .1 |
| `.sh h2` | from letterSpacing .12em, opacity 0 |
| `.reels .reel` | from y 80, stagger .08 |
| CSS keyframes | `draw float kb live pop popin prog ring shake sk spin` (Ken Burns hero, skeleton shimmer, dot progress, wishlist pop, etc.) |

React rule: initialise in `useLayoutEffect` with `gsap.context()` scoped to the page root and `ctx.revert()` on unmount; one Lenis instance in the layout; `ScrollTrigger.refresh()` after data loads and route changes; kill triggers on route change.

## 6. Design tokens (store.css `:root`)

```
--navy #0c1b2f  --navy2 #13283f  --navy3 #1d3654
--gold #c39a5c  --gold2 #e1c38d  --gold3 #9c7638  --goldbg #f7efe1
--bg #f6f4f0  --card #fff  --tile #f1efeb  --line #e7e2d9  --line2 #d9d2c6
--ink #1b1f26  --mute #6f6a62  --mute2 #9a948a
--ok #2c8a57  --err #c0392b  --wa #1fa855  --vid #3d8b2f
--serif 'Playfair Display'  --sans 'Poppins'   body 400 14px/1.6
--r 14px  --r-l 22px  --sh / --sh-l shadows  --ease cubic-bezier(.2,.75,.15,1)
--wrap 1320px  --px 16px  --hdr 60px  --nav 64px   theme-color #0c1b2f
```

Breakpoints: mobile-first; `min-width:900px` (desktop, 4 blocks), `max-width:899px` (3), `900–1150px` (1), `max-width:360px` (1), `prefers-reduced-motion` (1). JS uses the same 900 px test (`isD()`).

Buttons: `.btn` 48 px, radius 10, uppercase 12.5 px/600, letter-spacing .08em; variants `gold` (gradient), `navy`, `line`, `lt`, `vid`, `wa`, `sm`, `bl`.

Website Branding defaults (Business Setup): primary = `#0c1b2f`, secondary = `#c39a5c` — only overridden after an admin saves.

## 7. Static → dynamic content map

| Content | Where now | Target collection / setting |
|---|---|---|
| 123 products | data.js `PRODUCTS` | `products` (draft/pending except 22NP3276) |
| 8 categories, counts, min price | data.js `CATS` + hardcoded HTML counts | `categories` (+ computed stats) |
| Category lifestyle fallback | `BQ.LIFE` | `categories.lifestyleImage` |
| PDP reel per category | hardcoded map in `R.product` | `categories.reelVideo` |
| Gold rates | `BQ.RATES` + promo + nav pill + PDP note | `metal_rates` |
| WhatsApp number | `BQ.WA` + many hrefs | `business_settings.whatsapp` |
| Hero slides (3) | index.html | `banners` (type `hero`), incl. decorative layers (gradient bg, scatter, gem cut-out) |
| Stories (9) | index.html | categories (`showOnHome`) + Bridal collection link |
| Bento (8 tiles, sizes big/tall) | index.html | categories (`homeImage`, `homeTileSize`, order) |
| Trending rail rule | store.js (tag Bestseller/New, 14) | `homepage_sections` config / tags |
| Promo duo (2) | index.html | `banners` (type `promo_duo`) |
| Collection posters (6 home, 6 category page) | HTML | `collections` or `banners` (type `poster`) — decision |
| Promise band text | HTML | `homepage_sections` |
| Price tiles | HTML | static (filter keys) |
| Gifts rail (<₹40K, 12) | store.js | `homepage_sections` / Latest Product ("Deal of the day") mapping — decision |
| Recommended feed | store.js | API |
| USP counters | HTML (`120+ designs` hardcoded) | `homepage_sections` (designs count computed) |
| 4Cs images | HTML | `banners` (type `education`) or `homepage_sections` |
| Reels (6 videos + posters + captions) | HTML | `homepage_sections.videos` → GridFS |
| Store block / contact | HTML | `business_settings` |
| Mega-menu facets & featured products | HTML | generated from categories/products |
| Header "New arrivals" (3) | HTML | latest products |
| Vouchers (3) | store.js | `coupons` |
| Size tables, video-call slots | store.js | settings / static |
| Policies (Terms, Privacy, Shipping & Return, CSR) | **absent** in HTML | `pages` |

## 8. React component mapping (proposed)

| React component | Source markup/classes |
|---|---|
| `AnnouncementBar` | `.promo` |
| `Header`, `SearchBar` (+`SearchDropdown`), `Navbar`, `MegaMenu`, `MobileMenu`* | `.hdr`, `.hsearch/.sdrop`, `.navbar/.mi/.mega` |
| `BottomNav`, `WhatsAppFab`, `BackToTop` | `.bnav`, `.fwa`, `.totop` |
| `Footer`, `SeoBlock`, `NewsletterForm` | `.ftr`, `.seo`, `.nlf` |
| `HeroBanner` | `.hero .hslide` |
| `CategoryStories`, `CategoryGrid` (bento), `CategoryCard`, `CategoryRow` | `.stories`, `.bento .bt`, `.catrow` |
| `ProductCard`, `ProductGrid`, `ProductRail`, `SkeletonCard` | `.pc`, `.grid`, `.rail-w/.rail`, `.sk` |
| `PromoDuo`, `CollectionPosters`, `PromiseBand`, `PriceTiles`, `UspCounters`, `KnowYourDiamond`, `VideoSection`/`VideoReel`, `StoreBlock` | `.duo .pb`, `.posters`, `.band`, `.prices`, `.usp`, `.know`, `.reels`, `.store` |
| `ListingBanner`, `ProductFilters`, `FilterChips`, `ProductSorting`, `LoadMore`, `CampaignTile` | `.lban`, `.side/.fgrp`, `.fby`, `#sort`, `.more`, `.camp` |
| `ProductGallery`, `ProductDetails`, `PurityPicker`, `OptionGroup`, `SizeSelect`, `PinCheck`, `StickyBuyBar` | `.gal`, `.pinfo`, `.pur`, `.ogrp`, `.size`, `.pbox`, `.pbar/.pstick` |
| `CartItem`, `OrderSummary`, `CheckoutSteps`, `CheckoutBar`, `TrustStrip` | `.ci`, `.sum`, `.steps`, `.ckbar`, `.trust` |
| `Modal`, `Toast`, `Field` (`.fld`), `EnquiryModal`=`ProductEnquiryForm`, `LoginModal`, `VideoCallModal`, `VoucherModal`, `GiftModal`, `SizeGuideModal`, `ShareModal`, `QuickView`, `WishlistModal` | `.ov/.modal`, `.toast`, `.fld` |
| `ContactForm`, `LoadingState`, `EmptyState` (`.empty`, `.done`), `ErrorState`* | contact `#cf` |

\* No original markup exists: the reference has **no hamburger/mobile menu** (mobile navigation is the bottom nav + Category page) and no error state. `MobileMenu` is therefore not created unless approved; `ErrorState` uses the existing `.empty` styling.

## 9. Visual baselines

`docs/baselines/customer/` — 20 full-page PNGs, generated by `scripts/audit/capture-baselines.cjs` (Chrome, playwright-core 1.65.2):
home, shop, shop-rings, category, product (BD-R01), search, search-ring, cart-empty, cart-items, contact × desktop 1440×900 / mobile 390×844. Captured with `reducedMotion: 'reduce'`; no console or page errors were recorded. Fixed-position elements appear mid-page in full-page captures, so mask them when comparing. Hero autoplay, pincode delivery dates and live counts are dynamic regions to mask.

## 10. Reference defects / observations (do not "fix" visually; record only)

- BD-N01 image 2 is byte-identical to BD-N08 image 1; BD-E08 images 1 and 2 are identical; `b/dosham.webp` = `b/guide.webp`.
- 22 media files are unreferenced (6 lifestyle, 15 cut-outs, `icon-512.png`).
- Category counts/min prices and "123 designs / 120+" are hardcoded.
- Social links in the footer are `href="#"`; "Follow us" on reels is `href="#"`.
- Strike-through "MRP" is computed as `price × 1.12`, which is an invented compare-at price. It must not be shown as a real MRP until it is approved.
- PDP note says "Price inclusive of GST": unverified tax treatment.
- Copy claims ("IGI certified", "Lifetime exchange", "15-day returns", "Free insured shipping", "try-at-home in Madurai", "2 hrs call-back") are business promises that need confirmation before launch.
