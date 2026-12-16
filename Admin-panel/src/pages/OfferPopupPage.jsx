import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, FormCard, LoadingState, PageHeader } from '../components/AdminComponents.jsx';
import { UploadImage } from '../components/StoreImages.jsx';

const emptyForm = () => ({ version: null, image: null, heading: '', description: '', ctaText: '', ctaLink: '', enabled: false, delaySeconds: 3, startsAt: '', endsAt: '' });
const assetId = asset => typeof asset === 'string' ? asset : asset?._id || '';
const errorText = error => error?.response?.data?.error?.message || error?.message || 'Could not save the offer popup.';
const localDateTime = value => { if (!value) return ''; const date = new Date(value); date.setMinutes(date.getMinutes() - date.getTimezoneOffset()); return date.toISOString().slice(0, 16); };
const utcDateTime = value => value ? new Date(value).toISOString() : null;

export function OfferPopupPage() {
  const { hasPermission } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await api.get('/admin/content/offer-popup');
      const data = response.data?.data || {};
      setForm({ ...emptyForm(), ...data, startsAt: localDateTime(data.startsAt), endsAt: localDateTime(data.endsAt) });
    } catch (err) { setError(errorText(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer); }, [load]);

  const setField = (key, value) => setForm(current => ({ ...current, [key]: value }));
  async function save(event) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('');
    try {
      const payload = {
        version: form.version,
        image: assetId(form.image) || null,
        heading: form.heading,
        description: form.description,
        ctaText: form.ctaText,
        ctaLink: form.ctaLink,
        enabled: Boolean(form.enabled),
        delaySeconds: Number(form.delaySeconds),
        startsAt: utcDateTime(form.startsAt),
        endsAt: utcDateTime(form.endsAt),
      };
      await api.put('/admin/content/offer-popup', payload);
      setMessage('Offer popup saved. The customer homepage will use the new settings.');
      await load();
    } catch (err) { setError(errorText(err)); }
    finally { setSaving(false); }
  }

  return <main className="admin-page offer-popup-admin">
    <PageHeader title="Offer Popup" subtitle="Create a responsive homepage offer, set when it appears, and control its display schedule." />
    {message && <p className="offer-popup-admin-message" role="status">{message}</p>}
    {loading ? <LoadingState message="Loading offer popup settings…" /> : error && !form.heading && !form.version ? <ErrorState message={error} onRetry={load} /> : <>
      {error && <p className="offer-popup-admin-error" role="alert">{error}</p>}
      <FormCard title="Offer content">
        <form className="offer-popup-admin-form" onSubmit={save}>
          <label className="offer-popup-admin-image">Popup image <small>Upload a clear promotional image. It will resize for desktop and mobile.</small>
            <UploadImage label="Choose offer image" image={form.image} apply={asset => setField('image', asset._id)} />
          </label>
          <div className="offer-popup-admin-fields">
            <label>Heading<input required maxLength={120} value={form.heading} onChange={event => setField('heading', event.target.value)} /></label>
            <label>Description<textarea maxLength={500} rows={4} value={form.description} onChange={event => setField('description', event.target.value)} /></label>
            <div className="offer-popup-admin-two">
              <label>Button label<input maxLength={80} value={form.ctaText} onChange={event => setField('ctaText', event.target.value)} placeholder="Shop the offer" /></label>
              <label>Button link<input maxLength={500} value={form.ctaLink} onChange={event => setField('ctaLink', event.target.value)} placeholder="/shop or https://…" /></label>
            </div>
          </div>
          <fieldset className="offer-popup-schedule">
            <legend>Display schedule</legend>
            <label className="offer-popup-enabled"><input type="checkbox" checked={Boolean(form.enabled)} onChange={event => setField('enabled', event.target.checked)} /> Enable popup on customer homepage</label>
            <div className="offer-popup-admin-three">
              <label>Show after (seconds)<input type="number" min="0" max="3600" value={form.delaySeconds} onChange={event => setField('delaySeconds', event.target.value)} /></label>
              <label>Start showing at<input type="datetime-local" value={form.startsAt || ''} onChange={event => setField('startsAt', event.target.value)} /></label>
              <label>Stop showing at<input type="datetime-local" value={form.endsAt || ''} onChange={event => setField('endsAt', event.target.value)} /></label>
            </div>
            <small>Times use your browser’s local timezone. Leave start or stop blank for no schedule boundary. The popup appears once per browser session after the delay.</small>
          </fieldset>
          <div className="offer-popup-admin-actions"><button type="submit" className="button" disabled={saving || !hasPermission('banner.update')}>{saving ? 'Saving…' : 'Save popup settings'}</button></div>
        </form>
      </FormCard>
    </>}
  </main>;
}