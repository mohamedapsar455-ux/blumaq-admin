import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, FormCard, LoadingState, PageHeader } from '../components/AdminComponents.jsx';
import { UploadImage } from '../components/StoreImages.jsx';
import LinkPicker from '../components/LinkPicker.jsx';

const emptyForm = () => ({ version: null, image: null, mobileImage: null, ctaLink: '', enabled: false, startsAt: '', endsAt: '', delaySeconds: 3 });
const assetId = asset => typeof asset === 'string' ? asset : asset?._id || '';
const errorText = error => error?.response?.data?.error?.message || error?.message || 'Could not save the offer popup.';
const shownDate = value => new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const comparable = form => JSON.stringify({ image: assetId(form.image) || null, mobileImage: assetId(form.mobileImage) || null, ctaLink: form.ctaLink || '', enabled: Boolean(form.enabled) });

// What customers see right now, from the saved settings (not unsaved edits).
function popupStatus(saved, now = Date.now()) {
  if (!saved || saved.version == null) return { tone: 'off', title: 'Not set up', detail: 'No popup has been saved yet, so customers see nothing.' };
  if (!saved.enabled) return { tone: 'off', title: 'Disabled', detail: 'The popup is switched off and is not shown to customers.' };
  if (!assetId(saved.image) && !assetId(saved.mobileImage)) return { tone: 'off', title: 'No image', detail: 'Upload a popup image and save to show it.' };
  const end = saved.endsAt ? Date.parse(saved.endsAt) : null;
  if (end != null && end <= now) return { tone: 'expired', title: 'Expired', detail: `An older schedule ended on ${shownDate(end)}. Save again to show it.` };
  return { tone: 'live', title: 'Live on homepage', detail: 'Customers see it a few seconds after opening the homepage, once per browser session.' };
}

function ImageSlot({ title, size, hint, value, onChange }) {
  const has = Boolean(assetId(value));
  return <div className="offer-popup-admin-image">
    <span className="offer-popup-admin-label">{title} <span className={`status-badge ${has ? 'published' : 'pending'}`}>{has ? 'Image uploaded' : 'No image'}</span></span>
    <small><b>{size}</b> · {hint}</small>
    <UploadImage label={has ? 'Choose a different image' : 'Choose image'} image={value} autoUpload
      doneMessage="Image uploaded. Click Save popup to publish it." apply={asset => onChange(asset._id)} />
    {has && <button type="button" className="button secondary offer-popup-remove" onClick={() => onChange(null)}>Remove image</button>}
  </div>;
}

export function OfferPopupPage() {
  const { hasPermission } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await api.get('/admin/content/offer-popup');
      const next = { ...emptyForm(), ...(response.data?.data || {}) };
      setForm(next); setSaved(next);
      return next;
    } catch (err) { setError(errorText(err)); return null; }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer); }, [load]);

  const setField = (key, value) => { setMessage(''); setForm(current => ({ ...current, [key]: value })); };
  const status = popupStatus(saved);
  const unsaved = saved && comparable(form) !== comparable(saved);
  const hasAnyImage = Boolean(assetId(form.image) || assetId(form.mobileImage));

  async function save(event) {
    event.preventDefault(); setError(''); setMessage('');
    if (form.enabled && !hasAnyImage) { setError('Upload a popup image before switching the popup on.'); return; }
    setSaving(true);
    try {
      // Image-only popup: clear the text, button label and schedule saved by older versions.
      await api.put('/admin/content/offer-popup', {
        version: form.version, image: assetId(form.image) || null, mobileImage: assetId(form.mobileImage) || null,
        ctaLink: form.ctaLink || '', enabled: Boolean(form.enabled),
        heading: '', description: '', ctaText: '', delaySeconds: 3, startsAt: null, endsAt: null,
      });
      const next = await load();
      if (next) { const now = popupStatus(next); setMessage(`Saved. Status: ${now.title}. ${now.detail}`); }
    } catch (err) { setError(errorText(err)); }
    finally { setSaving(false); }
  }

  return <main className="admin-page offer-popup-admin">
    <PageHeader title="Offer Popup" subtitle="An image popup on the customer homepage. Upload a desktop and a mobile image, and choose where it opens." />
    {loading && !saved ? <LoadingState message="Loading offer popup settings…" /> : error && !saved ? <ErrorState message={error} onRetry={load} /> : <>
      <section className={`offer-popup-status ${status.tone}`} aria-label="Current popup status">
        <span className="offer-popup-status-dot" aria-hidden="true" />
        <div>
          <strong>Customer homepage: {status.title}</strong>
          <p>{status.detail}</p>
          <p className="offer-popup-status-meta">Desktop image: {assetId(saved?.image) ? 'uploaded' : 'none'} · Mobile image: {assetId(saved?.mobileImage) ? 'uploaded' : 'none'} · Opens: {saved?.ctaLink || 'no redirect'}</p>
        </div>
      </section>
      {unsaved && <p className="offer-popup-admin-unsaved" role="alert">You have unsaved changes. Click <b>Save popup</b> to apply them on the website.</p>}
      {message && <p className="offer-popup-admin-message" role="status">{message}</p>}
      {error && <p className="offer-popup-admin-error" role="alert">{error}</p>}
      <FormCard title="Popup">
        <form className="offer-popup-admin-form" onSubmit={save}>
          <div className="offer-popup-admin-two">
            <ImageSlot title="Desktop image (landscape)" size="1200 × 675 px (16:9)" hint="Shown on laptops and desktops." value={form.image} onChange={value => setField('image', value)} />
            <ImageSlot title="Mobile image (portrait)" size="1080 × 1350 px (4:5)" hint="Shown on phones. If empty, the desktop image is used." value={form.mobileImage} onChange={value => setField('mobileImage', value)} />
          </div>
          <div className="offer-popup-admin-fields">
            <LinkPicker label="Popup goes to" value={form.ctaLink} onChange={(link) => setField('ctaLink', link)} emptyLabel="Nowhere (image only)" />
          </div>
          <div className="offer-popup-switch-row">
            <button type="button" role="switch" aria-checked={Boolean(form.enabled)} aria-label="Show popup to customers" className={`offer-popup-switch ${form.enabled ? 'on' : ''}`} onClick={() => setField('enabled', !form.enabled)}>
              <span className="offer-popup-switch-knob" aria-hidden="true" />
            </button>
            <div>
              <strong>{form.enabled ? 'Popup ON: shown to customers' : 'Popup OFF: hidden from customers'}</strong>
              <small>JPG, PNG or WebP up to 10 MB. Each visitor sees the popup once per browser session; every save shows it again. To check it, open the website in a new incognito window.</small>
            </div>
          </div>
          <div className="offer-popup-admin-actions"><button type="submit" className="button" disabled={saving || !hasPermission('banner.update')}>{saving ? 'Saving…' : 'Save popup'}</button></div>
        </form>
      </FormCard>
    </>}
  </main>;
}
