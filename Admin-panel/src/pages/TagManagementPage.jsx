import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ImagePlus, Pencil, Plus, Tag as TagIcon, Trash2, X } from 'lucide-react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, LoadingState, PageHeader } from '../components/AdminComponents.jsx';

const imageUrl = (asset, variant = '') => {
  const id = asset?._id || asset;
  return id ? `${api.defaults.baseURL}/assets/${id}${variant ? `/${variant}` : ''}` : '';
};
const emptyDraft = () => ({ _id: null, name: '', description: '', bannerImage: null, homeImage: null, showOnHome: true, showInNav: true, status: 'active' });
const idOf = (asset) => asset?._id || asset || null;

function ImageField({ label, hint, asset, wide, canUpload, onUploaded, onRemove }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Choose a JPG, PNG or WebP image.'); return; }
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/assets/admin/upload', file, {
        headers: { 'Content-Type': 'application/octet-stream', 'X-Asset-Type': 'banner', 'X-Asset-Filename': encodeURIComponent(file.name) },
      });
      onUploaded(data.data);
    } catch (err) { setError(err.message || 'Upload failed.'); }
    finally { setBusy(false); }
  }
  return <div className="tag-image-field">
    <span className="tag-field-label">{label}</span>
    <div className={`tag-image-drop${wide ? ' wide' : ''}${asset ? ' has-image' : ''}`}>
      {asset ? <img src={imageUrl(asset)} alt="" /> : <span className="tag-image-empty"><ImagePlus aria-hidden="true" />{busy ? 'Uploading…' : 'Choose image'}</span>}
      {busy && asset && <span className="tag-image-busy">Uploading…</span>}
      <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={label} disabled={!canUpload || busy} onChange={upload} />
    </div>
    <span className="tag-image-meta">
      <small>{error || hint}</small>
      {asset && <button type="button" className="tag-link-button" disabled={busy} onClick={onRemove}>Remove</button>}
    </span>
  </div>;
}

function TagDialog({ draft, onChange, onClose, onSubmit, saving, canUpload, error }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (draft && !node.open) node.showModal();
    if (!draft && node.open) node.close();
  }, [draft]);
  return <dialog ref={dialog} className="tag-dialog" aria-labelledby="tag-dialog-title" onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}>
    {draft && <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <header className="tag-dialog-head">
        <div><h2 id="tag-dialog-title">{draft._id ? 'Edit tag' : 'New tag'}</h2>
          <p>Products can have several tags. Each tag gets its own page at <code>/shop?tag={draft.name.trim() || 'Name'}</code>.</p></div>
        <button type="button" className="tag-icon-button" aria-label="Close" disabled={saving} onClick={onClose}><X aria-hidden="true" /></button>
      </header>
      <div className="tag-dialog-body">
        <label className="tag-field">Tag name
          <input autoFocus required maxLength={60} value={draft.name} placeholder="For example: Temple Collection" onChange={(event) => onChange({ name: event.target.value })} />
          {draft._id && draft.productCount > 0 && <small>Renaming updates all {draft.productCount} product(s) with this tag.</small>}
        </label>
        <label className="tag-field">Description <span className="tag-optional">optional</span>
          <textarea maxLength={300} rows={2} value={draft.description} placeholder="A short line about this collection" onChange={(event) => onChange({ description: event.target.value })} />
        </label>
        <ImageField label="Page banner" hint="Wide image shown at the top of this tag's shop page." wide asset={draft.bannerImage} canUpload={canUpload}
          onUploaded={(asset) => onChange({ bannerImage: asset })} onRemove={() => onChange({ bannerImage: null })} />
        <ImageField label="Tile image" hint="Shown on the homepage and categories page tiles." asset={draft.homeImage} canUpload={canUpload}
          onUploaded={(asset) => onChange({ homeImage: asset })} onRemove={() => onChange({ homeImage: null })} />
        <div className="tag-switches">
          <label className="tag-switch"><input type="checkbox" checked={draft.status === 'active'} onChange={(event) => onChange({ status: event.target.checked ? 'active' : 'inactive' })} />
            <span><strong>Active</strong><small>Inactive tags are hidden on the website and in the product form.</small></span></label>
          <label className="tag-switch"><input type="checkbox" checked={draft.showOnHome} onChange={(event) => onChange({ showOnHome: event.target.checked })} />
            <span><strong>Show on homepage</strong><small>List this tag in the homepage "Shop by tag" section.</small></span></label>
          <label className="tag-switch"><input type="checkbox" checked={Boolean(draft.showInNav)} onChange={(event) => onChange({ showInNav: event.target.checked })} />
            <span><strong>Show in header &amp; shop</strong><small>List this tag in the website's top menu and shop page next to the categories. Hidden while it has no products.</small></span></label>
        </div>
      </div>
      {error && <p className="tag-dialog-error" role="alert">{error}</p>}
      <footer className="tag-dialog-actions">
        <button type="button" className="button secondary" disabled={saving} onClick={onClose}>Cancel</button>
        <button className="button" disabled={saving || !draft.name.trim()}>{saving ? 'Saving…' : draft._id ? 'Save tag' : 'Create tag'}</button>
      </footer>
    </form>}
  </dialog>;
}

export function TagManagementPage() {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('category.create');
  const canUpdate = hasPermission('category.update');
  const canDelete = hasPermission('category.delete');
  const canUpload = hasPermission('asset.upload');
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [dialogError, setDialogError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const { data } = await api.get('/tags/admin/list'); setTags(data.data); }
    catch (err) { setError(err.message || 'Could not load tags.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer); }, [load]);

  async function saveDraft() {
    setBusy(true); setError(''); setMessage(''); setDialogError('');
    const body = {
      name: draft.name.trim(), description: draft.description.trim(), showOnHome: draft.showOnHome, showInNav: Boolean(draft.showInNav), status: draft.status,
      bannerImage: idOf(draft.bannerImage), homeImage: idOf(draft.homeImage),
    };
    try {
      if (draft._id) await api.put(`/tags/${draft._id}`, { ...body, version: draft.__v });
      else await api.post('/tags', body);
      setMessage(draft._id ? `“${body.name}” saved.` : `“${body.name}” created. You can now pick it when adding products.`);
      setDraft(null);
      await load();
    } catch (err) {
      // Shown inside the dialog: the page-level error sits behind the modal and cannot be seen.
      const notFound = err.status === 404 && !draft._id;
      setDialogError(notFound ? 'The server does not support tags yet. Deploy the latest backend, then try again.' : err.message || 'Could not save the tag.');
    }
    finally { setBusy(false); }
  }

  async function patch(tag, changes) {
    setBusy(true); setError(''); setMessage('');
    try { await api.put(`/tags/${tag._id}`, { ...changes, version: tag.__v }); await load(); }
    catch (err) { setError(err.message || 'Could not update the tag.'); await load(); }
    finally { setBusy(false); }
  }

  async function move(index, offset) {
    const order = [...tags];
    const target = index + offset;
    [order[index], order[target]] = [order[target], order[index]];
    setBusy(true); setError(''); setMessage('');
    try {
      // Rewrite positions for the whole list so duplicates from older data are cleaned up too.
      for (const [position, tag] of order.entries()) {
        if (tag.displayOrder !== position) await api.put(`/tags/${tag._id}`, { displayOrder: position, version: tag.__v });
      }
    } catch (err) { setError(err.message || 'Could not reorder tags.'); }
    finally { await load(); setBusy(false); }
  }

  async function archive(tag) {
    const warning = tag.productCount ? ` It will be removed from ${tag.productCount} product(s); the products stay as they are.` : '';
    if (!window.confirm(`Delete the tag “${tag.name}”?${warning}`)) return;
    setBusy(true); setError(''); setMessage('');
    try { await api.delete(`/tags/${tag._id}`); setMessage(`“${tag.name}” deleted.`); await load(); }
    catch (err) { setError(err.message || 'Could not delete the tag.'); }
    finally { setBusy(false); }
  }

  return <main className="admin-page tags-page">
    <PageHeader title="Tags" subtitle="Group products into collections like Bridal or Bestseller. Unlike a category, a product can have many tags.">
      {canCreate && <button type="button" className="button" disabled={busy} onClick={() => setDraft(emptyDraft())}><Plus aria-hidden="true" />Add tag</button>}
    </PageHeader>
    {error && <ErrorState message={error} onRetry={load} />}
    {message && <p className="tags-feedback" role="status">{message}</p>}
    {loading ? <LoadingState /> : <section className="tags-grid" aria-label="Tags">
      {tags.map((tag, index) => <article key={tag._id} className={`tag-card${tag.status === 'inactive' ? ' inactive' : ''}`}>
        <div className="tag-card-media">
          {tag.bannerImage || tag.homeImage ? <img src={imageUrl(tag.bannerImage || tag.homeImage)} alt="" loading="lazy" />
            : <span className="tag-card-placeholder"><TagIcon aria-hidden="true" />No banner yet</span>}
          <span className="tag-card-badges">
            {tag.status === 'inactive' && <span className="tag-badge muted">Inactive</span>}
            {tag.status === 'active' && tag.showOnHome && <span className="tag-badge">On homepage</span>}
            {tag.status === 'active' && tag.showInNav && <span className="tag-badge">In header</span>}
          </span>
        </div>
        <div className="tag-card-body">
          <strong>{tag.name}</strong>
          <span>{tag.productCount} product{tag.productCount === 1 ? '' : 's'}</span>
          {tag.description && <p>{tag.description}</p>}
        </div>
        <div className="tag-card-actions">
          <button type="button" className="tag-icon-button" aria-label={`Move ${tag.name} earlier`} disabled={!canUpdate || busy || index === 0} onClick={() => move(index, -1)}><ArrowLeft aria-hidden="true" /></button>
          <button type="button" className="tag-icon-button" aria-label={`Move ${tag.name} later`} disabled={!canUpdate || busy || index === tags.length - 1} onClick={() => move(index, 1)}><ArrowRight aria-hidden="true" /></button>
          <span className="tag-actions-gap" />
          <button type="button" className="tag-icon-button" aria-label={tag.showOnHome ? `Hide ${tag.name} from homepage` : `Show ${tag.name} on homepage`} title={tag.showOnHome ? 'Hide from homepage' : 'Show on homepage'}
            disabled={!canUpdate || busy} onClick={() => patch(tag, { showOnHome: !tag.showOnHome })}>{tag.showOnHome ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}</button>
          <button type="button" className="tag-icon-button" aria-label={`Edit ${tag.name}`} disabled={!canUpdate || busy} onClick={() => setDraft({ ...emptyDraft(), ...tag, description: tag.description || '' })}><Pencil aria-hidden="true" /></button>
          <button type="button" className="tag-icon-button danger" aria-label={`Delete ${tag.name}`} disabled={!canDelete || busy} onClick={() => archive(tag)}><Trash2 aria-hidden="true" /></button>
        </div>
      </article>)}
      {canCreate && <button type="button" className="tag-add-card" disabled={busy} onClick={() => setDraft(emptyDraft())}>
        <span><Plus aria-hidden="true" /></span><strong>Add tag</strong><small>Name, banner and homepage tile</small>
      </button>}
    </section>}
    <TagDialog draft={draft} saving={busy} canUpload={canUpload} error={dialogError} onClose={() => { setDraft(null); setDialogError(''); }} onSubmit={saveDraft}
      onChange={(changes) => setDraft((current) => ({ ...current, ...changes }))} />
  </main>;
}
