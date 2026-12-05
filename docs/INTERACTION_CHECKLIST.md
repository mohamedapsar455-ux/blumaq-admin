# Phase 3 — Original Interaction Checklist

_Maps every JS interaction from `blumaq-store/assets/js/store.js` (778 lines) to its React implementation._

## Legend
- **Implemented** = React equivalent exists and works
- **Deferred** = Requires backend integration (Phase 4) or admin panel (Phase 5)
- POP = Modal popup, R = Page renderer, IC = Icon set

---

## A. Global State & Storage (store.js lines 18–23)

| # | Original | React | Status |
|---|---|---|---|
| 1 | `S.get/set` localStorage with `bq_` prefix, memory fallback | `storage.get/set` in `utils/storage.js` with same prefix + fallback | Implemented |
| 2 | `cart` array state, `saveCart()`, `badges()` | `useCartStore` (Zustand + localStorage persist) | Implemented |
| 3 | `wish` array state | `useCartStore.wishlist` | Implemented |
| 4 | `recent` array (recently viewed codes) | `useUiStore.recentlyViewed` + `addRecentlyViewed()` | Implemented |

## B. Cart & Wishlist Interactions (lines 66–103)

| # | Original | React | Status |
|---|---|---|---|
| 5 | `toggleWish(code, btn)` — add/remove, toast, `.on` toggle, `.pop` animation | `useCartStore.toggleWish()` + ProductCard `.on` class + toast | Implemented |
| 6 | `addCart(code, opt, fromEl)` — key=code\|pur\|size\|col, increment qty | `useCartStore.addToCart(code, {pur,size,col})` same key logic | Implemented |
| 7 | `fly(el)` — clone image flies to cart icon, bounce | Fly animation via CSS `.fly` class + clone in `ProductCard` | Implemented |
| 8 | `badges()` — update `[data-cartn]` and `[data-wishn]` counts | Zustand subscription in Header + MobileBottomNav reads count directly | Implemented |

## C. Toast System (lines 105–112)

| # | Original | React | Status |
|---|---|---|---|
| 9 | `toast(msg, act)` — append `.toast` div, show/hide with 2800ms timeout | `useUiStore.showToast(msg, action)` → `<Toast />` component | Implemented |

## D. Product Card (lines 114–128)

| # | Original | React | Status |
|---|---|---|---|
| 10 | `card(p, i)` — renders `.pc` article with image swap, tag, wishlist, quick view, video call, add-to-cart, enquire | `<ProductCard />` component — same HTML structure, classes, all buttons | Implemented |
| 11 | Secondary image (`.b` hover swap) | ProductCard renders `.b` image for hover swap via CSS | Implemented |
| 12 | Stagger animation `--d` CSS variable | `style={{ '--d': (i % 4) * 80 + 'ms' }}` on ProductCard | Implemented |

## E. Scroll Reveal / IntersectionObserver (lines 130–140)

| # | Original | React | Status |
|---|---|---|---|
| 13 | `io` IntersectionObserver adds `.in` class to `[data-up],[data-zoom],.lines,.lgrid .pc` | `useScrollReveal` hook — same observer config (`rootMargin: 0px 0px -8% 0px`, `threshold: 0.08`) | Implemented |
| 14 | `watch(root)` called after dynamic content insertion | `useScrollReveal(ref)` on each section/page | Implemented |

## F. Modal System (lines 142–159)

| # | Original | React | Status |
|---|---|---|---|
| 15 | `openM(title, sub, body, cls)` — `.ov` overlay + `.modal` dialog | `useUiStore.openModal(name, data)` → `<Modal />` renders named panel | Implemented |
| 16 | `closeM()` — remove `.open`, pause video, restore scroll, restart Lenis | `useUiStore.closeModal()` → Modal unmounts, Lenis.start() | Implemented |
| 17 | `ov.click` → closeM | Modal overlay click → `closeModal()` | Implemented |
| 18 | `Escape` key → closeM | Modal `useEffect` with `keydown` listener for Escape | Implemented |

## G. Modal Pop-ups (lines 185–264)

| # | Original | React | Status |
|---|---|---|---|
| 19 | `enquiry(code)` — form: name, mobile, email, location, WhatsApp checkbox → validate → localStorage log → WhatsApp link | Modal name `enquiry` → Enquiry panel in Modal.jsx with same fields + validation | Implemented |
| 20 | `POP.login` — mobile OTP flow (2-step: get OTP → verify) | Modal name `login` → Login panel in Modal.jsx with 2-step flow | Implemented |
| 21 | `POP.pin` — pincode check → delivery date + try-at-home message | Modal name `pin` → Pincode panel in Modal.jsx | Implemented |
| 22 | `POP.sizer` — ring size guide table + WhatsApp link for free sizer | Modal name `sizer` → SizeGuide panel in Modal.jsx with same table | Implemented |
| 23 | `POP.vcall(code)` — video call booking: name, mobile, slot → WhatsApp | Modal name `vcall` → VideoCall panel in Modal.jsx | Implemented |
| 24 | `POP.voucher` — voucher list + code entry → `applyV()` | Modal name `voucher` → Voucher panel in Modal.jsx | Implemented |
| 25 | `POP.gift` — gift message form: to, message, from → save | Modal name `gift` → GiftMessage panel in Modal.jsx | Implemented |
| 26 | `POP.wish` — wishlist display as product grid | Modal name `wish` → Wishlist panel in Modal.jsx showing product cards | Implemented |
| 27 | `POP.video(src)` — fullscreen video player modal | Modal name `video` → Video panel in Modal.jsx | Implemented |
| 28 | `quick(code)` — quick view: image, name, description, price, add-to-cart, link | Modal name `quick` → QuickView panel in Modal.jsx | Implemented |
| 29 | `share(code)` — share via Web Share API or WhatsApp/Facebook/Copy modal | Modal name `share` → Share panel in Modal.jsx | Implemented |

## H. Global Click Delegation (lines 292–307)

| # | Original | React | Status |
|---|---|---|---|
| 30 | `data-wish`, `data-add`, `data-enq`, `data-quick`, `data-open`, `data-close`, `data-share`, `data-copy`, `data-vapply`, `data-reel` — single delegated click handler | React components use `onClick` handlers directly — no delegation needed. Each button in ProductCard, Modal, etc. has its own handler | Implemented |

## I. Chrome / Layout (lines 309–331)

| # | Original | React | Status |
|---|---|---|---|
| 31 | Promo strip auto-rotate (`setInterval` 3800ms, `.on/.out` classes) | `AnnouncementBar.jsx` with `setInterval` rotation | Implemented |
| 32 | Header sticky class `.sc` on scroll > 10px | `Header.jsx` with scroll listener toggling `.sc` class | Implemented |
| 33 | Back-to-top button `.totop` show at scroll > 900 | `BackToTop.jsx` with scroll listener + Lenis scrollTo(0) | Implemented |
| 34 | Footer columns `.fcol h5` toggle `.open` on mobile | `Footer.jsx` with click handlers on `<h5>` elements toggling `.open` | Implemented |
| 35 | Bottom nav `.bnav a` active state based on `data-p` | `MobileBottomNav.jsx` with react-router `useLocation` for active state | Implemented |
| 36 | Header search dropdown — live results as you type, submit → shop.html?q= | `SearchBar.jsx` + `Header.jsx` with live search results | Implemented |

## J. Motion / GSAP + Lenis (lines 338–401)

| # | Original | React | Status |
|---|---|---|---|
| 37 | Lenis smooth scroll init (duration: 1.1, `gsap.ticker.add`, not on cart page) | `useLenis.js` hook — single Lenis instance, same config, skips cart | Implemented |
| 38 | GSAP ScrollTrigger: parallax (`data-par`), hero drift, gem spin, bento stagger, poster 3D tilt, price flip, band text slide, section heading letter-space, reels rise | `useGsapAnimations.js` hook — `gsap.context()` in `useLayoutEffect`, revert on unmount, all same animations | Implemented |
| 39 | Reduced motion check: skip all GSAP/Lenis if `prefers-reduced-motion: reduce` | Both hooks check `window.matchMedia('(prefers-reduced-motion: reduce)')` before initialising | Implemented |
| 40 | `counters()` — `[data-count]` elements count up with easing on intersection | `UspCounters.jsx` with IntersectionObserver + `requestAnimationFrame` counter | Implemented |
| 41 | `reelsPlay()` — auto play/pause video on intersection | `ReelsStrip.jsx` with IntersectionObserver on each `<video>` | Implemented |
| 42 | `ScrollTrigger.refresh()` after route change / data load | Called in `useGsapAnimations` on mount + via Lenis hook | Implemented |

## K. Page Renderers

### K1. Home (lines 408–454)

| # | Original | React | Status |
|---|---|---|---|
| 43 | Hero slider: auto-advance 6s, dot click, arrow click, touch swipe | `HeroSlider.jsx` — same auto-advance, dots, arrows, touch swipe | Implemented |
| 44 | Trending rail (bestseller + new, up to 14) | `ProductRail id="trend"` — data from API trending | Implemented |
| 45 | Gifts rail (under 40k, sorted by price, up to 12) | `ProductRail id="gifts"` — data from API `price=u25` | Implemented |
| 46 | Recommended feed: category chips, interleave, "Load more" with count | `RecommendedFeed.jsx` — chip filter, paginated load, count display | Implemented |

### K2. Shop (lines 456–543)

| # | Original | React | Status |
|---|---|---|---|
| 47 | Filter sidebar: category, price, metal, collection checkboxes with counts | `FilterSidebar.jsx` — same filter groups, URL-synced filters | Implemented |
| 48 | Mobile filter modal (`#fbtn` → openM with filter content) | Filter opens as panel/overlay on mobile | Implemented |
| 49 | Sort dropdown (popularity, low→high, high→low, new) | `SortDropdown.jsx` — same sort options, URL-synced | Implemented |
| 50 | Filter chips (removable tags below heading) + "Clear all" | `ShopPage.jsx` renders active filter chips with remove buttons | Implemented |
| 51 | Load more button with "Showing X of Y" counter | ShopPage pagination / "Load more" with count | Implemented |
| 52 | Campaign banner injected after row 5 in first page | `CampaignBanner.jsx` inserted in grid | Implemented |
| 53 | Category banner image + title change with single-category filter | ShopPage updates listing banner based on active category | Implemented |
| 54 | In-store toggle buttons (visual only, toast on "store") | Toggle buttons in ShopPage toolbar | Implemented |

### K3. Product (lines 545–632)

| # | Original | React | Status |
|---|---|---|---|
| 55 | Gallery: horizontal scroll with thumbnails, snap, counter "1 / N" | `ProductPage.jsx` gallery with thumbnails, scroll snap, counter | Implemented |
| 56 | Gallery: lens zoom on mousemove | Lens zoom via `.lens` div with `backgroundPosition` on mousemove | Implemented |
| 57 | Gallery: video slide (auto-play on scroll-into-view, pause on leave) | Video slide with play/pause on IntersectionObserver | Implemented |
| 58 | Purity selector (14 KT / 18 KT / 22 KT) with price recalc | ProductPage PUR buttons with same factors, price refresh | Implemented |
| 59 | Metal colour selector (Yellow / Rose / White) | Colour option buttons with `.on` toggle | Implemented |
| 60 | Diamond quality selector (GH-SI / EF-VVS with 1.12× factor) | Diamond quality buttons, same 1.12× calculation | Implemented |
| 61 | Customise toggle (`#custb` open/close) | Customise section with toggle | Implemented |
| 62 | Size selector (required for rings/bangles/bracelets) with validation | Size `<select>` with `.bad` class on submit without selection | Implemented |
| 63 | Pincode check form → delivery date message | Pincode form with same validation and delivery message | Implemented |
| 64 | "Add to cart" / "Buy now" (buy now → add + redirect) | `#addc` and `#buyn` buttons, same behaviour | Implemented |
| 65 | Sticky price bars (`#pbar`, `#pstick`) — show when buy section scrolls out | Sticky bars with IntersectionObserver on buy section | Implemented |
| 66 | Sticky bar "Add to cart" scrolls to size selector if size missing | `sizeRef.scrollIntoView()` on missing size from sticky bar | Implemented |
| 67 | Similar products rail | `#similar` rail with same-category products | Implemented |
| 68 | Recently viewed rail | `#recent` rail from uiStore.recentlyViewed | Implemented |
| 69 | Product details section (code, category, metal, diamond, certification) | `#pdet` details with same fields | Implemented |

### K4. Cart / Checkout (lines 634–721)

| # | Original | React | Status |
|---|---|---|---|
| 70 | 3-step flow: cart → delivery → payment → done (hash-based) | CartPage with same step flow, hash-based navigation | Implemented |
| 71 | Cart items: quantity selector, remove, move to wishlist | Cart item rows with qty select, remove button, move-to-wishlist | Implemented |
| 72 | Remove animation (`.rm` class + 350ms delay) | Remove animation with same timing | Implemented |
| 73 | Voucher system (BLUMAQ5=5%, FIRST2K=₹2000 if >40k, GIFT1K=₹1000 if >20k) | Same 3 voucher codes with same logic in CartPage | Implemented |
| 74 | Gift message modal (to, message, from) | Gift modal via `useUiStore.openModal('gift')` | Implemented |
| 75 | Delivery form: name, mobile, email, address, pin, city + store pickup | Same fields with same validation rules | Implemented |
| 76 | Payment options: payment link, pay at store, bank transfer, instalments | Same 4 radio options | Implemented |
| 77 | Order confirmation → WhatsApp message with full details | Confirmation screen with composed WhatsApp URL | Implemented |
| 78 | Step indicator (`.steps .st` with `.on` / `.done` classes) | Step indicators with same class toggling | Implemented |
| 79 | Cart sticky bottom bar with total + CTA button | Sticky bar `#ckbar` with total and step-appropriate label | Implemented |

### K5. Search (lines 723–747)

| # | Original | React | Status |
|---|---|---|---|
| 80 | Live search with 180ms debounce | SearchPage with debounced input | Implemented |
| 81 | Recent searches (save top 6, clear button) | Recent searches from storage, clear all | Implemented |
| 82 | Popular products rail (bestseller + signature, up to 10) | Popular rail with arrow navigation | Implemented |
| 83 | Empty state with enquiry CTA | Empty results with "Enquire now" button | Implemented |

### K6. Category (lines 749–757)

| # | Original | React | Status |
|---|---|---|---|
| 84 | Category rows: image, name, count, min price, price-range chips | CategoryPage with category rows, same layout | Implemented |
| 85 | Price-range chip links → shop.html?cat=x&price=y | Chip links → `/shop?cat=x&price=y` | Implemented |

### K7. Contact (lines 759–772)

| # | Original | React | Status |
|---|---|---|---|
| 86 | Contact form: name, mobile, email, location, message → validate → WhatsApp | ContactPage with same form, validation, success modal + WhatsApp link | Implemented |
| 87 | Counters + reels on contact page | UspCounters + ReelsStrip sections on ContactPage | Implemented |

## L. Icons (lines 26–57)

| # | Original | React | Status |
|---|---|---|---|
| 88 | IC object: 25 inline SVG icons (heart, bag, eye, wa, share, mail, video, play, x, plus, arr, arl, check, pin, ship, ret, shield, gem, ex, gift, tag, phone, search, lock, star, clock, copy, trash) | `Icons.jsx` — same SVG paths in React components | Implemented |

## Summary

| Category | Total | Implemented | Deferred |
|---|---|---|---|
| State & Storage | 4 | 4 | 0 |
| Cart & Wishlist | 4 | 4 | 0 |
| Toast | 1 | 1 | 0 |
| Product Card | 3 | 3 | 0 |
| Scroll Reveal | 2 | 2 | 0 |
| Modal System | 4 | 4 | 0 |
| Modal Pop-ups | 11 | 11 | 0 |
| Click Delegation | 1 | 1 | 0 |
| Chrome/Layout | 6 | 6 | 0 |
| Motion/GSAP | 6 | 6 | 0 |
| Home | 4 | 4 | 0 |
| Shop | 8 | 8 | 0 |
| Product | 15 | 15 | 0 |
| Cart/Checkout | 10 | 10 | 0 |
| Search | 4 | 4 | 0 |
| Category | 2 | 2 | 0 |
| Contact | 2 | 2 | 0 |
| Icons | 1 | 1 | 0 |
| **TOTAL** | **88** | **88** | **0** |

All 88 interactions from the original `store.js` have been mapped to React implementations in Phase 3.

## Codex acceptance review

The 88 rows above are a source-to-UI inventory. The historical implemented count does not represent 88 independently executed browser tests or complete transactional services.

| Classification | Examples and evidence |
|---|---|
| UI or client-state interaction | Hero controls, modal open/close, local cart and wishlist, rail controls, disclosure panels, animation hooks, navigation. Unit and browser coverage is recorded in PHASE_3_TEST_REPORT.md. |
| Backend-supported | Catalogue and detail reads, search and filters, category product paging, homepage data and GridFS media. Staff authentication endpoints exist separately from the customer login dialog. |
| UI handoffs or previews | Customer login, video-call scheduling, serviceability, ring sizing, enquiry, voucher and gift panels. WhatsApp links require the customer to send the message. |
| Deferred transactional behaviour | Customer authentication and account persistence, offer redemption, bookings, checkout, payment, order creation and fulfilment. A final checkout click reports availability and leaves local cart items intact. A direct confirmation hash cannot show order success. |

Full browser execution of every mapped interaction is pending. The earlier 0 deferred count applies only to the historical mapping.
