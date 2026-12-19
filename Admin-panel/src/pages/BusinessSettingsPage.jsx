import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, FormCard, LoadingState, PageHeader, TabNavigation } from '../components/AdminComponents.jsx';
import { pageTabs } from '../routes/catalog.js';

const NETWORKS = ['youtube', 'facebook', 'instagram', 'whatsapp'];
const errorMessage = (error) => error?.response?.data?.error?.message || error?.message || 'Unable to save settings.';

export function BusinessSettingsPage() {
  const { pathname } = useLocation();
  const socialMode = pathname.endsWith('/social-media');
  const analyticsMode = pathname.endsWith('/analytic-script');
  const constructionMode = pathname.endsWith('/construction-mode');
  const { hasPermission } = useAuth();
  const [data, setData] = useState(null);
  const [forms, setForms] = useState({});
  const [state, setState] = useState('loading');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setState('loading'); setError('');
    try {
      if (socialMode) {
        const response = await api.get('/settings/admin/social-links', { params: { limit: 20 } });
        const rows = response.data.data || [];
        setForms(Object.fromEntries(NETWORKS.map((name) => {
          const row = rows.find((item) => item.name === name);
          return [name, { link: row?.link || '', status: row?.status || 'inactive', version: row?.__v || 0 }];
        })));
      } else if (analyticsMode || constructionMode) {
        const response = await api.get(`/settings/admin/system/${constructionMode ? 'construction-mode' : 'analytics'}`);
        setData(response.data.data || {});
      } else {
        const response = await api.get('/settings/admin/business');
        setData(response.data.data || {});
      }
      setState('ready');
    } catch (err) { setError(errorMessage(err)); setState('error'); }
  }, [socialMode, analyticsMode, constructionMode]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  const saveBusiness = async (event) => {
    event.preventDefault(); setMessage('');
    try {
      const form = new FormData(event.currentTarget);
      const numberOrNull = (value) => value.trim() === '' ? null : Number(value);
      const payload = {
        version: data.__v || 0,
        whatsapp: form.get('whatsapp') || null,
        storeHours: form.get('storeHours'),
        business: { currencyPosition: form.get('currencyPosition'), copyrightText: form.get('copyrightText'), paginationSize: Number(form.get('paginationSize')), decimalDigits: Number(form.get('decimalDigits')) },
        company: { name: form.get('name'), phone: form.get('phone') || undefined, email: form.get('email') || undefined, address: form.get('address'), country: form.get('country') || undefined, latitude: numberOrNull(form.get('latitude')), longitude: numberOrNull(form.get('longitude')) },
      };
      await api.put('/settings/admin/business', payload);
      setMessage('Business settings saved.'); await load();
    } catch (err) { setMessage(errorMessage(err)); }
  };

  const saveSocial = async (name) => {
    setMessage('');
    try {
      await api.put(`/settings/admin/social-links/${name}`, forms[name]);
      setMessage(`${name} settings saved.`); await load();
    } catch (err) { setMessage(errorMessage(err)); }
  };

  const saveAnalytics = async (event) => {
    event.preventDefault(); setMessage('');
    try {
      const form = new FormData(event.currentTarget);
      await api.put('/settings/admin/system/analytics', { version: data.__v || 0, analytics: { ga4Id: form.get('ga4Id'), gtmId: form.get('gtmId'), metaPixelId: form.get('metaPixelId'), enabled: form.get('enabled') === 'on', consentRequired: form.get('consentRequired') === 'on' } });
      setMessage('Website analytics settings saved.'); await load();
    } catch (err) { setMessage(errorMessage(err)); }
  };

  const saveConstructionMode = async (event) => {
    event.preventDefault(); setMessage('');
    try {
      const form = new FormData(event.currentTarget);
      await api.put('/settings/admin/system/construction-mode', { version: data.__v || 0, enabled: form.get('enabled') === 'on' });
      setMessage('Construction mode setting saved.'); await load();
    } catch (err) { setMessage(errorMessage(err)); }
  };

  return <main className="admin-page"><PageHeader title={socialMode ? 'Social Media' : analyticsMode || constructionMode ? 'System Setup' : 'Business Setup'} subtitle={socialMode ? 'Manage the links shown on the customer website.' : analyticsMode ? 'Configure analytics identifiers and consent behavior.' : constructionMode ? 'Choose whether visitors see the storefront or the construction notice.' : 'Edit company and storefront settings.'} />
    {pageTabs(pathname) && <TabNavigation tabs={pageTabs(pathname)} label="Settings sections" />}
    {message && <p role="status">{message}</p>}
    {state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : socialMode ? <FormCard title="Social profiles"><div className="settings-list">{NETWORKS.map((name) => <form key={name} className="content-form" onSubmit={(event) => { event.preventDefault(); saveSocial(name); }}><h3>{name}</h3><label>HTTPS link<input type="url" value={forms[name]?.link || ''} onChange={(event) => setForms((current) => ({ ...current, [name]: { ...current[name], link: event.target.value } }))} placeholder="https://" /></label><label>Status<select value={forms[name]?.status || 'inactive'} onChange={(event) => setForms((current) => ({ ...current, [name]: { ...current[name], status: event.target.value } }))}><option value="inactive">Inactive</option><option value="active">Active</option></select></label><button className="button" disabled={!hasPermission('social.manage')}>Save {name}</button></form>)}</div></FormCard> : constructionMode ? <FormCard title="Customer website availability"><form className="content-form" onSubmit={saveConstructionMode}>
      <label><input name="enabled" type="checkbox" defaultChecked={Boolean(data.enabled)} /> Show the under construction page to visitors</label>
      <p>When enabled, visitors see “Site is under construction.” Turn it off to show the regular customer website again. Admin access remains available.</p>
      {!hasPermission('settings.maintenance') && <p role="note">Your role can view this setting but cannot change it.</p>}
      <button className="button" disabled={!hasPermission('settings.maintenance')}>Save construction mode</button>
    </form></FormCard> : analyticsMode ? <FormCard title="Analytics"><form className="content-form" onSubmit={saveAnalytics}>
      <label>Google Analytics 4 ID<input name="ga4Id" maxLength="80" defaultValue={data.analytics?.ga4Id || ''} placeholder="G-XXXXXXXXXX" /></label><label>Google Tag Manager ID<input name="gtmId" maxLength="80" defaultValue={data.analytics?.gtmId || ''} placeholder="GTM-XXXXXXX" /></label><label>Meta Pixel ID<input name="metaPixelId" maxLength="80" defaultValue={data.analytics?.metaPixelId || ''} /></label><label><input name="enabled" type="checkbox" defaultChecked={Boolean(data.analytics?.enabled)} /> Enable analytics</label><label><input name="consentRequired" type="checkbox" defaultChecked={data.analytics?.consentRequired !== false} /> Require visitor consent</label><p>Saving identifiers stores configuration only. Customer website injection remains subject to consent integration.</p><button className="button" disabled={!hasPermission('system.analytics')}>Save analytics settings</button>
    </form></FormCard> : <FormCard title="General"><form className="content-form settings-form" onSubmit={saveBusiness}>
      <fieldset className="settings-group">
        <legend>Company details</legend>
        <label>Company name<input name="name" maxLength="120" defaultValue={data.company?.name || ''} /></label>
        <label>Phone<input name="phone" type="tel" placeholder="+91 98765 43210" defaultValue={data.company?.phone || ''} /></label>
        <label>Email<input name="email" type="email" placeholder="contact@example.com" defaultValue={data.company?.email || ''} /></label>
        <label>WhatsApp<input name="whatsapp" type="tel" placeholder="Country code + number" defaultValue={data.whatsapp || ''} /></label>
        <label>Country<input name="country" defaultValue={data.company?.country || ''} /></label>
        <label className="settings-field-wide">Address<textarea name="address" maxLength="500" rows="3" defaultValue={data.company?.address || ''} /></label>
      </fieldset>
      <fieldset className="settings-group">
        <legend>Store hours &amp; location</legend>
        <label className="settings-field-wide">Store hours<textarea name="storeHours" maxLength="1000" rows="3" placeholder="Mon–Sat: 10:00 AM – 8:00 PM" defaultValue={data.storeHours || ''} /></label>
        <label>Latitude<input name="latitude" type="number" step="any" min="-90" max="90" placeholder="e.g. 13.0827" defaultValue={data.company?.latitude ?? ''} /></label>
        <label>Longitude<input name="longitude" type="number" step="any" min="-180" max="180" placeholder="e.g. 80.2707" defaultValue={data.company?.longitude ?? ''} /></label>
      </fieldset>
      <fieldset className="settings-group">
        <legend>Storefront display</legend>
        <label>Currency position<select name="currencyPosition" defaultValue={data.business?.currencyPosition || 'left'}><option value="left">Before amount</option><option value="right">After amount</option></select></label>
        <label>Page size<input name="paginationSize" type="number" min="5" max="100" defaultValue={data.business?.paginationSize || 20} /></label>
        <label>Decimal digits<input name="decimalDigits" type="number" min="0" max="4" defaultValue={data.business?.decimalDigits ?? 0} /></label>
        <label className="settings-field-wide">Copyright text<input name="copyrightText" maxLength="180" defaultValue={data.business?.copyrightText || ''} /></label>
      </fieldset>
      <div className="settings-actions"><button className="button" disabled={!hasPermission('settings.business')}>Save business settings</button></div>
    </form></FormCard>}
  </main>;
}
