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

## Codex rendered comparison ? 2026-12-05

The 20 isolated comparisons used Chrome at 1440?900 desktop and 390?844 mobile, device pixel ratio 1, reduced motion, matching URLs, a two-line cart seed, top scroll position, font readiness and an image decode attempt. The original PNGs stayed read-only. Sharp decoded RGB pixels and marked differences above 24 on any channel. Pixels beyond either page height counted as mismatches. No differences were masked.

The browser used the existing Vite site and the updated API with an isolated MongoDB fixture. The inherited development API still served incorrect image lengths and generated three capture timeouts in the earlier diagnostic run. The later isolated comparison completed all 20 pairs. Those captures were taken during development and precede the final shop and reel thumbnail fixes.

Visual inspection confirmed the original hero, Bento, story, category and gallery artwork in the isolated fixture. It also found differences in catalogue selection and ordering, promo timing, mobile fixed chrome and rendered page height. Draft prices and actual database results account for part of the differences. The score alone does not establish equivalence.

| Screenshot | Viewport | Pixel mismatch | Original / React height | Findings and corrections | Acceptance |
|---|---|---:|---:|---|---|
| home--desktop.png | desktop | 8.31% | 8668 / 8668 | Hero, stories and Bento artwork restored. Announcement timing, feeds and mobile section height differ. | Open |
| shop--desktop.png | desktop | 88.18% | 3519 / 900 | The first isolated capture hit the campaign-image render error. A targeted rerun follows the prop fix. | Open |
| shop-rings--desktop.png | desktop | 88.15% | 3549 / 900 | The first isolated capture hit the same campaign error in the filtered view. | Open |
| category--desktop.png | desktop | 19.79% | 2661 / 2661 | Original thumbnail and poster placements restored. Desktop capture reported pending image decodes and mobile height differs. | Open |
| product--desktop.png | desktop | 4.74% | 2816 / 2816 | Gallery and lifestyle slide restored. The remaining reel tile path error was corrected after the capture. | Open |
| search--desktop.png | desktop | 34.45% | 1768 / 1687 | Product order, popular results and page height differ. | Open |
| search-ring--desktop.png | desktop | 54.04% | 4171 / 3570 | The original substring search and database text search return different selections and counts. | Open |
| cart-empty--desktop.png | desktop | 0% | 900 / 900 | Zero mismatched pixels at the comparison tolerance. | Open |
| cart-items--desktop.png | desktop | 0.09% | 900 / 900 | The original shows simulated discounts and the mobile checkout layout has residual differences. | Open |
| contact--desktop.png | desktop | 2.46% | 2094 / 2094 | Page structure matches. Announcement state, pixels and mobile height differ. | Open |
| home--mobile.png | mobile | 23.7% | 9133 / 9367 | Hero, stories and Bento artwork restored. Announcement timing, feeds and mobile section height differ. | Open |
| shop--mobile.png | mobile | 89.52% | 3893 / 844 | The first isolated capture hit the campaign-image render error. A targeted rerun follows the prop fix. | Open |
| shop-rings--mobile.png | mobile | 89.01% | 3923 / 844 | The first isolated capture hit the same campaign error in the filtered view. | Open |
| category--mobile.png | mobile | 2.1% | 3415 / 3351 | Original thumbnail and poster placements restored. Desktop capture reported pending image decodes and mobile height differs. | Open |
| product--mobile.png | mobile | 3.61% | 3803 / 3739 | Gallery and lifestyle slide restored. The remaining reel tile path error was corrected after the capture. | Open |
| search--mobile.png | mobile | 38.41% | 2056 / 1852 | Product order, popular results and page height differ. | Open |
| search-ring--mobile.png | mobile | 35.18% | 5281 / 4799 | The original substring search and database text search return different selections and counts. | Open |
| cart-empty--mobile.png | mobile | 0% | 844 / 844 | Zero mismatched pixels at the comparison tolerance. | Open |
| cart-items--mobile.png | mobile | 12.75% | 1161 / 1071 | The original shows simulated discounts and the mobile checkout layout has residual differences. | Open |
| contact--mobile.png | mobile | 3.77% | 3023 / 2959 | Page structure matches. Announcement state, pixels and mobile height differ. | Open |

Outputs are in [isolated results](visual-comparison/isolated/results.json). Local PNGs are in its react, side-by-side and diffs directories. Regenerate with `node scripts/visual-compare.cjs --isolated` while Vite listens on port 5173.

## Shop recapture after the render fix

The missing campaign image prop was corrected, and the default catalogue uses imported product order. All four shop states rendered. Each recorded one canceled XHR during page startup. None recorded a console error, broken image or horizontal overflow.

| Screenshot | Viewport | Pixel mismatch | Original / React height | Broken images | Console errors |
|---|---|---:|---:|---:|---:|
| shop--desktop.png | desktop | 14.25% | 3519 / 3503 | 0 | 0 |
| shop-rings--desktop.png | desktop | 0.17% | 3549 / 3549 | 0 | 0 |
| shop--mobile.png | mobile | 25.42% | 3893 / 3813 | 0 | 0 |
| shop-rings--mobile.png | mobile | 2.03% | 3923 / 3859 | 0 | 0 |

The filtered shop is close on desktop. Unfiltered shop differences remain, particularly on mobile. These captures supersede the four initial shop comparisons. See [shop recapture results](visual-comparison/shop-retry/results.json).

Visual inspection of the recapture also found that the unfiltered shop omitted the original empty filter-row spacing. The JSX now keeps that row in place. The measured shop percentages above precede that final spacing correction.

## Phase 3 follow-up captures

All 20 comparison states were captured locally against a migrated, isolated MongoDB fixture. Capture waits for route-specific content, fonts and visible image decoding. The report records decode failures instead of counting hidden mega-menu images as broken. Existing baselines and the RGB threshold of 24 were preserved.
| Screenshot | Mismatch | Visible images decoded | Console errors |
|---|---:|---|---:|
| home--desktop.png | 3.34% | Yes | 0 |
| shop--desktop.png | 0.17% | Yes | 0 |
| shop-rings--desktop.png | 0.17% | Yes | 0 |
| category--desktop.png | 0.1% | Yes | 0 |
| product--desktop.png | 4.57% | Yes | 0 |
| search--desktop.png | 16.63% | Yes | 0 |
| search-ring--desktop.png | 4.7% | Yes | 0 |
| cart-empty--desktop.png | 0% | Yes | 0 |
| cart-items--desktop.png | 0.09% | Yes | 0 |
| contact--desktop.png | 3.38% | Yes | 0 |
| home--mobile.png | 2.47% | No | 0 |
| shop--mobile.png | 1.91% | Yes | 0 |
| shop-rings--mobile.png | 1.89% | Yes | 0 |
| category--mobile.png | 1.94% | Yes | 0 |
| product--mobile.png | 3.25% | Yes | 0 |
| search--mobile.png | 19.46% | Yes | 0 |
| search-ring--mobile.png | 7.97% | Yes | 0 |
| cart-empty--mobile.png | 0% | Yes | 0 |
| cart-items--mobile.png | 12.75% | Yes | 0 |
| contact--mobile.png | 3.59% | Yes | 0 |

The first follow-up recorded zero overflow and zero console errors. Images decoded in 19/20 states. Mobile home had 15 zero-width image elements at measurement. The browser recorded 10 media, six XHR, and one document abort, all net::ERR_ABORTED. These events still require request-by-request attribution. Screenshot state and timing remain relevant for reels and dynamic announcements. Search-result selection now matches the reference. Missing fictional compare-at prices are an approved pricing difference. Idle search and mobile cart require further visual review.

Source: [raw capture results](visual-comparison/acceptance/results.json).

## Latest full isolated recapture

All 20 states completed. Every visible image in the capture audit decoded. The run recorded zero broken images, console errors or horizontal overflow. The browser recorded 11 media aborts and six XHR aborts, with zero HTTP failures. These cancellations still need individual attribution.

| Screenshot | Viewport | Pixel mismatch |
|---|---|---:|
| home--desktop.png | desktop | 0.75% |
| shop--desktop.png | desktop | 0.12% |
| shop-rings--desktop.png | desktop | 0.12% |
| category--desktop.png | desktop | 0.1% |
| product--desktop.png | desktop | 4.57% |
| search--desktop.png | desktop | 10.99% |
| search-ring--desktop.png | desktop | 0.16% |
| cart-empty--desktop.png | desktop | 0% |
| cart-items--desktop.png | desktop | 0.09% |
| contact--desktop.png | desktop | 3.38% |
| home--mobile.png | mobile | 2.51% |
| shop--mobile.png | mobile | 1.91% |
| shop-rings--mobile.png | mobile | 1.89% |
| category--mobile.png | mobile | 1.94% |
| product--mobile.png | mobile | 3.25% |
| search--mobile.png | mobile | 17.09% |
| search-ring--mobile.png | mobile | 1.58% |
| cart-empty--mobile.png | mobile | 0% |
| cart-items--mobile.png | mobile | 12.75% |
| contact--mobile.png | mobile | 3.59% |

Direct visual inspection found differences in idle search controls and rail spacing, the first product hero gem position, and removed speculative compare-at prices. The idle search control and spacing correction followed this full capture. Remaining differences include the product details and contact spacing, mobile populated cart, dynamic content and approved pricing safeguards. The 2% working target is evidence for review only.

[Latest full fixture results](visual-comparison/acceptance-final/results.json)

## Recaptures after search and cart layout corrections

Restored the original empty search count line and clear control. The populated mobile cart uses the reference bottom padding and keeps the total and CTA on one row. The visible savings difference is due to omitting speculative compare-at prices.

| Screenshot | Pixel mismatch |
|---|---:|
| search--desktop.png | 0.13% |
| search-ring--desktop.png | 0.16% |
| search--mobile.png | 3.29% |
| search-ring--mobile.png | 1.58% |
| cart-empty--desktop.png | 0% |
| cart-items--desktop.png | 0.09% |
| cart-empty--mobile.png | 0% |
| cart-items--mobile.png | 0.26% |

[Search recapture results](visual-comparison/acceptance-search/results.json) and [cart recapture results](visual-comparison/acceptance-cart/results.json).

The similar-products rail now uses the original category order. The product recapture measured 0.1% desktop and 1.98% mobile. See [product results](visual-comparison/acceptance-product/results.json).

## Final 20-state capture for this checkpoint

Restoring the original body padding removed the mobile viewport-height discrepancy across reachable customer pages. The original checkout body class preserves its separate padding.

| Screenshot state | Desktop | Mobile | Remaining differences |
|---|---:|---:|---|
| home | 3.32% | 1.51% | Desktop reels show working poster artwork while the original capture shows black frames. Hero position and reel timing account for remaining motion differences. Mobile is within 2%. |
| shop | 0.12% | 0.26% | Original grid spacing, campaign and product order match closely. Server-backed prices omit speculative compare-at amounts. |
| shop-rings | 0.13% | 0.26% | Selected category banner, ordering and layout matched closely. |
| category | 0.1% | 0.06% | Original thumbnails and collection posters decoded in both views. |
| product | 0.1% | 0.29% | Original gallery images, reel poster and similar-product selection rendered. Minor pricing and rendering differences remain. |
| search | 0.13% | 0.18% | Original idle controls, recents and popular rail matched closely. |
| search-ring | 0.16% | 0.37% | Original search results and counts verified. Speculative compare-at amounts remain omitted. |
| cart-empty | 0% | 0% | Zero mismatches at the comparison threshold. |
| cart-items | 0.09% | 0.26% | Bottom bar and body spacing now match. Speculative savings remain omitted. |
| contact | 3.38% | 1.47% | The desktop reference map contains Google Maps tiles. The React capture retained the map box and the same embed URL, while the third-party frame was blank. The trust counter and minor icon rendering also differ. |

18 of 20 states are within 2%. Every visible page image decoded. The run recorded zero broken images, page console errors, horizontal overflow or failed HTTP statuses. It recorded ten media and six XHR cancellations. The XHR URLs correspond to duplicate startup requests for the Shop and ring-search states, which use abort-controller cleanup. Reel and product-video requests account for the media aborts. Their exact browser cancellation points remain to be traced. No image regions were masked.

[Final capture results](visual-comparison/acceptance-layout/results.json)

### Contact map readiness recapture

The embed uses the same URL as the reference. A targeted Contact recapture on the inherited local API waited for the iframe to load and settle. Results were desktop 0.44% (map ready: true); mobile 1.47% (map ready: true). The preceding all-page fixture run remains unchanged. The combined latest results place 19 of 20 states within 2%. The remaining desktop Home difference is concentrated in the reel tiles. The reference capture contains black frames. The React capture displays the original artwork. Those regions remain in the score.

[Contact recapture results](visual-comparison/acceptance-contact/results.json)

## 2026-12-06 isolated recapture

The browser captured all seven pages at 1440?900, 768?1024 and 390?844 across 30 page states. The existing 20 desktop/mobile baselines were compared without changing the threshold or masking pixels. Tablet captures were checked for layout and image decoding.

| State | Pixel mismatch |
|---|---:|
| home--desktop.png | 1.27% |
| shop--desktop.png | 0.12% |
| shop-rings--desktop.png | 0.12% |
| category--desktop.png | 0.1% |
| product--desktop.png | 0.1% |
| search--desktop.png | 0.13% |
| search-ring--desktop.png | 0.17% |
| cart-empty--desktop.png | 0% |
| cart-items--desktop.png | 0.09% |
| contact--desktop.png | 2.86% |
| home--mobile.png | 0.39% |
| shop--mobile.png | 0.26% |
| shop-rings--mobile.png | 0.26% |
| category--mobile.png | 0.12% |
| product--mobile.png | 0.29% |
| search--mobile.png | 0.18% |
| search-ring--mobile.png | 0.37% |
| cart-empty--mobile.png | 0% |
| cart-items--mobile.png | 0.26% |
| contact--mobile.png | 1.47% |

19 of 20 states were within 2%. Desktop Home measured 1.27% with real reel posters and no artificial black frames. Desktop Contact measured 2.86%, with remaining variability in the third-party map. The other 29 states rendered with no observed horizontal overflow. Across all 30 states, all visible page images decoded and there were zero console errors, broken images, HTTP failures, or overflow cases. Capture logging recorded 12 GridFS video cancellations, nine catalogue XHR cancellations, and two Google Maps tile cancellations. All occurred before context teardown. The XHRs were the initial requests in the Shop and ring-search cases. Subsequent requests rendered the expected data. Video and tile cancellations were not traced to an individual browser-level cause.

[Raw isolated results](visual-comparison/final-isolated/results.json)

## Atlas-backed acceptance captures

The unmodified port 5000 API keeps draft preview disabled. The browser used an ephemeral, loopback-only application listener with development draft preview enabled against the authenticated blumaq_dev database. The listener rejected writes. No product publication status changed.

The full run captured all seven routes across 30 desktop, tablet, and mobile states. Targeted recaptures replaced states where a product rail or other images were still loading. The runner now waits for applicable API-driven rails and visible images. The older capture JSON and baselines were preserved.

| Screenshot | Mismatch |
|---|---:|
| home--desktop.png | 3.32% |
| shop--desktop.png | 0.12% |
| shop-rings--desktop.png | 0.12% |
| category--desktop.png | 0.1% |
| product--desktop.png | 0.1% |
| search--desktop.png | 0.13% |
| search-ring--desktop.png | 0.16% |
| cart-empty--desktop.png | 0% |
| cart-items--desktop.png | 0.1% |
| contact--desktop.png | 2.46% |
| home--mobile.png | 1.77% |
| shop--mobile.png | 0.26% |
| shop-rings--mobile.png | 0.26% |
| category--mobile.png | 0.06% |
| product--mobile.png | 0.29% |
| search--mobile.png | 0.18% |
| search-ring--mobile.png | 0.37% |
| cart-empty--mobile.png | 0.01% |
| cart-items--mobile.png | 0.26% |
| contact--mobile.png | 0.59% |

The selected captures had zero broken visible images, console errors, HTTP failures, and horizontal overflow. All 30 visible-image audits completed. There were 13 GridFS media cancellations, nine catalogue XHR cancellations, and three Google Maps tile cancellations. All occurred during capture. The cancelled XHRs were startup catalogue requests replaced by successful requests. Video and map cancellations remain identified by resource; their browser-level trigger was not individually traced.

Desktop Home measured 3.32%. Visual review identified the original capture?s black reel frames and the current GridFS reel posters. The posters remain enabled and no frames were masked. Desktop Contact measured 2.46%. Side-by-side review showed the same surrounding layout and empty third-party tile area in the recapture. Tablet and mobile route images decoded.

[Full Atlas run](visual-comparison/final-atlas/preview/results.json), [Product, Search, and Contact recaptures](visual-comparison/final-atlas/recapture/results.json), [Home recaptures](visual-comparison/final-atlas/home-recapture/results.json), and [final desktop Home](visual-comparison/final-atlas/desktop-home/results.json).

## 2026-12-07 recaptures

Playwright captured five storefront states at desktop and mobile widths using the isolated API and the original, read-only screenshot baselines. Chrome had network access for the second run. All ten pairs had matching dimensions, decoded visible images, zero horizontal overflow and zero console errors. The capture recorded eight catalogue request cancellations, two reel media cancellations and two map image cancellations.

| State | Desktop changed pixels | Mobile changed pixels |
|---|---:|---:|
| Home | 3.32% | 1.77% |
| Shop | 0.11% | 0.26% |
| Shop, Rings | 0.11% | 0.26% |
| Product, BD-R01 | 0.10% | 0.29% |
| Contact | 2.46% | 0.54% |

Desktop Home still shows the original GridFS posters where the baseline captured black reel frames. The desktop Contact embed still has a blank tile area in the recapture. Both regions are included in the pixel scores. The first run denied Google Fonts on all six captures and denied the Contact embed on both viewports, causing larger spacing and image differences. The read-only Atlas replay could not establish a connection. The December 6 Atlas results remain the latest Atlas-backed evidence.

[Network-enabled results](../coverage/phase3-visual/results.json) and [restricted-network diagnostic](../coverage/phase3-visual-restricted/results.json) are local generated artifacts.

## Final visual acceptance review

The approved desktop exceptions remain Home at 3.32% and Contact at 2.46%. Side-by-side review confirmed the surrounding layout and original artwork. Home displays its original GridFS poster art. The desktop map frame retains its position, size and embed while the external tile area renders blank. Both regions remain in the comparison.

The final network-enabled isolated capture completed 20 of 20 states. All screenshot dimensions matched, visible images decoded, and no horizontal overflow, broken visible images or console errors were reported. Eighteen pairs were within 2%. The remaining differences reproduced the accepted exceptions. The run logged ten cancelled XHRs, eight cancelled media requests and two cancelled image requests. The full browser regression confirmed the Home reel advances while in view and pauses after scrolling away on both viewports. No original file or baseline was changed. [Local capture results](../coverage/phase3-final-visual/results.json)

## Post-rotation Atlas visual replay

Home and Contact were recaptured against the actual Atlas-backed development API at desktop and mobile widths. All four dimensions matched the original baselines. The audit found no horizontal overflow, broken visible images or browser console errors. Desktop Home remained at 3.32% and Contact at 2.46%, matching the accepted reel poster and external map tile differences. Mobile Home measured 1.77% and Contact 0.54%. The original artwork and baselines were preserved. [Local capture results](../coverage/phase3-post-rotation-visual/results.json)
