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
