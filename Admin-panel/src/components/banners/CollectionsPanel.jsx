import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/client.js';
import { useAuth } from '../../auth/auth-context.js';
import { ErrorState, LoadingState } from '../AdminComponents.jsx';
import ImageDrop from '../ImageDrop.jsx';
import LinkPicker from '../LinkPicker.jsx';
import { assetImageUrl, isSafeLink } from '../mediaLinks.js';

const errorText = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';
const MAX = 20;

function CardDialog({ draft, onChange, onClose, onDone }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (draft && !node.open) node.showModal();
    if (!draft && node.open) node.close();
  }, [draft]);
  const valid = draft && (draft.image || draft.slot) && draft.title.trim() && draft.link && isSafeLink(draft.link);
  return <dialog ref={dialog} className="bn-dialog narrow" aria-labelledby="col-dialog-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
    {draft && <form onSubmit={(event) => { event.preventDefault(); if (valid) onDone(); }}>
      <header className="bn-dialog-head">
        <div><h2 id="col-dialog-title">{draft.index === null ? 'New collection card' : 'Edit collection card'}</h2>
          <p>A card in the homepage "Our curated collections" carousel.</p></div>
        <button type="button" className="bn-icon" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
      </header>
      <div className="bn-dialog-body col-dialog-body">
        <ImageDrop label="Card image" hint="Portrait, about 900 × 1200 px." ratio="3 / 4" asset={draft.image} emptyText="Choose card image"
          onUploaded={(asset) => onChange({ image: asset._id })} />
        <div className="bn-dialog-fields">
          <label>Small label <span className="bn-optional">optional</span><input maxLength={40} value={draft.kicker} placeholder="e.g. Bridal" onChange={(event) => onChange({ kicker: event.target.value })} /></label>
          <label>Title<input required maxLength={80} value={draft.title} placeholder="e.g. The wedding vault" onChange={(event) => onChange({ title: event.target.value })} /></label>
          <LinkPicker label="When tapped, go to" value={draft.link} allowEmpty={false} onChange={(link) => onChange({ link })} />
        </div>
      </div>
      <footer className="bn-dialog-actions">
        <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
        <button className="button" disabled={!valid}>{draft.index === null ? 'Add card' : 'Update card'}</button>
      </footer>
    </form>}
  </dialog>;
}

export default function CollectionsPanel() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('banner.update');
  const [data, setData] = useState(null);
  const [items, setItems] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(null);

  const load = useCallback(async () => {
    setError(''); setSaveError('');
    try {
      const { data: response } = await api.get('/admin/content/collections');
      setData(response.data); setItems(response.data.items); setDirty(false);
    } catch (err) { setError(errorText(err)); }
  }, []);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  const change = (next) => { setItems(next); setDirty(true); setMessage(''); setSaveError(''); };
  const move = (index, offset) => { const next = [...items]; [next[index], next[index + offset]] = [next[index + offset], next[index]]; change(next); };
  const remove = (index) => { if (window.confirm(`Remove “${items[index].title}” from the carousel?`)) change(items.filter((_, i) => i !== index)); };
  function finishDraft() {
    const old = draft.index === null ? null : items[draft.index];
    const card = { image: draft.image, ...(old?.slot ? { slot: old.slot } : {}), kicker: draft.kicker.trim(), title: draft.title.trim(), link: draft.link.trim() };
    change(draft.index === null ? [...items, card] : items.map((item, i) => (i === draft.index ? card : item)));
    setDraft(null);
  }

  async function save() {
    const missing = items.map((item, index) => (item.image || item.slot ? null : `“${item.title}” (card ${index + 1})`)).filter(Boolean);
    if (missing.length) { setSaveError(`Add an image to ${missing.join(', ')}: click its pencil, choose a card image, then save again. Or remove the card.`); return; }
    setSaving(true); setSaveError(''); setMessage('');
    try {
      const { data: response } = await api.put('/admin/content/collections', {
        version: data.version, items: items.map(({ image, slot, kicker, title, link }) => ({ image: image?._id || image || null, ...(slot ? { slot } : {}), kicker: kicker || '', title, link })),
      });
      setData((current) => ({ ...current, version: response.data.version, custom: true }));
      setItems(response.data.items); setDirty(false);
      setMessage('Collections saved and live on the homepage.');
    } catch (err) { setSaveError(`Not saved: ${errorText(err)}`); }
    finally { setSaving(false); }
  }

  return <section className="bn-panel">
    <div className="bn-panel-head">
      <div><h2>Curated collections</h2><p>Cards in the homepage "Our curated collections" carousel. Add, reorder, edit or remove cards, then save.</p></div>
      <button type="button" className="button" disabled={!canEdit || !data || items.length >= MAX} onClick={() => setDraft({ index: null, image: '', kicker: '', title: '', link: '' })}><Plus aria-hidden="true" />Add card</button>
    </div>
    {data && !data.custom && <p className="bn-hint">Showing the original cards. Your first save replaces them with this list.</p>}
    {message && <p className="bn-feedback" role="status">{message}</p>}
    {error && <ErrorState message={error} onRetry={load} />}
    {!data && !error ? <LoadingState /> : data && <>
      <div className="col-grid">
        {items.map((item, index) => <article key={`${index}-${item.title}`} className="col-card">
          <div className="col-card-media">
            {item.image ? <img src={assetImageUrl(item.image, 'm')} alt="" loading="lazy" /> : <span className="col-missing">{item.slot ? <>Built-in picture<small>The website shows its standard photo for this card. Click the pencil to upload your own.</small></> : <>No image yet<small>Click the pencil to add one before saving.</small></>}</span>}
            <span className="bn-position">{index + 1}</span>
            <div className="col-card-text">{item.kicker && <small>{item.kicker}</small>}<strong>{item.title}</strong></div>
          </div>
          <span className="col-card-link" title={item.link}>{item.link}</span>
          <div className="bn-card-actions">
            <button type="button" className="bn-icon" aria-label={`Move ${item.title} earlier`} disabled={!canEdit || index === 0} onClick={() => move(index, -1)}><ArrowLeft aria-hidden="true" /></button>
            <button type="button" className="bn-icon" aria-label={`Move ${item.title} later`} disabled={!canEdit || index === items.length - 1} onClick={() => move(index, 1)}><ArrowRight aria-hidden="true" /></button>
            <span className="bn-gap" />
            <button type="button" className="bn-icon" aria-label={`Edit ${item.title}`} disabled={!canEdit} onClick={() => setDraft({ index, slot: item.slot, image: item.image?._id || item.image || '', kicker: item.kicker || '', title: item.title, link: item.link })}><Pencil aria-hidden="true" /></button>
            <button type="button" className="bn-icon danger" aria-label={`Remove ${item.title}`} disabled={!canEdit || items.length <= 1} onClick={() => remove(index)}><Trash2 aria-hidden="true" /></button>
          </div>
        </article>)}
        {canEdit && items.length < MAX && <button type="button" className="bn-add-tile" onClick={() => setDraft({ index: null, image: '', kicker: '', title: '', link: '' })}>
          <span><Plus aria-hidden="true" /></span><strong>Add card</strong><small>Image, title and link</small>
        </button>}
      </div>
      <div className={`bn-save-bar${dirty ? ' dirty' : ''}`}>
        {saveError ? <span className="bn-save-error" role="alert">{saveError}</span> : <span>{dirty ? 'You have unsaved changes' : data.custom ? 'All changes are live' : 'Original cards are showing'}</span>}
        <span className="bn-save-actions">
          {dirty && <button type="button" className="button secondary" disabled={saving} onClick={load}>Discard</button>}
          <button type="button" className="button" disabled={!canEdit || saving || !dirty} onClick={save}>{saving ? 'Saving…' : 'Save and publish'}</button>
        </span>
      </div>
    </>}
    <CardDialog draft={draft} onClose={() => setDraft(null)} onDone={finishDraft} onChange={(changes) => setDraft((current) => ({ ...current, ...changes }))} />
  </section>;
}
