import { useCallback, useEffect, useState } from 'react';
import api from '../../api/client.js';
import { useAuth } from '../../auth/auth-context.js';
import { ErrorState, LoadingState } from '../AdminComponents.jsx';
import ImageDrop from '../ImageDrop.jsx';

const errorText = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';

// Fixed image spots on the storefront: each maps to one place, so they are replaced rather than added.
const SECTIONS = {
  promo_strip: { title: 'Branding', about: 'Logo and small brand images used across the site.' },
  stories: { title: 'Category stories', about: 'The round story bubbles near the top of the homepage.' },
  promo_duo: { title: 'Promotions & shop', about: 'Promotion tiles and the All Jewellery page banner.' },
  posters: { title: 'Collection & tag images', about: 'Images for the original collection cards; also used as tag tiles until a tag has its own image.' },
  promise_band: { title: 'Promise band', about: 'The jewel image in the "Blumaq promise" strip.' },
  store_block: { title: 'Store', about: 'Store photos on the homepage and the Contact page.' },
  know_4cs: { title: 'Diamond education', about: 'The four "Know your 4Cs" cards.' },
  brand_video: { title: 'Brand video', about: 'Cover image shown before the homepage video plays.' },
};
const SLOTS = {
  logo: ['Site logo', 'Header, footer and checkout.', '3 / 1'],
  reelIcon: ['Reel profile icon', 'Small round icon on each reel card.', '1'],
  shop: ['All Jewellery page banner', 'Top of /shop. 1920 × 590 px.', '16 / 5'],
  shopFallback: ['Shop fallback image', 'Used when a listing has no banner.', '16 / 5'],
  custom: ['Listing campaign', 'Campaign tile on listing pages.', '4 / 3'],
  categoryNew: ['Categories page – New arrivals', 'Tile on the Categories page.', '3 / 4'],
  categorySignature: ['Categories page – Signature', 'Tile on the Categories page.', '3 / 4'],
  hands: ['Rings and bracelets', null, '3 / 4'],
  temple: ['Diamond jhumkas', null, '3 / 4'],
  cover: ['Video cover', 'Shown while the video loads.', '16 / 9'],
  contact: ['Contact page photo', null, '4 / 3'],
  store: ['Store photo', 'Homepage store section.', '4 / 3'],
  gem: ['Promise band jewel', null, '1'],
  card1: ['4Cs – first card', null, '3 / 4'], card2: ['4Cs – second card', null, '3 / 4'],
  card3: ['4Cs – third card', null, '3 / 4'], card4: ['4Cs – fourth card', null, '3 / 4'],
};
const slotInfo = (field) => SLOTS[field] || [field.replace(/^./, (c) => c.toUpperCase()), null, '3 / 4'];

export default function SectionImagesPanel() {
  const { hasPermission } = useAuth();
  const [groups, setGroups] = useState([]);
  const [active, setActive] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/admin/content/images');
      setGroups(data.data);
      setActive((current) => current || data.data[0]?.key || '');
    } catch (err) { setError(errorText(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  async function replace(group, field, asset) {
    setMessage(''); setError('');
    try {
      const { data } = await api.put('/admin/content/images', { key: group.key, field, image: asset._id, version: group.version });
      setGroups((all) => all.map((item) => item.key !== group.key ? item : {
        ...item, version: data.data.version, fields: item.fields.map((slot) => slot.field === field ? { ...slot, image: asset._id } : slot),
      }));
      setMessage(`${slotInfo(field)[0]} updated on the website.`);
    } catch (err) {
      setError(err.status === 409 ? 'These images changed in another tab. Reload and try again.' : errorText(err));
      throw err;
    }
  }

  const group = groups.find((item) => item.key === active);
  const canEdit = hasPermission('banner.update');
  return <section className="bn-panel">
    <div className="bn-panel-head">
      <div><h2>Section images</h2><p>Fixed image spots on the website. Click an image to replace it; the change goes live straight away.</p></div>
    </div>
    {message && <p className="bn-feedback" role="status">{message}</p>}
    {error && <ErrorState message={error} onRetry={load} />}
    {loading ? <LoadingState /> : <div className="si-layout">
      <nav className="si-nav" aria-label="Website sections">
        {groups.map((item) => {
          const filled = item.fields.filter((slot) => slot.image).length;
          return <button key={item.key} type="button" aria-current={item.key === active ? 'true' : undefined} className={item.key === active ? 'on' : ''} onClick={() => { setActive(item.key); setMessage(''); }}>
            <span>{SECTIONS[item.key]?.title || item.key}</span><small>{filled}/{item.fields.length}</small>
          </button>;
        })}
      </nav>
      {group && <div className="si-body">
        <p className="si-about">{SECTIONS[group.key]?.about}</p>
        <div className="si-grid">
          {group.fields.map(({ field, image }) => {
            const [label, hint, ratio] = slotInfo(field);
            return <div key={field} className="si-slot">
              <ImageDrop label={label} hint={hint || (image ? '' : 'Not set; the website shows a default image.')} ratio={ratio} asset={image} disabled={!canEdit}
                emptyText="Upload image" onUploaded={(asset) => replace(group, field, asset)} compact />
            </div>;
          })}
        </div>
      </div>}
    </div>}
  </section>;
}
