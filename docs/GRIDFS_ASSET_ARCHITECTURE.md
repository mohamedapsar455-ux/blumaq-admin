# GridFS Asset Architecture — DESIGN

> Phase 1 design for spec §7. **Implemented in Phase 2C** (`Backend/src/services/asset.service.js`). Static data migrated in Phase 2D (`Backend/scripts/migrate-static.js`).

## Storage

- One GridFS bucket **`media`** (`media.files`, `media.chunks`) in the main database. Chunk size: default 255 KB.
- Each logical asset = one `assets` document + one or more GridFS files (original + responsive variants).
- No external storage (Cloudinary/S3/Firebase). The empty `Backend/src/config/cloudinary.js` placeholder will be removed in Phase 2.
- Application code, CSS, fonts and vendor JS stay in the app folders (bundled by Vite), not in GridFS.

## Upload pipeline (`POST /api/admin/assets`)

```
multer with a custom streaming storage engine (no memoryStorage, no temp files on disk)
 → size guard (per type) → magic-byte sniff (file-type) → MIME allow-list
 → sanitize filename (slug + ext; original kept in metadata)
 → hash stream (sha256) while buffering to temp GridFS file
 → if checksum exists → return existing asset (duplicate detection) + delete temp
 → images: sharp → variants s(560w) m(900w) l(1300w) webp + original; strip EXIF; record width/height
 → videos: store original; poster supplied separately (video_thumbnail); duration via ffprobe if available (optional)
 → create assets doc {visibility, assetType, alt, uploadedBy}
 → response {id, url, variants, width, height}
```

- Upload progress is reported client-side via XHR/axios `onUploadProgress`.
- Multiple upload: up to 10 files per request.
- Replace (`PATCH /api/admin/assets/:id` with a file) writes the new binary and keeps the **same asset id**. References therefore stay valid, and the URL version param (`?v=checksum8`) changes to bust caches. The old binary is deleted after commit.

## Serving (`GET /api/assets/:id[?variant=s|m|l][&v=hash]`)

- Looks up the asset. If `visibility !== public`, it requires a staff session with a permission matching the asset type (employee images → `employee.view`); otherwise 404 (no existence leak).
- Headers: `Content-Type`, `Content-Length`, `ETag: "<checksum>-<variant>"`, `Last-Modified`, `Cache-Control: public, max-age=31536000, immutable` when `v` matches, else `max-age=300`. Honours `If-None-Match` → 304. Private assets get `Cache-Control: private, no-store`.
- **Range requests** (video): parse `Range: bytes=a-b`, then respond with `206`, `Content-Range` and `Accept-Ranges: bytes`, using `openDownloadStream(id, {start, end+1})`. Invalid ranges get 416.
- `X-Content-Type-Options: nosniff`. SVG uploads are rejected (XSS risk) unless sanitized; the favicon accepts png/ico.
- Frontend: `<img src srcset sizes loading="lazy" decoding="async">` built from variants by an `assetUrl(id, variant)` helper. Existing markup keeps its classes, and only `src` changes.

## Usage tracking and safe deletion

- Services that set an asset field call `assetUsage.link(assetId, {model, docId, field})` / `unlink(...)` inside the same operation.
- `DELETE /api/admin/assets/:id` → 409 `ASSET_IN_USE` with the list of usages if any **active** reference exists (products, categories, banners, settings, blogs, pages, homepage sections, staff).
- Orders keep image asset ids in their snapshots. Assets referenced by orders are never hard-deleted; they can only be hidden.
- Unreferenced media cleanup is a dry-run-first task in System Setup › Clean Database.

## Limits (initial; configurable in env)

| Kind | MIME | Max |
|---|---|---|
| Image | image/jpeg, png, webp, gif | 5 MB, 6000×6000 |
| Loading GIF | image/gif | 2 MB |
| Favicon | image/png, image/x-icon | 512 KB |
| Video | video/mp4, video/webm | 100 MB |

## Capacity estimate

Static import is 40.4 MB of originals. Generating a missing `m` variant adds about 30 %, so the estimate is ~55 MB, comfortably inside MongoDB Atlas M0/M2 limits for development. Production needs to plan for catalogue growth (≈ 250 KB per product image pair) and video, and to choose an Atlas tier with backups (documented in Phase 24).

## Ratios required by admin forms

Category logo 1:1 · product images 1:1 · thumbnail 1:1 · employee image 1:1 · favicon 1:1 · loading gif 1:1 · blog image 4:1 · banner 4:1 (admin form) · header/footer logo 250×60 · app logo 100×60.

**Conflict to resolve:** the existing public hero and banners are **not** 4:1. Hero slides are layered compositions (gradient + scatter + gem cut-out, or a full photo), and the duo, posters and bento use portrait or square art. Public layouts must not be distorted (spec §24). Proposal: the admin form validates the ratio per **banner type** (e.g. hero photo, poster 2:3, duo, 4Cs 1:1) and shows "4:1" only for types that really render at 4:1. Approval needed.
