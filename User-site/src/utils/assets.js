const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export function assetUrl(assetId, variant) {
  if (!assetId) return '';
  const id = typeof assetId === 'object'
    ? (assetId._id || assetId.$oid || '')
    : assetId;
  if (!id) return '';
  const v = variant ? `/${variant}` : '';
  return `${API_BASE}/assets/${id}${v}`;
}
