const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');
const crypto = require('crypto');
const sharp = require('sharp');
const Asset = require('../models/Asset');
const { AppError } = require('../utils/AppError');
const { logger } = require('../utils/logger');

const BUCKET_NAME = 'media';
const VARIANT_WIDTHS = { s: 560, m: 900, l: 1300 };
const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const VIDEO_MIMES = ['video/mp4', 'video/webm'];
const ALLOWED_MIMES = [...IMAGE_MIMES, ...VIDEO_MIMES, 'image/x-icon'];

function getBucket() {
  return new GridFSBucket(mongoose.connection.db, { bucketName: BUCKET_NAME });
}

function computeChecksum(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

async function uploadToGridFS(bucket, buffer, filename, metadata) {
  return new Promise((resolve, reject) => {
    const stream = bucket.openUploadStream(filename, { metadata });
    stream.on('finish', () => resolve(stream.id));
    stream.on('error', reject);
    stream.end(buffer);
  });
}

async function deleteFromGridFS(bucket, fileId) {
  try {
    await bucket.delete(fileId);
  } catch (err) {
    logger.warn({ err, fileId }, 'GridFS delete failed (file may not exist)');
  }
}

async function generateVariants(buffer, checksum, bucket, assetId) {
  const variants = [];
  const meta = await sharp(buffer).metadata();

  for (const [name, maxWidth] of Object.entries(VARIANT_WIDTHS)) {
    if (meta.width && meta.width > maxWidth) {
      const resized = await sharp(buffer)
        .resize(maxWidth, null, { withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      const vMeta = await sharp(resized).metadata();
      const fileId = await uploadToGridFS(bucket, resized, `${name}-${checksum.slice(0, 8)}.webp`, {
        assetId,
        checksum,
        contentType: 'image/webp',
        variant: name,
      });
      variants.push({
        name,
        fileId,
        width: vMeta.width,
        height: vMeta.height,
        size: resized.length,
        format: 'webp',
      });
    }
  }

  const originalFileId = await uploadToGridFS(bucket, buffer, `original-${checksum.slice(0, 8)}.webp`, {
    assetId,
    checksum,
    contentType: `image/${meta.format || 'webp'}`,
    variant: 'original',
  });
  variants.push({
    name: 'original',
    fileId: originalFileId,
    width: meta.width,
    height: meta.height,
    size: buffer.length,
    format: meta.format || 'unknown',
  });

  return { variants, width: meta.width, height: meta.height };
}

async function uploadAsset({ buffer, originalFilename, mimeType, assetType, alt, visibility, uploadedBy }) {
  if (!ALLOWED_MIMES.includes(mimeType)) {
    throw new AppError(`MIME type ${mimeType} not allowed`, 415, 'UNSUPPORTED_MEDIA');
  }

  const checksum = computeChecksum(buffer);
  const bucket = getBucket();

  const existing = await Asset.findOne({ checksum, assetType, status: 'active' });
  if (existing) {
    return existing;
  }

  const sanitizedName = originalFilename
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .toLowerCase();

  const isImage = IMAGE_MIMES.includes(mimeType);
  const assetId = new mongoose.Types.ObjectId();

  let variants = [];
  let width, height;

  if (isImage) {
    await sharp(buffer).metadata();
    const result = await generateVariants(buffer, checksum, bucket, assetId);
    variants = result.variants;
    width = result.width;
    height = result.height;
  }

  const mainFileId = isImage
    ? variants.find((v) => v.name === 'original').fileId
    : await uploadToGridFS(bucket, buffer, sanitizedName, {
        assetId,
        checksum,
        contentType: mimeType,
        variant: 'original',
      });

  const asset = await Asset.create({
    _id: assetId,
    fileId: mainFileId,
    filename: sanitizedName,
    originalFilename,
    mimeType,
    size: buffer.length,
    width,
    height,
    assetType,
    variants,
    alt: alt || '',
    checksum,
    visibility: visibility || 'public',
    status: 'active',
    uploadedBy: uploadedBy || 'migration',
  });

  return asset;
}

async function getAssetStream(assetId, variant) {
  const asset = await Asset.findById(assetId);
  if (!asset || asset.status === 'pending_delete') {
    throw new AppError('Asset not found', 404, 'NOT_FOUND');
  }

  const bucket = getBucket();
  let fileId = asset.fileId;
  let contentType = asset.mimeType;
  let size = asset.size;

  if (variant && asset.variants.length > 0) {
    const v = asset.variants.find((vi) => vi.name === variant);
    if (v) {
      fileId = v.fileId;
      size = v.size;
      contentType = v.format === 'webp' ? 'image/webp' : asset.mimeType;
    }
  }

  const stream = bucket.openDownloadStream(fileId);
  return { stream, asset, contentType, fileId, size };
}

async function getAssetRangeStream(assetId, start, end) {
  const asset = await Asset.findById(assetId);
  if (!asset) throw new AppError('Asset not found', 404, 'NOT_FOUND');

  const bucket = getBucket();
  const stream = bucket.openDownloadStream(asset.fileId, {
    start,
    end: end + 1,
  });
  return { stream, asset, start, end, total: asset.size };
}

async function deleteAsset(assetId) {
  const asset = await Asset.findById(assetId);
  if (!asset) throw new AppError('Asset not found', 404, 'NOT_FOUND');

  const activeUsage = asset.usage.filter((u) => u.model && u.docId);
  if (activeUsage.length > 0) {
    throw new AppError('Asset is in use', 409, 'ASSET_IN_USE');
  }

  const bucket = getBucket();

  for (const v of asset.variants) {
    await deleteFromGridFS(bucket, v.fileId);
  }
  if (!asset.variants.some((v) => v.fileId.equals(asset.fileId))) {
    await deleteFromGridFS(bucket, asset.fileId);
  }

  await Asset.findByIdAndDelete(assetId);
  return { deleted: true };
}

async function linkUsage(assetId, model, docId, field) {
  await Asset.findByIdAndUpdate(assetId, {
    $addToSet: { usage: { model, docId, field } },
  });
}

async function unlinkUsage(assetId, model, docId, field) {
  await Asset.findByIdAndUpdate(assetId, {
    $pull: { usage: { model, docId, field } },
  });
}

module.exports = {
  getBucket,
  uploadAsset,
  getAssetStream,
  getAssetRangeStream,
  deleteAsset,
  linkUsage,
  unlinkUsage,
  computeChecksum,
  ALLOWED_MIMES,
  IMAGE_MIMES,
  VIDEO_MIMES,
};
