# Homepage Section Reconciliation

_Phase 2 created 15 HomepageSection documents. Phase 3 has 13 homepage components in `<main>`. This document explains the mapping._

## Why 15 ≠ 13

Two of the 15 HomepageSection records are **layout chrome**, not homepage-specific sections:

| DB record | Rendered by | Location |
|---|---|---|
| `promo_strip` (order 0) | `AnnouncementBar.jsx` | `DefaultLayout.jsx` — appears on every page |
| `seo_block` (order 14) | `SeoSection.jsx` | `DefaultLayout.jsx` — appears on every page |

The remaining 13 DB records map 1-to-1 to the 13 components rendered inside `HomePage.jsx`'s `<main>`.

Additionally, the **Hero Slider** is not a HomepageSection record — it uses `Banner` documents (type `hero`), fetched alongside other homepage data via `GET /api/homepage`.

## Full Section Mapping

| # | Original HTML Section | MongoDB Document | React Component | API Data Source | Asset Source | Status |
|---|---|---|---|---|---|---|
| 0 | Announcement bar (`.promo` in header) | HomepageSection `promo_strip` (order 0) + Announcement | `AnnouncementBar.jsx` | `GET /api/homepage` → `announcement` | n/a (text only) | ✅ Implemented (layout chrome) |
| 1 | Hero slider (`.hero`, 3 slides, line 35) | Banner × 3 (type `hero`) | `HeroSlider.jsx` | `GET /api/homepage` → `banners` | GridFS (gem images, scatter, model photos) | ✅ Implemented |
| 2 | Stories strip (`.stories`, 9 circles, line 44) | HomepageSection `stories` (order 1) + Category | `StoriesStrip.jsx` | `GET /api/categories` via `useSiteData` | GridFS (category thumbImage) + local fallback | ✅ Implemented |
| 3 | Bento grid (`.bento`, 8 tiles, line 46) | HomepageSection `bento` (order 2) + Category | `BentoGrid.jsx` | `GET /api/categories` via `useSiteData` | GridFS (category bannerImage / homeImage) + local fallback | ✅ Implemented |
| 4 | Trending rail (`#trend`, line 48) | HomepageSection `trending` (order 3) | `ProductRail.jsx` (id="trend") | `GET /api/homepage` → `trending` | GridFS (product images via ProductCard) | ✅ Implemented |
| 5 | Promo duo (`.duo`, 2 banners, line 51) | HomepageSection `promo_duo` (order 4) | `PromoDuo.jsx` | Hardcoded content (matches reference HTML) | Local (banner images copied from reference) | ✅ Implemented |
| 6 | Collection posters (`.posters`, 6 cards, line 56) | HomepageSection `posters` (order 5) | `PosterStrip.jsx` | Hardcoded content (matches reference HTML) | Local (banner images copied from reference) | ✅ Implemented |
| 7 | Promise band (`.band`, spinning gem, line 58) | HomepageSection `promise_band` (order 6) | `PromiseBand.jsx` | Hardcoded content (matches reference HTML) | Local (`dia-2.webp` copied from reference) | ✅ Implemented |
| 8 | Price grid (`.prices`, 5 tiles, line 64) | HomepageSection `prices` (order 7) | `PriceGrid.jsx` | Hardcoded content (price ranges are fixed) | n/a (text + links only) | ✅ Implemented |
| 9 | Gifts rail (`#gifts`, line 66) | HomepageSection `gifts` (order 8) | `ProductRail.jsx` (id="gifts") | `GET /api/products?price=u25` via `useHomepageData` | GridFS (product images via ProductCard) | ✅ Implemented |
| 10 | Recommended feed (`#recos`, chips + grid, line 69) | HomepageSection `recommended` (order 9) | `RecommendedFeed.jsx` | `GET /api/products?cat=...` (per chip) | GridFS (product images via ProductCard) | ✅ Implemented |
| 11 | USP counters (`.usp`, 4 stats, line 73) | HomepageSection `usp` (order 10) | `UspCounters.jsx` | Hardcoded content (matches reference HTML) | n/a (SVG icons + animated counters) | ✅ Implemented |
| 12 | 4Cs cards (`.know`, 4 images, line 80) | HomepageSection `know_4cs` (order 11) | `FourCs.jsx` | Hardcoded content (matches reference HTML) | Local (`4c-*.webp` copied from reference) | ✅ Implemented |
| 13 | Reels strip (`.reels`, 6 videos, line 82) | HomepageSection `reels` (order 12, `videos[]` with GridFS refs) | `ReelsStrip.jsx` | Hardcoded content (Phase 3 uses local copies) | Local (`reel-*.mp4/.jpg` copied from reference) | ✅ Implemented |
| 14 | Store block (`.store`, line 84) | HomepageSection `store_block` (order 13) | `StoreBlock.jsx` | Hardcoded content (matches reference HTML) | Local (`model-red.webp` copied from reference) | ✅ Implemented |
| 15 | SEO section (`.seo`, line 87, outside `<main>`) | HomepageSection `seo_block` (order 14) | `SeoSection.jsx` | Hardcoded content (matches reference HTML) | n/a (text + links only) | ✅ Implemented (layout chrome) |

## Section order verification

| Position | Reference HTML | React (HomePage.jsx) | Match |
|---|---|---|---|
| 1 | Hero slider | `<HeroSlider />` | ✅ |
| 2 | Stories strip | `<StoriesStrip />` | ✅ |
| 3 | Bento grid | `<BentoGrid />` | ✅ |
| 4 | Trending rail | `<ProductRail id="trend" />` | ✅ |
| 5 | Promo duo | `<PromoDuo />` | ✅ |
| 6 | Collection posters | `<PosterStrip />` | ✅ |
| 7 | Promise band | `<PromiseBand />` | ✅ |
| 8 | Price grid | `<PriceGrid />` | ✅ |
| 9 | Gifts rail | `<ProductRail id="gifts" />` | ✅ |
| 10 | Recommended feed | `<RecommendedFeed />` | ✅ |
| 11 | USP counters | `<UspCounters />` | ✅ |
| 12 | 4Cs | `<FourCs />` | ✅ |
| 13 | Reels | `<ReelsStrip />` | ✅ |
| 14 | Store block | `<StoreBlock />` | ✅ |

## Notes on "hardcoded" vs "dynamic" content

Several sections (PromoDuo, PosterStrip, PromiseBand, PriceGrid, FourCs, ReelsStrip, StoreBlock, UspCounters, SeoSection) use **hardcoded content in React that matches the reference HTML exactly**. The corresponding HomepageSection DB records store headings and metadata but the React components don't yet read from them — they reproduce the reference content directly.

**Phase 4** (Dynamic Customer Website) will wire these components to read their content from `GET /api/homepage` → `sections[]`, replacing the hardcoded text with API data. The DB records already exist for this transition.

Sections that are **already dynamic** in Phase 3:
- **HeroSlider** — reads banners from `GET /api/homepage`
- **StoriesStrip** — reads categories from `GET /api/categories`
- **BentoGrid** — reads categories from `GET /api/categories`
- **ProductRail (trending)** — reads products from `GET /api/homepage` → `trending`
- **ProductRail (gifts)** — reads products from `GET /api/products?price=u25`
- **RecommendedFeed** — reads products from `GET /api/products?cat=...`

No original homepage content has been omitted.
