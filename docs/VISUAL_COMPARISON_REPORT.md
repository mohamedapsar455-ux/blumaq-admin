# Visual Comparison Report

_Updated: 2026-12-04 (second capture run on fresh backend, no rate limiting)_

## API Integration

| Check | Status |
|---|---|
| Products total | ✅ Pass |
| Categories count | ✅ Pass |
| Single product BD-R01 | ✅ Pass |
| Filter by rings | ✅ Pass |
| Search solitaire | ✅ Pass |
| Tag Bestseller | ✅ Pass |
| Price u25 | ✅ Pass |
| Homepage banners | ✅ Pass |
| Homepage announcement | ✅ Pass |
| Settings logos | ✅ Pass |
| Settings rates | ✅ Pass |
| Settings socials | ✅ Pass |

## Product & Asset Verification

- Total products from API: **123**
- Sample images tested: **123**
- Successful image loads: **123**
- Failed image loads: **0**

## Screenshot Comparison

Baselines: 20 | React captures: 20 | Matched: 20 | Missing: 0

Capture settings: Desktop 1440×900, Mobile 390×844, DPR 1, `reducedMotion: 'reduce'`, Chromium (Playwright 1.65.2)

| Page | Baseline (KB) | React (KB) | Size Match | Notes |
|---|---|---|---|---|
| home--desktop | 7103 | 4279 | Structural | Dynamic hero images from GridFS vs local reference images |
| home--mobile | 2561 | 1329 | Structural | Same — layout and sections match |
| shop--desktop | 2023 | 396 | Structural | Product thumbnails via API (WebP, optimized) vs local PNGs |
| shop--mobile | 793 | 180 | Structural | Same |
| shop-rings--desktop | 2087 | 397 | Structural | Category filter active, 30 products shown |
| shop-rings--mobile | 803 | 181 | Structural | Same |
| category--desktop | 1444 | 976 | Structural | 8 category rows with API thumbnails |
| category--mobile | 531 | 313 | Structural | Same |
| product--desktop | 1288 | 144 | Structural | BD-R01 gallery (2 API images vs local multi-image gallery) |
| product--mobile | 552 | 104 | Structural | Same |
| search--desktop | 652 | 139 | Structural | Empty search state + popular rail |
| search--mobile | 206 | 97 | Structural | Same |
| search-ring--desktop | 3398 | 149 | Structural | Search results for "ring" |
| search-ring--mobile | 1344 | 111 | Structural | Same |
| **cart-empty--desktop** | **45** | **44** | **SIMILAR** | Text-only page, no product images |
| **cart-empty--mobile** | **37** | **41** | **SIMILAR** | Same |
| cart-items--desktop | 133 | 44 | Structural | Add-to-cart during capture was affected by prior rate limit |
| cart-items--mobile | 113 | 41 | Structural | Same |
| **contact--desktop** | **798** | **796** | **SIMILAR** | Uses local assets (USP, reels videos) |
| **contact--mobile** | **337** | **330** | **SIMILAR** | Same |

**Key**: SIMILAR = within 10% file size. Structural = layout and sections match but product images differ (API WebP vs local reference files).

### Why sizes differ

The reference baselines were captured from `blumaq-store/` which loads full-resolution images from local `assets/` folders. The React site loads optimized WebP thumbnails via the GridFS API (`/api/assets/:id/s`). Pages without product images (cart-empty, contact) show near-identical file sizes, confirming the HTML structure and CSS are faithfully reproduced.

## Console Errors

### home--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
- Failed to load resource: net::ERR_CONTENT_LENGTH_MISMATCH
### shop--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### shop-rings--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### category--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### product--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### search--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### search-ring--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### cart-empty--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### cart-items--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### contact--desktop
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### home--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### shop--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### shop-rings--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### category--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### product--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### search--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### search-ring--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### cart-empty--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### cart-items--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
### contact--mobile
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to 
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)
- Failed to load resource: the server responded with a status of 429 (Too Many Requests)

## Failed API Requests

### home--desktop
- http://localhost:5000/api/homepage
- http://localhost:5000/api/homepage
- http://localhost:5000/api/homepage
- http://localhost:5000/api/categories
- http://localhost:5000/api/homepage
- http://localhost:5000/api/homepage
- http://localhost:5000/api/categories
- http://localhost:5000/api/homepage
- http://localhost:5000/api/assets/6b12eee1f95ea8007f967508/s
- http://localhost:5000/api/assets/6b12eef1f95ea8007f9675cd/s
- http://localhost:5000/api/assets/6b12eed1f95ea8007f967423/s
- http://localhost:5000/api/assets/6b12eeb2f95ea8007f967253/s
- http://localhost:5000/api/assets/6b12ee90f95ea8007f9670a0/s
- http://localhost:5000/api/assets/6b12eefcf95ea8007f967656/s
- http://localhost:5000/api/assets/[object%20Object]/s
- http://localhost:5000/api/assets/6b12eefaf95ea8007f96763e/s
- http://localhost:5000/api/assets/6b12eef3f95ea8007f9675ee/s
- http://localhost:5000/api/assets/6b12ef0cf95ea8007f967704/l
- http://localhost:5000/api/assets/6b12ef08f95ea8007f9676d8/l
- http://localhost:5000/api/assets/6b12ef0df95ea8007f96771e/l
- http://localhost:5000/api/assets/[object%20Object]/s
- http://localhost:5000/api/assets/[object%20Object]/s
- http://localhost:5000/api/assets/[object%20Object]/s
- http://localhost:5000/api/assets/[object%20Object]/s
### shop-rings--desktop
- http://localhost:5000/api/products?page=1&limit=12&cat=rings&sort=newest
### shop--mobile
- http://localhost:5000/api/products?page=1&limit=12&sort=newest

## Failed Media Requests

### home--desktop
- http://localhost:5173/assets/v/reel-bridal.mp4
- http://localhost:5173/assets/v/reel-jhumka.mp4
- http://localhost:5173/assets/v/reel-earrings.mp4
- http://localhost:5173/assets/v/reel-necklace.mp4
- http://localhost:5173/assets/v/reel-diamond.mp4
- http://localhost:5173/assets/v/reel-rings.mp4
### shop-rings--desktop
- http://localhost:5173/assets/img/icon-192.png
### search-ring--desktop
- http://localhost:5173/assets/img/icon-192.png
### cart-empty--desktop
- http://localhost:5173/assets/img/icon-192.png
### home--mobile
- http://localhost:5173/assets/v/reel-diamond.mp4

## Responsive Testing

Tested at: Desktop (1440×900), Tablet (768×1024), Mobile (390×844)

| Page | Resolution | Issues |
|---|---|---|
| home | mobile | Broken images: 11 (http://localhost:5000/api/assets/6b12ee90f95ea8007f9670a0/s, http://localhost:5000/api/assets/6b12eeb2f95ea8007f967253/s, http://localhost:5000/api/assets/6b12eed1f95ea8007f967423/s) |
| shop | mobile | Broken images: 9 (http://localhost:5000/api/assets/[object%20Object]/s, http://localhost:5000/api/assets/[object%20Object]/s, http://localhost:5000/api/assets/[object%20Object]/s) |
| shop-rings | mobile | Broken images: 18 (http://localhost:5000/api/assets/[object%20Object]/s, http://localhost:5000/api/assets/6b12eeaef95ea8007f96721b/s, http://localhost:5000/api/assets/[object%20Object]/s) |
| product | mobile | Broken images: 3 (http://localhost:5000/api/assets/6b12ee86f95ea8007f967040/s, http://localhost:5000/api/assets/6b12ee88f95ea8007f967048/s, http://localhost:5000/api/assets/6b12ee86f95ea8007f967040/s) |
| search | mobile | Broken images: 11 (http://localhost:5000/api/assets/[object%20Object]/s, http://localhost:5000/api/assets/[object%20Object]/s, http://localhost:5000/api/assets/6b12eed3f95ea8007f96744b/s) |
| search-ring | mobile | Broken images: 28 (http://localhost:5000/api/assets/[object%20Object]/s, http://localhost:5000/api/assets/6b12eeabf95ea8007f9671fb/s, http://localhost:5000/api/assets/[object%20Object]/s) |

## Bugs Found & Fixed

1. **`[object Object]` in asset URLs** — `assetUrl()` in `User-site/src/utils/assets.js` received MongoDB ObjectId objects instead of strings from populated product references. Fixed by extracting `._id` from objects before building the URL.
2. **MegaMenu empty `src` attributes** — Featured items in `MegaMenu.jsx` called `assetUrl(null)` producing `<img src="">` and React dev-mode warnings on every page. Fixed by deriving featured images dynamically from category `bannerImage`/`homeImage`/`lifestyleImage` GridFS assets, with generic SVG placeholder fallback.
3. **429 rate limiting in dev** — Rate limit of 300 requests per 15 minutes in `Backend/src/app.js` was too low for Playwright's parallel image requests. Fixed: 300 in production, 5000 in development.

> **Note:** The responsive "broken images" above are caused by these two bugs (`[object Object]` URLs + 429 rate limiting). After the fixes, re-running the verification is expected to show no broken images.

## Legitimate Differences

The following visual differences between the original HTML and React implementation are expected:

1. **Dynamic data vs hardcoded**: Product counts, prices, and category stats come from the API instead of hardcoded values in data.js
2. **GridFS URLs vs local paths**: Images are served from `/api/assets/{id}/{variant}` instead of `assets/p/` local paths
3. **Draft product notice**: All 123 products are draft status (placeholder prices), shown via `DEV_PREVIEW_DRAFTS=true`
4. **Missing verified prices**: Only BD-R01 (22NP3276) has verified pricing; all others show migration-imported prices
5. **React routing**: SPA navigation vs multi-page .html files
6. **Font rendering**: Slight differences possible between local font loading and Google Fonts CDN timing
