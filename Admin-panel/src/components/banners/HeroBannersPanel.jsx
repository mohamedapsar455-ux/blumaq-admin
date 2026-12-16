import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Monitor, Pencil, Plus, Smartphone, Trash2, X } from 'lucide-react';
import api from '../../api/client.js';
import { useAuth } from '../../auth/auth-context.js';
import { ErrorState, LoadingState, StatusToggle } from '../AdminComponents.jsx';
import ImageDrop from '../ImageDrop.jsx';
import LinkPicker from '../LinkPicker.jsx';
import { assetImageUrl, isSafeLink } from '../mediaLinks.js';

const errorText = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';
const idOf = (asset) => (typeof asset === 'string' ? asset : asset?._id || '');
const bannerImage = (row) => row.image || row.layout?.gemImage || row.mobileImage;

function BannerDialog({ draft, onChange, onClose, onSave, saving, error }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (draft && !node.open) node.showModal();
    if (!draft && node.open) node.close();
  }, [draft]);
  const valid = draft && draft.image && isSafeLink(draft.link);
  return <dialog ref={dialog} className="bn-dialog" aria-labelledby="bn-dialog-title" onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}>
    {draft && <form onSubmit={(event) => { event.preventDefault(); if (valid) onSave(); }}>
      <header className="bn-dialog-head">
        <div><h2 id="bn-dialog-title">{draft._id ? 'Edit hero banner' : 'New hero banner'}</h2>
          <p>Image-only slide at the top of the homepage. {draft._id ? '' : 'New banners start as drafts; switch them live from the list.'}</p></div>
        <button type="button" className="bn-icon" aria-label="Close" disabled={saving} onClick={onClose}><X aria-hidden="true" /></button>
      </header>
      <div className="bn-dialog-body">
        <ImageDrop label="Desktop image" hint="1920 × 360 px, JPG or WebP." ratio="16 / 3" asset={draft.image} emptyText="Choose desktop image"
          onUploaded={(asset) => onChange({ image: asset._id })} />
        <div className="bn-dialog-row">
          <ImageDrop label="Mobile image (optional)" hint="Portrait, about 1080 × 1350 px. Falls back to the desktop image." ratio="4 / 5" asset={draft.mobileImage} emptyText="Choose mobile image"
            onUploaded={(asset) => onChange({ mobileImage: asset._id })} />
          <div className="bn-dialog-fields">
            <LinkPicker label="When tapped, go to" value={draft.link} onChange={(link) => onChange({ link })} emptyLabel="Nowhere (image only)" />
            <p className="bn-note">Shoppers see only the image; there is no text or button on the banner.</p>
          </div>
        </div>
        {error && <p className="bn-error" role="alert">{error}</p>}
      </div>
      <footer className="bn-dialog-actions">
        <button type="button" className="button secondary" disabled={saving} onClick={onClose}>Cancel</button>
        <button className="button" disabled={saving || !valid}>{saving ? 'Saving…' : draft._id ? 'Save banner' : 'Create draft'}</button>
      </footer>
    </form>}
  </dialog>;
}

export default function HeroBannersPanel() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(null);
  const [dialogError, setDialogError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/admin/content/banners', { params: { page: 1, limit: 100 } });
      setRows((data.data || []).filter((row) => row.type === 'hero' || !row.type).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)));
      setState('ready');
    } catch (err) { setError(errorText(err)); setState('error'); }
  }, []);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  const run = async (work, done) => {
    setBusy(true); setMessage(''); setError('');
    try { await work(); if (done) setMessage(done); } catch (err) { setError(errorText(err)); }
    finally { await load(); setBusy(false); }
  };

  async function save() {
    setBusy(true); setDialogError('');
    const payload = {
      image: draft.image, ...(draft.mobileImage ? { mobileImage: draft.mobileImage } : {}),
      smallTitle: '', bigTitle: '', description: '', layout: { theme: 'photo' },
      button1: { name: '', link: draft.link.trim() }, button2: { name: '', link: '' },
    };
    try {
      if (draft._id) await api.put(`/admin/content/banners/${draft._id}`, { ...payload, version: draft.__v });
      else await api.post('/admin/content/banners', { ...payload, type: 'hero', displayOrder: Math.min(100, rows.length) });
      setMessage(draft._id ? 'Banner saved.' : 'Banner created as a draft. Switch it on to show it on the homepage.');
      setDraft(null);
      await load();
    } catch (err) { setDialogError(errorText(err)); }
    finally { setBusy(false); }
  }

  const move = (index, offset) => run(async () => {
    const order = [...rows];
    [order[index], order[index + offset]] = [order[index + offset], order[index]];
    for (const [position, row] of order.entries()) {
      if ((row.displayOrder ?? 0) !== position) await api.put(`/admin/content/banners/${row._id}`, { displayOrder: Math.min(100, position), version: row.__v });
    }
  });
  const publish = (row, published) => run(() => api.put(`/admin/content/banners/${row._id}/publication`, { published, version: row.__v }),
    published ? 'Banner is live on the homepage.' : 'Banner hidden from the homepage.');
  const remove = (row, index) => {
    if (!window.confirm(`Delete banner ${index + 1}? This cannot be undone.`)) return;
    run(() => api.delete(`/admin/content/banners/${row._id}`, { data: { version: row.__v } }), 'Banner deleted.');
  };
  const openNew = () => { setDialogError(''); setDraft({ _id: null, image: '', mobileImage: '', link: '' }); };
  const openEdit = (row) => { setDialogError(''); setDraft({ _id: row._id, __v: row.__v, image: idOf(bannerImage(row)), mobileImage: idOf(row.mobileImage), link: row.button1?.link || '' }); };
  const live = rows.filter((row) => row.published).length;

  return <section className="bn-panel">
    <div className="bn-panel-head">
      <div><h2>Hero banners</h2><p>The sliding images at the very top of the homepage. {rows.length ? `${live} of ${rows.length} live.` : ''}</p></div>
      <button type="button" className="button" disabled={busy || !hasPermission('banner.create')} onClick={openNew}><Plus aria-hidden="true" />Add banner</button>
    </div>
    {message && <p className="bn-feedback" role="status">{message}</p>}
    {error && <ErrorState message={error} onRetry={load} />}
    {state === 'loading' ? <LoadingState /> : <div className="bn-hero-list">
      {rows.map((row, index) => <article key={row._id} className={`bn-hero-card${row.published ? ' live' : ''}`}>
        <div className="bn-hero-media">
          {bannerImage(row) ? <img src={assetImageUrl(bannerImage(row), 'm')} alt={`Banner ${index + 1}`} loading="lazy" /> : <span>No image</span>}
          <span className="bn-position">{index + 1}</span>
        </div>
        <div className="bn-hero-info">
          <div className="bn-hero-status">
            <StatusToggle checked={Boolean(row.published)} disabled={busy || !hasPermission('banner.publish')} label={`${row.published ? 'Hide' : 'Show'} banner ${index + 1}`} onChange={(value) => publish(row, value)} />
            <strong>{row.published ? 'Live' : 'Draft'}</strong>
          </div>
          <span className="bn-hero-link">{row.button1?.link ? <><ExternalLink aria-hidden="true" />{row.button1.link}</> : 'Image only, no link'}</span>
          <span className="bn-hero-devices">
            <span title="Desktop image"><Monitor aria-hidden="true" />Desktop</span>
            <span className={row.mobileImage ? '' : 'off'} title={row.mobileImage ? 'Has its own mobile image' : 'Uses the desktop image on phones'}><Smartphone aria-hidden="true" />{row.mobileImage ? 'Mobile' : 'No mobile image'}</span>
          </span>
        </div>
        <div className="bn-hero-actions">
          <button type="button" className="bn-icon" aria-label={`Move banner ${index + 1} earlier`} disabled={busy || index === 0 || !hasPermission('banner.update')} onClick={() => move(index, -1)}><ArrowLeft aria-hidden="true" /></button>
          <button type="button" className="bn-icon" aria-label={`Move banner ${index + 1} later`} disabled={busy || index === rows.length - 1 || !hasPermission('banner.update')} onClick={() => move(index, 1)}><ArrowRight aria-hidden="true" /></button>
          <button type="button" className="bn-icon" aria-label={`Edit banner ${index + 1}`} disabled={busy || !hasPermission('banner.update')} onClick={() => openEdit(row)}><Pencil aria-hidden="true" /></button>
          <button type="button" className="bn-icon danger" aria-label={`Delete banner ${index + 1}`} disabled={busy || !hasPermission('banner.delete')} onClick={() => remove(row, index)}><Trash2 aria-hidden="true" /></button>
        </div>
      </article>)}
      {hasPermission('banner.create') && <button type="button" className="bn-add-wide" disabled={busy} onClick={openNew}><Plus aria-hidden="true" /><span><strong>Add banner</strong><small>Upload a 1920 × 360 image and choose where it links</small></span></button>}
    </div>}
    <BannerDialog draft={draft} saving={busy} error={dialogError} onClose={() => setDraft(null)} onSave={save}
      onChange={(changes) => setDraft((current) => ({ ...current, ...changes }))} />
  </section>;
}
