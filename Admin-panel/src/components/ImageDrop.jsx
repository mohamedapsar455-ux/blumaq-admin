import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { assetImageUrl, uploadBannerImage } from './mediaLinks.js';
import { useAuth } from '../auth/auth-context.js';

// Click-to-upload image box with a live preview. `ratio` is a CSS aspect-ratio such as "16 / 5".
export default function ImageDrop({ label, hint, asset, ratio = '1', onUploaded, onRemove, disabled = false, emptyText = 'Choose image', compact = false, assetType = 'banner' }) {
  const { hasPermission } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const canUpload = hasPermission('asset.upload') && !disabled;

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true); setError('');
    try { await onUploaded(await uploadBannerImage(file, assetType)); }
    catch (err) { setError(err.message || 'Upload failed.'); }
    finally { setBusy(false); }
  }

  return <div className={`image-drop-field${compact ? ' compact' : ''}`}>
    {label && <span className="image-drop-label">{label}</span>}
    <div className={`image-drop${asset ? ' has-image' : ''}${canUpload ? '' : ' locked'}`} style={{ aspectRatio: ratio }}>
      {asset ? <img src={assetImageUrl(asset, 'm')} onError={(event) => { if (!event.currentTarget.dataset.retry) { event.currentTarget.dataset.retry = '1'; event.currentTarget.src = assetImageUrl(asset); } }} alt="" />
        : <span className="image-drop-empty"><ImagePlus aria-hidden="true" />{busy ? 'Uploading…' : emptyText}</span>}
      {asset && <span className="image-drop-hover">{busy ? 'Uploading…' : 'Replace image'}</span>}
      <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={label || emptyText} disabled={!canUpload || busy} onChange={upload} />
    </div>
    {(error || hint || (asset && onRemove)) && <span className="image-drop-meta">
      <small className={error ? 'image-drop-error' : ''}>{error || hint}</small>
      {asset && onRemove && <button type="button" className="image-drop-remove" disabled={busy || disabled} onClick={onRemove}>Remove</button>}
    </span>}
  </div>;
}
