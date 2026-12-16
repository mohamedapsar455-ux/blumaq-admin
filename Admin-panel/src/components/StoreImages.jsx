import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { FormCard } from './AdminComponents.jsx';

const sections = {
  promo_strip: 'Branding and All jewellery menu', stories: 'Category stories', promo_duo: 'Promotions and shop',
  posters: 'Curated collections and categories', promise_band: 'Promise band',
  store_block: 'Store', know_4cs: 'Diamond education', brand_video: 'Brand video',
};
const labels = {
  shop: 'All Jewellery page banner', shopFallback: 'Shop fallback', custom: 'Listing campaign',
  categoryNew: 'Category page – New arrivals', categorySignature: 'Category page – Signature',
  cover: 'Video cover', logo: 'Header, footer and checkout logo', contact: 'Contact page',
  reelIcon: 'Reel profile icon', card1: '4Cs – first card', card2: '4Cs – second card',
  card3: '4Cs – third card', card4: '4Cs – fourth card',
  hands: 'Rings and bracelets', temple: 'Diamond jhumkas',
};
// autoUpload: upload as soon as a file is chosen, without a separate confirm button.
export function UploadImage({ label, image, apply, type = 'banner', action = 'Replace image', autoUpload = false, doneMessage = 'Image updated.' }) {
  const { hasPermission } = useAuth();
  const [chosenFile, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [inputKey, setInputKey] = useState(0);
  async function save(file = chosenFile) {
    setBusy(true);
    setMessage('');
    try {
      const response = await api.post('/assets/admin/upload', file, {
        headers: { 'Content-Type': 'application/octet-stream', 'X-Asset-Type': type,
          'X-Asset-Filename': encodeURIComponent(file.name) },
      });
      await apply(response.data.data);
      setMessage(doneMessage);
      setFile(null);
      setInputKey(key => key + 1);
    } catch (error) {
      setMessage(error.status === 409 ? 'Content changed. Reload before retrying.' : error.message);
    } finally { setBusy(false); }
  }
  const id = image?._id || image;
  return <div className="slot-upload">
    {id && <img width="72" height="72" loading="lazy" alt="" src={api.defaults.baseURL + '/assets/' + id + '/s'} />}
    <label>{label}<input key={inputKey} type="file" accept="image/jpeg,image/png,image/webp"
      disabled={busy || !hasPermission('asset.upload')} onChange={event => {
        const selected = event.target.files[0];
        setMessage('');
        if (autoUpload && selected) save(selected);
        else setFile(selected);
      }} /></label>
    {chosenFile && !autoUpload && <button type="button" disabled={busy} className="button secondary" onClick={() => save()}>
      {busy ? 'Uploading…' : action}
    </button>}
    {autoUpload && busy && <small role="status">Uploading…</small>}
    {message && <small role="status">{message}</small>}
  </div>;
}

// Banner at the top of the storefront's All Jewellery page (/shop). Stored as the promo_duo "shop" image slot.
export function AllJewelleryBanner() {
  const { hasPermission } = useAuth();
  const [group, setGroup] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    api.get('/admin/content/images', { signal: controller.signal })
      .then(({ data }) => setGroup(data.data.find((item) => item.key === 'promo_duo') || null))
      .catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, []);
  if (!hasPermission('banner.update')) return null;
  const image = group?.fields.find((slot) => slot.field === 'shop')?.image || null;
  async function apply(asset) {
    const { data } = await api.put('/admin/content/images', { key: 'promo_duo', field: 'shop', image: asset._id, version: group?.version ?? null });
    setGroup((current) => ({ ...current, version: data.data.version,
      fields: (current?.fields || []).map((slot) => slot.field === 'shop' ? { ...slot, image: asset._id } : slot) }));
  }
  return <FormCard title="All Jewellery page banner" className="all-jewellery-banner">
    <p>Shown full width at the top of the All Jewellery page (/shop). Upload 1920 × 590 px. Each category's own page banner is set in the category list below.</p>
    {error && <p role="alert">{error}</p>}
    {group && <UploadImage label="Choose banner image" image={image} autoUpload apply={apply} />}
  </FormCard>;
}

export function SectionImages() {
  const { hasPermission } = useAuth();
  const [groups, setGroups] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    api.get('/admin/content/images', { signal: controller.signal })
      .then(({ data }) => setGroups(data.data))
      .catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, []);
  async function update(group, field, asset) {
    const { data } = await api.put('/admin/content/images', {
      key: group.key, field, image: asset._id, version: group.version,
    });
    setGroups(all => all.map(item => item.key !== group.key ? item : {
      ...item, version: data.data.version,
      fields: item.fields.map(slot => slot.field === field ? { ...slot, image: asset._id } : slot),
    }));
  }
  if (!hasPermission('banner.update')) return null;
  return <FormCard title="Storefront images">
    <p>Replace an image to update the live site. Category tiles and headers are in Category Setup.</p>
    {error && <p role="alert">{error}</p>}
    {groups.map(group => <details key={group.key} className="image-group">
      <summary>{sections[group.key]}</summary>
      <div className="slot-grid">{group.fields.map(({ field, image }) =>
        <UploadImage key={field} label={labels[field] || field.replace(/^./, c => c.toUpperCase())}
          image={image} apply={asset => update(group, field, asset)} />)}</div>
    </details>)}
  </FormCard>;
}

export function BannerImages({ row, reload }) {
  const layered = row.type === 'hero' && row.displayOrder < 2;
  const fields = layered ? [['gemImage', 'Jewellery'], ['scatterImage', 'Background']] : [['image', 'Desktop']];
  fields.push(['mobileImage', 'Mobile']);
  return <details className="image-group">
    <summary>Replace {row.published ? 'live' : 'draft'} images</summary>
    {fields.map(([field, label]) => <UploadImage key={field} label={label}
      image={row.layout?.[field] || row[field] || (field === 'gemImage' ? row.image : null)}
      apply={async asset => {
        const patch = field === 'image' || field === 'mobileImage'
          ? { [field]: asset._id } : { layout: { [field]: asset._id } };
        await api.put('/admin/content/banners/' + row._id, { version: row.__v, ...patch });
        await reload();
      }} />)}
  </details>;
}
