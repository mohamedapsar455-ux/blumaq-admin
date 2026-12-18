import api from '../api/client.js';

// Shared helpers for admin image uploads and storefront links.
export const assetImageUrl = (asset, variant = '') => {
  const id = asset?._id || asset;
  return id ? `${api.defaults.baseURL}/assets/${id}${variant ? `/${variant}` : ''}` : '';
};

export async function uploadBannerImage(file, assetType = 'banner') {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG or WebP image.');
  const { data } = await api.post('/assets/admin/upload', file, {
    headers: { 'Content-Type': 'application/octet-stream', 'X-Asset-Type': assetType, 'X-Asset-Filename': encodeURIComponent(file.name) },
  });
  return data.data;
}

// Same rule as the backend's safeLink: a same-site path or an https URL.
export const isSafeLink = (link) => !link || /^\/(?!\/)\S*$/.test(link) || /^https:\/\/\S+$/i.test(link);
