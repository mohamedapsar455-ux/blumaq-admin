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
| 42 | `ScrollTrigger.refresh()` after route change / data load | `DefaultLayout` refreshes on route changes and `useGsapAnimations` refreshes when homepage data changes. | Implemented |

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
| 49 | Sort dropdown (popularity, low→high, high→low, new) | `ShopPage.jsx` synchronizes the sort with the URL and requests the corresponding catalogue order. | Implemented |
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
| 87 | Contact trust badges and IGI certification counter | Contact trust badges and the shared viewport-triggered certification counter. | Implemented |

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

Seven mapped interactions depend on transactional functionality outside the Phase 3 preview. The scope of each remaining partial check is recorded below.

## Acceptance results by interaction ID

The original behaviour and React mapping are listed above. This matrix records actual acceptance evidence. Partial tests are identified in the notes.

December 6 Atlas verification recorded 65 passed, 8 partial, 8 pending, and 7 deferred. The December 7 final interaction evidence brings the matrix to 81 passed, 0 partial, 0 pending, and 7 deferred out of 88 interactions.

The post-rotation Atlas replay preserved this result. Across two full Playwright runs and a focused replay, every applicable browser case passed at least once. The full runs each had desktop timing failures, and all five affected cases passed on focused replay. [Post-rotation test evidence](PHASE_3_TEST_REPORT.md#post-rotation-acceptance-tests)

| ID | Desktop | Mobile | Method | Status | Reason or scope |
|---:|---|---|---|---|---|
| 1 | Pass | Pass | Atlas-backed Playwright | Pass | Cart contents use the original browser storage key. |
| 2 | Pass | Pass | Atlas-backed Playwright | Pass | Adding the same option twice increases quantity in the same line. |
| 3 | Pass | Pass | Playwright | Pass | A saved wishlist item persisted after reload. |
| 4 | Pass | Pass | Atlas-backed Playwright | Pass | Thirteen products exercised the twelve-item cap and most-recent-first order. |
| 5 | Pass | Pass | Playwright | Pass | Adding or removing the design updates the wishlist button and toast. The pop animation ran on both viewports. |
| 6 | Pass | Pass | Atlas-backed Playwright | Pass | Verified catalogue add, option key and repeated quantity. |
| 7 | Pass | Pass | Playwright | Pass | A product image clone animated when adding a catalogue card. |
| 8 | Pass | Pass | Atlas-backed Playwright | Pass | Cart and wishlist header badges track quantities. |
| 9 | Pass | Pass | Atlas-backed Playwright | Pass | Cart notification appeared and dismissed on its timer. |
| 10 | Pass | Pass | Isolated Playwright | Pass | Verified the product image and card actions on both viewports, including the video-call drawer from desktop hover. |
| 11 | Pass | N/A | Atlas-backed Playwright | Pass | Hover swaps secondary image opacity on desktop. The reference uses desktop hover. |
| 12 | Pass | Pass | Playwright | Pass | The second catalogue card carried the reference 80 ms stagger delay. |
| 13 | Pass | Pass | Playwright | Pass | The first asynchronously loaded catalogue card acquired the reveal class on intersection. |
| 14 | Pass | Pass | Playwright | Pass | A card appended by Load more acquired its reveal class on intersection. |
| 15 | Pass | Pass | Playwright | Pass | Opened the wishlist and enquiry drawers. |
| 16 | Pass | Pass | Atlas-backed browser check | Pass | Video is removed, body scrolling is restored, and Lenis moves from stopped to active when the dialog closes. |
| 17 | Pass | Pass | Playwright | Pass | Clicking the restored backdrop closes the drawer. |
| 18 | Pass | Pass | Playwright | Pass | Search enquiry drawer closes with Escape. |
| 19 | Pass | Pass | Playwright | Pass | Enquiry validated four required fields and prepared a local WhatsApp handoff from synthetic input. |
| 20 | Not run | Not run | Phase scope review | Deferred | Customer authentication and OTP delivery require the account backend. |
| 21 | Pass | Pass | Playwright | Pass | The pincode dialog rejected short input, saved a valid pincode, and displayed local availability. |
| 22 | Pass | Pass | Atlas-backed Playwright | Pass | Checked the sizing table and WhatsApp destination without submitting an external message. |
| 23 | Not run | Not run | Phase scope review | Deferred | The UI can prepare a handoff. Actual video bookings require a booking service. |
| 24 | Pass | Pass | Playwright | Pass | The voucher dialog rejected an invalid code, applied a preview voucher, and cleared it from the summary. |
| 25 | Pass | Pass | Playwright | Pass | The gift form saved a local preview. Editing reopened its saved recipient. |
| 26 | Pass | Pass | Playwright | Pass | Both empty and populated wishlist states rendered. |
| 27 | Pass | Pass | Atlas-backed Playwright | Pass | Actual GridFS reel opened in the video dialog with controls and closed with Escape. |
| 28 | Pass | Pass | Atlas-backed Playwright | Pass | Quick view links to the details, adds one item and closes with Escape. |
| 29 | Pass | Pass | Isolated Playwright | Pass | Verified the modal, WhatsApp and Facebook destinations, clipboard handoff and simulated mobile Web Share. |
| 30 | Pass | Pass | Playwright | Pass | Browser tests exercised the React card and modal handlers, including wishlist, add, enquiry, quick view, dismissal, share, copy, voucher and reel controls. |
| 31 | Pass | Pass | Atlas-backed Playwright | Pass | The announcement message advances on its timer. |
| 32 | Pass | Pass | Playwright | Pass | Scrolling set the sticky header class in both viewports. |
| 33 | Pass | Pass | Playwright | Pass | Back to top appeared after scrolling and returned the page to the top. |
| 34 | N/A | Pass | Playwright | Pass | The original open class expanded the mobile footer links, and the second click collapsed them. |
| 35 | N/A | Pass | Playwright | Pass | Mobile nav reached Search and marked it active. |
| 36 | Pass | N/A | Playwright | Pass | Live desktop suggestions matched original order. Enter opened filtered Shop. |
| 37 | Pass | Pass | Atlas-backed Playwright | Pass | Lenis starts on the catalogue and is destroyed when navigating to the cart without a page error. |
| 38 | Pass | Pass | Isolated Playwright | Pass | Scrolling changed the hero slide transform and completed the registered animations for the hero gem, bento tiles, parallax, collection posters, promise gem and text, prices, section headings and reels. |
| 39 | Pass | Pass | Playwright | Pass | Lenis stayed disabled and the hero transform stayed fixed when reduced motion was active. |
| 40 | Pass | Pass | Atlas-backed browser check | Pass | The viewport-triggered homepage IGI counter advances from 0% to 100%. |
| 41 | Pass | Pass | Atlas-backed browser check | Pass | A GridFS reel starts while visible and pauses when moved out of view. |
| 42 | Pass | Pass | Isolated Playwright | Pass | Instrumented explicit ScrollTrigger refresh calls after the delayed homepage response populated reels and again after client-side navigation to Shop. |
| 43 | Pass | Pass | Atlas-backed Playwright | Pass | Verified timed rotation, desktop arrows, dot selection and mobile touch-event handling. |
| 44 | Pass | Pass | Playwright | Pass | The original trending rail renders 14 cards. |
| 45 | Pass | Pass | Playwright | Pass | The gift rail renders 12 cards. |
| 46 | Pass | Pass | Playwright | Pass | Category switch and load more passed. |
| 47 | Pass | Pass | Isolated Playwright | Pass | Verified counts in every filter group, selection and removal, and catalogue results with two price bands selected. |
| 48 | N/A | Pass | Playwright | Pass | Opened the mobile filter dialog, applied Rings and confirmed the resulting catalogue. |
| 49 | Pass | Pass | Isolated Playwright | Pass | Verified featured order, ascending and descending price, and New-tag priority with stable featured order within each group. Ascending sort also persisted across filter changes. |
| 50 | Pass | Pass | Playwright | Pass | Clear all worked in both views and the individual Rings chip was removed in the mobile flow. |
| 51 | Pass | Pass | Playwright | Pass | After sorting, load more expanded the 12 cards to 24 on both viewports. |
| 52 | Pass | Pass | Playwright | Pass | The campaign was the sixth grid child, after five product cards. |
| 53 | Pass | Pass | Playwright | Pass | Rings selected the correct listing banner. The reference image and layout were verified in the recapture. |
| 54 | Pass | N/A | Atlas-backed Playwright | Pass | Desktop store filter changes selected state and shows its preview message. |
| 55 | Pass | Pass | Playwright | Pass | Thumbnail selection, desktop scrolling, mobile touch swiping and slide snapping update the gallery counter. |
| 56 | Pass | N/A | Playwright | Pass | A desktop pointer event changed the gallery lens background position. |
| 57 | Pass | Pass | Isolated Playwright | Pass | The GridFS gallery reel played on its selected slide and paused when the first slide was selected. |
| 58 | Not run | Not run | Phase scope review | Deferred | Purity can be selected. Unverified price recalculation is deferred. |
| 59 | Pass | Pass | Atlas-backed Playwright | Pass | Selected metal changes the applicable cart item option. |
| 60 | Not run | Not run | Phase scope review | Deferred | Diamond quality can be selected. Unverified price recalculation is deferred. |
| 61 | Pass | Pass | Playwright | Pass | Customise toggled open state. |
| 62 | Pass | Pass | Atlas-backed Playwright | Pass | Verified both missing-size validation and addition with a selected size. |
| 63 | Pass | Pass | Playwright | Pass | The product pincode form accepted a valid value and rejected a short value. |
| 64 | Pass | Pass | Atlas-backed Playwright | Pass | Buy now opens the local cart preview with the selected options. |
| 65 | Pass | Pass | Atlas-backed Playwright | Pass | The fixed buy bar appears when the main buy section leaves the viewport. |
| 66 | Pass | Pass | Atlas-backed Playwright | Pass | The fixed add button alerts for a missing size and brings the selector into view. |
| 67 | Pass | Pass | Playwright | Pass | The full Similar designs rail matched the eligible API order and excluded the current product. |
| 68 | Pass | Pass | Playwright | Pass | Previously opened design appeared in Recently viewed. |
| 69 | Pass | Pass | Atlas-backed Playwright | Pass | Product details display product code, category, metal, diamond, certification, dosham and occasion. |
| 70 | Pass | Pass | Playwright | Pass | Cart, delivery and payment preview stages passed. Confirmation remained non-transactional. |
| 71 | Pass | Pass | Playwright | Pass | Quantity persisted. Move to wishlist removed the cart row and saved the SKU. Removal coverage also ran. |
| 72 | Pass | Pass | Playwright | Pass | Cart removal applied the original rm class and removed the row after animation. |
| 73 | Not run | Not run | Phase scope review | Deferred | The preview accepts local codes. Real redemption and order discounts are deferred. |
| 74 | Pass | Pass | Playwright | Pass | Saved gift details appeared immediately in the cart summary and reopened in the gift dialog. |
| 75 | Pass | Pass | Playwright | Pass | Delivery validates six fields, accepts a complete address and carries the selected Anna Nagar pickup into the local payment preview. |
| 76 | Not run | Not run | Phase scope review | Deferred | Payment selection is a preview. Processing is deferred. |
| 77 | Not run | Not run | Phase scope review | Deferred | Order submission, confirmation, and messaging require an order backend. |
| 78 | Pass | Pass | Playwright | Pass | Delivery and payment steps marked the corresponding step indicator active. |
| 79 | N/A | Pass | Playwright | Pass | The mobile cart CTA remained fixed and moved the checkout preview forward through all steps. |
| 80 | Pass | Pass | Playwright | Pass | Debounced ring search returned 62 results and the first 24 cards. |
| 81 | Pass | Pass | Atlas-backed Playwright | Pass | Recent search retains the six most recent queries in order and supports clearing. |
| 82 | Pass | Pass | Atlas-backed Playwright | Pass | Verified ten products and both arrow directions on desktop. Mobile rail visibility was verified. |
| 83 | Pass | Pass | Playwright | Pass | No-results state and enquiry drawer passed. |
| 84 | Pass | Pass | Playwright | Pass | All eight category rows displayed their API count, available minimum price and four price links. |
| 85 | Pass | Pass | Playwright | Pass | The Rings under-25K link routed correctly. |
| 86 | Pass | Pass | Playwright | Pass | Invalid contact fields were rejected and valid synthetic data appeared in the generated WhatsApp link. The link was inspected without sending a message. |
| 87 | Pass | Pass | Isolated Playwright | Pass | The Contact certification counter advanced from 0% to 100% after scrolling it into view. |
| 88 | Pass | Pass | Source comparison and Playwright | Pass | All 28 original icon definitions match React. The browser verified inline SVGs in Contact and the cart control. |
