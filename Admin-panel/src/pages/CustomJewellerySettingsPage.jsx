import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, Image as ImageIcon, Inbox, MousePointerClick, Plus, Save, Settings2, SlidersHorizontal, ToggleRight, Trash2, Type } from 'lucide-react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ErrorState, FormCard, LoadingState, PageHeader, Pagination } from '../components/AdminComponents.jsx';

// Form & fields, Options & pricing and Offers ticker are no longer edited here (their stored values stay untouched).
const tabs = [['banner', 'Banner & Promo'], ['guide', 'Guide']];
const tabIcons = { banner: ImageIcon, guide: BookOpen };
const bannerGroups = [
  { title: 'Visibility', hint: 'Turn the banner and its animation on or off.', icon: ToggleRight, keys: ['enabled', 'animationEnabled'] },
  { title: 'Content', hint: 'Text shown on the banner. The highlight word is styled within the heading.', icon: Type, keys: ['eyebrow', 'heading', 'highlightWord', 'tagline', 'description'] },
  { title: 'Button', hint: 'Text shown on the call-to-action button.', icon: MousePointerClick, keys: ['ctaText'] },
];
// Not editable here; their stored values are kept and saved back unchanged.
const hiddenBannerKeys = new Set(['ctaColor', 'textColor', 'backgroundStart', 'backgroundEnd', 'overlayOpacity', 'slides', 'trustPoints']);
const assetBase = `${api.defaults.baseURL.replace(/\/+$/, '')}/assets/`;
const assetId = (value) => typeof value === 'string' ? value : value?._id || value?.id || '';
const clone = (value) => JSON.parse(JSON.stringify(value));
const title = (value) => String(value).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, (letter) => letter.toUpperCase());

function normalize(value, key = '') {
  if (key === 'purities' && Array.isArray(value)) return value.filter((item) => String(item.key).trim() !== '14' && !/\b14\s*kt\b/i.test(item.label)).map((item) => normalize(item));
  if (Array.isArray(value)) return value.map((item) => normalize(item));
  if (!value || typeof value !== 'object') return value;
  if (/(?:image|Image)$/.test(key)) return assetId(value) || null;
  return Object.fromEntries(Object.entries(value).filter(([name]) => name !== '_id' && name !== 'id')
    .map(([name, item]) => [name, normalize(item, name)]));
}

const blankChoice = () => ({ key: `option-${Date.now()}`, label: 'New option', enabled: true, displayOrder: 0 });
const blankRow = (section, path) => {
  if (path.endsWith('trustPoints')) return { text: 'New trust point', icon: 'sparkles', displayOrder: 0 };
  if (path.endsWith('slides')) return { enabled: true, displayOrder: 0, startsAt: null, endsAt: null, focalPosition: 'center', desktopImage: null, tabletImage: null, mobileImage: null, popupImage: null };
  if (path.endsWith('steps')) return { key: `step-${Date.now()}`, label: 'New step', displayOrder: 0 };
  if (path.endsWith('fields')) return { key: 'requirements', enabled: true, label: 'New field', placeholder: '', helperText: '', required: false, displayOrder: 0, step: 1, applicableCategorySlugs: [] };
  if (path.endsWith('sizeRules')) return { categorySlug: '', field: 'ringSize', label: 'Size', options: [] };
  if (path.endsWith('solitaireSizes')) return { key: `size-${Date.now()}`, label: 'New size', carat: 0.5, approximateMm: 5.2, enabled: true, displayOrder: 0 };
  if (path.endsWith('images')) return { image: null, caption: '', displayOrder: 0 };
  if (path.endsWith('messages')) return { text: 'New offer message', enabled: true, displayOrder: 0 };
  if (path.endsWith('.options')) return blankChoice();
  if (path.endsWith('purities') || path.endsWith('goldColours') || path.endsWith('typeGauge') || path.endsWith('diamondTypes')) return blankChoice();
  return section === 'options' ? blankChoice() : {};
};

function MediaSelect({ value, assets, onChange, label, unavailable, canUpload, onUpload }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const uploadLabel = /desktopImage|tabletImage|mobileImage|popupImage/i.test(label) ? 'Upload banner image' : /image/i.test(label) ? 'Upload guide image' : 'Upload image';
  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setUploadError('Choose a JPEG, PNG, or WebP image up to 10 MB.');
      return;
    }
    setUploading(true); setUploadError('');
    try {
      const asset = await onUpload(file);
      onChange(asset._id);
    } catch (error) { setUploadError(error.message || 'Image upload failed.'); }
    finally { setUploading(false); }
  }
  return <div className="custom-editor-field custom-media-select"><span>{title(label)}</span>
    <select aria-label={title(label)} value={assetId(value)} onChange={(event) => onChange(event.target.value || null)}>
      <option value="">No image selected</option>
      {assets.map((item) => <option key={item._id} value={item._id}>{item.originalFilename || item.filename || item._id}</option>)}
      {value && !assets.some((item) => item._id === assetId(value)) && <option value={assetId(value)}>Current image</option>}
    </select>
    <div className="custom-media-actions">
      {canUpload && <label className="button secondary">{uploading ? 'Uploading…' : uploadLabel}<input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={uploading} onChange={upload} /></label>}
      {value && <img className="custom-asset-preview" src={`${assetBase}${assetId(value)}/s`} alt="Selected media preview" />}
    </div>
    {unavailable && <small>To select an existing image, your role needs Asset View access.</small>}
    {uploadError && <small className="custom-upload-error" role="alert">{uploadError}</small>}
  </div>;
}

function SettingNode({ value, name, path, section, onChange, onRemove, onMove, assets, noAssets, canUpload, onUpload }) {
  const label = title(name || section);
  if (Array.isArray(value) && (value.length === 0 && (path.endsWith('applicableCategorySlugs') || path.endsWith('.values')) || typeof value[0] === 'string')) return <fieldset className="custom-editor-array">
    <legend>{label}</legend>
    {value.map((item, itemIndex) => <div className="custom-editor-list-row" key={`${path}-${itemIndex}`}>
      <input aria-label={`${label} ${itemIndex + 1}`} value={item} onChange={(event) => onChange(`${path}.${itemIndex}`, event.target.value)} />
      <button className="button danger" type="button" aria-label={`Remove ${label} ${itemIndex + 1}`} onClick={() => onRemove(path, itemIndex)}><Trash2 size={15} /></button>
    </div>)}
    <button className="button secondary" type="button" onClick={() => onChange(path, [...value, ''])}><Plus size={15} /> Add {title(name).replace(/s$/, '')}</button>
  </fieldset>;
  if (Array.isArray(value)) return <fieldset className="custom-editor-array">
    <legend>{label}</legend>
    {value.map((item, itemIndex) => <article className="custom-editor-item" key={`${path}-${itemIndex}`}>
      <div className="custom-editor-item-head"><strong>{title(name)} {itemIndex + 1}</strong>
        <div className="custom-editor-row-actions">
          <button className="button secondary" type="button" aria-label={`Move ${label} up`} disabled={itemIndex === 0} onClick={() => onMove(path, itemIndex, -1)}><ArrowUp size={15} /></button>
          <button className="button secondary" type="button" aria-label={`Move ${label} down`} disabled={itemIndex === value.length - 1} onClick={() => onMove(path, itemIndex, 1)}><ArrowDown size={15} /></button>
          <button className="button danger" type="button" aria-label={`Remove ${label}`} onClick={() => onRemove(path, itemIndex)}><Trash2 size={15} /></button>
        </div>
      </div>
      <SettingNode value={item} name={`${name} item`} path={`${path}.${itemIndex}`} section={section} onChange={onChange} onRemove={onRemove} onMove={onMove} assets={assets} noAssets={noAssets} canUpload={canUpload} onUpload={onUpload} />
    </article>)}
    <button className="button secondary" type="button" onClick={() => {
      if (path.endsWith('fields')) {
        const keys = ['goldPurity', 'goldColour', 'productSize', 'typeGauge', 'diamondSize', 'sampleDesign', 'budget', 'requirements'];
        const nextKey = keys.find((key) => !value.some((field) => field.key === key));
        if (!nextKey) return;
        onChange(path, [...value, { key: nextKey, enabled: true, label: title(nextKey), placeholder: '', helperText: '', required: false, displayOrder: value.length, step: 1, applicableCategorySlugs: [] }]);
        return;
      }
      onChange(path, [...value, blankRow(section, path)]);
    }} disabled={path.endsWith('fields') && !['goldPurity', 'goldColour', 'productSize', 'typeGauge', 'diamondSize', 'sampleDesign', 'budget', 'requirements'].some((key) => !value.some((field) => field.key === key))}><Plus size={15} /> Add {title(name).replace(/s$/, '')}</button>
  </fieldset>;

  if (value && typeof value === 'object') {
    const fields = Object.entries(value).map(([childName, child]) => <SettingNode key={`${path}.${childName}`} value={child} name={childName} path={`${path}.${childName}`} section={section} onChange={onChange} onRemove={onRemove} onMove={onMove} assets={assets} noAssets={noAssets} canUpload={canUpload} onUpload={onUpload} />);
    if (/\.\d+$/.test(path)) return <div className="custom-editor-grid custom-editor-item-fields">{fields}</div>;
    return <fieldset className="custom-editor-object">{path !== section && <legend>{label}</legend>}<div className="custom-editor-grid">{fields}</div></fieldset>;
  }

  const change = (next) => onChange(path, next);
  if (typeof value === 'boolean') return <label className="custom-editor-check"><input type="checkbox" checked={value} onChange={(event) => change(event.target.checked)} /><span>{label}</span></label>;
  if (/(?:image|Image)$/.test(name)) return <MediaSelect value={value} assets={assets} onChange={change} label={name} unavailable={noAssets} canUpload={canUpload} onUpload={onUpload} />;
  if (/(?:startsAt|endsAt)$/.test(name)) {
    const dateValue = value ? new Date(value).toISOString().slice(0, 16) : '';
    return <label className="custom-editor-field"><span>{label}</span><input type="datetime-local" value={dateValue} onChange={(event) => change(event.target.value ? new Date(event.target.value).toISOString() : null)} /></label>;
  }
  if (typeof value === 'number') {
    const money = /(?:Paise)$/.test(name);
    const fieldLabel = money ? `${title(name.replace(/Paise$/, ''))} (₹)` : label;
    return <label className="custom-editor-field"><span>{fieldLabel}</span><input type="number" min={money ? 0 : undefined} step={money ? '0.01' : 'any'} value={money ? value / 100 : value} onChange={(event) => change(event.target.value === '' ? 0 : money ? Math.round(Number(event.target.value) * 100) : Number(event.target.value))} /></label>;
  }
  if (/(?:Color|Colour|backgroundStart|backgroundEnd)$/.test(name) && /^#[\da-f]{6}$/i.test(value)) return <label className="custom-editor-field"><span>{label}</span><span className="custom-color-input"><input type="color" value={value} onChange={(event) => change(event.target.value)} /><input value={value} maxLength={7} onChange={(event) => change(event.target.value)} /></span></label>;
  if (value === null) return <label className="custom-editor-field"><span>{label}</span><input value="" onChange={(event) => change(event.target.value || null)} /></label>;
  const longText = /description|subtitle|consentText|successMessage|helperText|placeholder/i.test(name);
  return <label className="custom-editor-field"><span>{label}</span>{longText
    ? <textarea rows={3} value={value ?? ''} onChange={(event) => change(event.target.value)} />
    : <input value={value ?? ''} onChange={(event) => change(event.target.value)} />}</label>;
}

function SettingsGroup({ title: heading, hint, icon: Icon, children }) {
  return <section className="custom-group">
    <header className="custom-group-head">{Icon && <span className="custom-group-icon"><Icon size={17} /></span>}<div><h3>{heading}</h3>{hint && <p>{hint}</p>}</div></header>
    <div className="custom-group-body">{children}</div>
  </section>;
}

function BannerEditor({ value, nodeProps }) {
  const known = new Set(bannerGroups.flatMap((group) => group.keys));
  const extra = Object.keys(value || {}).filter((key) => !known.has(key) && !hiddenBannerKeys.has(key));
  const groups = extra.length ? [...bannerGroups, { title: 'More settings', icon: SlidersHorizontal, keys: extra }] : bannerGroups;
  return <div className="custom-group-stack">{groups.map((group) => {
    const keys = group.keys.filter((key) => key in (value || {}));
    if (!keys.length) return null;
    const single = keys.length === 1 && Array.isArray(value[keys[0]]);
    return <SettingsGroup key={group.title} {...group}>
      {single
        ? <SettingNode value={value[keys[0]]} name={keys[0]} path={`banner.${keys[0]}`} {...nodeProps} />
        : <div className="custom-editor-grid">{keys.map((key) => <SettingNode key={key} value={value[key]} name={key} path={`banner.${key}`} {...nodeProps} />)}</div>}
    </SettingsGroup>;
  })}</div>;
}

export function Preview({ section, value, assets = [] }) {
  if (!value) return null;
  if (section === 'banner') {
    const slide = value.slides?.find((item) => item.enabled) || value.slides?.[0];
    const image = assets.find((asset) => asset._id === assetId(slide?.desktopImage));
    return <aside className="custom-settings-preview" style={{ '--custom-start': value.backgroundStart, '--custom-end': value.backgroundEnd, '--custom-text': value.textColor, '--custom-cta': value.ctaColor }}>
      {image && <img className="custom-settings-preview-image" src={`${assetBase}${image._id}/m`} alt="Selected banner preview" />}
      <div><small>{value.eyebrow}</small><h2>{value.heading}</h2><p>{value.tagline}</p><p>{value.description}</p><button type="button">{value.ctaText}</button><ul>{(value.trustPoints || []).map((point, index) => <li key={`${point.text}-${index}`}>{point.text}</li>)}</ul></div>
    </aside>;
  }
  if (section === 'form') return <div className="custom-settings-summary"><strong>{value.popupHeading}</strong><p>{value.subtitle}</p><ol>{(value.steps || []).map((step) => <li key={step.key}>{step.label}</li>)}</ol><div className="custom-preview-fields">{(value.fields || []).filter((field) => field.enabled).map((field) => <span key={field.key}>{field.label}{field.required ? ' *' : ''}</span>)}</div></div>;
  if (section === 'options') return <div className="custom-settings-summary"><strong>Customer choices</strong><p><b>Gold purity</b><br />{(value.purities || []).filter((item) => item.enabled).map((item) => item.label).join(' · ') || 'No purity options enabled'}</p><p><b>Gold colour</b><br />{(value.goldColours || []).filter((item) => item.enabled).map((item) => item.label).join(' · ') || 'No gold colours enabled'}</p><small>{value.budget?.enabled ? `Budget range: ₹${(value.budget.minPaise / 100).toLocaleString('en-IN')} – ₹${(value.budget.maxPaise / 100).toLocaleString('en-IN')}` : 'Budget selection disabled'}</small></div>;
  if (section === 'guide') return <div className="custom-settings-summary"><strong>Guide preview</strong><p>{value.enabled ? value.buttonText : 'Guide is disabled'}</p><small>{value.images?.length || 0} chart image(s) configured</small></div>;
  return <div className="custom-settings-summary"><strong>{value.enabled ? 'Offers ticker is active' : 'Offers ticker is paused'}</strong><p>Message interval: {(value.intervalMs || 0) / 1000} seconds</p><ul>{(value.messages || []).filter((message) => message.enabled).map((message, index) => <li key={`${message.text}-${index}`}>{message.text}</li>)}</ul></div>;
}

function CustomerRequestCard({ row }) {
  const [imageUrl, setImageUrl] = useState('');
  useEffect(() => {
    if (!row.sampleFile) return undefined;
    let current = true;
    let objectUrl = '';
    api.get(`/admin/enquiries/general/${row._id}/sample`, { responseType: 'blob' })
      .then((response) => { const nextUrl = URL.createObjectURL(response.data); if (current) { objectUrl = nextUrl; setImageUrl(nextUrl); } else URL.revokeObjectURL(nextUrl); })
      .catch(() => {});
    return () => { current = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [row._id, row.sampleFile]);

  return <article className="custom-request-card">
    <header><div><strong>{row.name}</strong><small>{row.createdAt ? new Date(row.createdAt).toLocaleString() : ''}</small></div><span>{row.status?.replace('_', ' ') || 'new'}</span></header>
    <p>{[row.phone, row.email, row.location].filter(Boolean).join(' · ')}</p>
    <div className="custom-request-card-details"><pre>{row.message}</pre>{imageUrl && <a href={imageUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${row.name}'s uploaded design`}><img src={imageUrl} alt={`${row.name}'s uploaded design reference`} /></a>}</div>
  </article>;
}

function CustomerRequestsPanel() {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading'); setError('');
    try {
      const response = await api.get('/admin/enquiries/general', { params: { q: 'Custom jewellery request', page, limit: 25 } });
      setRows(response.data?.data || []); setPages(response.data?.pagination?.pages || 0); setState('ready');
    } catch (requestError) { setError(requestError.message || 'Customer requests could not be loaded.'); setState('error'); }
  }, [page]);
  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer); }, [load]);

  return <FormCard title="Customer customization requests" className="custom-settings-card">
    <p className="custom-settings-help">Review each customer’s design choices, contact details, and uploaded reference image.</p>
    {state === 'loading' && <LoadingState message="Loading customer requests..." />}
    {state === 'error' && <ErrorState message={error} onRetry={load} />}
    {state === 'ready' && !rows.length && <p className="custom-settings-empty">No custom jewellery requests yet.</p>}
    {state === 'ready' && !!rows.length && <><div className="custom-request-list">{rows.map((row) => <CustomerRequestCard row={row} key={row._id} />)}</div><Pagination page={page} pages={pages} onPage={setPage} /></>}
  </FormCard>;
}

export function CustomJewellerySettingsPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('custom_order_settings.update');
    const canUpload = canEdit && hasPermission('asset.upload');
  const [settings, setSettings] = useState(null);
  const [savedSections, setSavedSections] = useState(null);
  const [assets, setAssets] = useState([]);
  const [noAssets, setNoAssets] = useState(false);
  const [section, setSection] = useState('banner');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showRequests, setShowRequests] = useState(false);

  async function uploadAsset(file) {
    const response = await api.post('/assets/admin/upload', file, { headers: {
      'Content-Type': 'application/octet-stream', 'X-Asset-Type': 'banner',
      'X-Asset-Filename': encodeURIComponent(file.name),
    } });
    const asset = response.data?.data;
    if (!asset?._id) throw new Error('The uploaded image could not be selected.');
    setAssets((current) => [asset, ...current.filter((item) => item._id !== asset._id)]);
    return asset;
  }

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await api.get('/admin/custom-jewellery/settings');
      const normalized = normalize(response.data?.data);
      setSettings(normalized);
      setSavedSections(Object.fromEntries(tabs.map(([key]) => [key, JSON.stringify(normalized[key])])));
      setLoading(false);
    } catch (err) { setError(err.message || 'Custom jewellery settings could not be loaded.'); setLoading(false); }
  }, []);
  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer); }, [load]);
  useEffect(() => {
    api.get('/assets/admin/list', { params: { page: 1, limit: 100 } })
      .then((response) => setAssets((response.data?.data || []).filter((item) => (item.mimeType || '').startsWith('image/'))))
      .catch(() => setNoAssets(true));
  }, []);
  const dirty = useMemo(() => Boolean(settings && savedSections && tabs.some(([key]) => savedSections[key] !== JSON.stringify(settings[key]))), [settings, savedSections]);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function update(path, next) {
    const parts = path.split('.');
    setSettings((current) => {
      const updated = clone(current);
      let cursor = updated;
      for (let index = 0; index < parts.length - 1; index += 1) cursor = cursor[parts[index]];
      cursor[parts.at(-1)] = next;
      return updated;
    });
    setNotice('');
  }
  function remove(path, index) { const list = path.split('.').reduce((at, key) => at[key], settings); update(path, list.filter((_, i) => i !== index)); }
  function move(path, index, direction) {
    const list = path.split('.').reduce((at, key) => at[key], settings).slice();
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    list.forEach((item, order) => { if (item && typeof item === 'object' && 'displayOrder' in item) item.displayOrder = order; });
    update(path, list);
  }
  async function save() {
    if (!canEdit || !settings) return;
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await api.put(`/admin/custom-jewellery/settings/${section}`, { version: settings.__v, data: settings[section] });
      const fresh = normalize(response.data?.data);
      setSettings(fresh);
      setSavedSections(Object.fromEntries(tabs.map(([key]) => [key, JSON.stringify(fresh[key])])));
      setNotice(`${tabs.find(([key]) => key === section)?.[1]} saved.`);
    } catch (err) { setError(err.message || 'Settings could not be saved. Review the values and try again.'); }
    finally { setSaving(false); }
  }

  return <main className="custom-settings-page">
    <PageHeader title="Custom Order Settings" subtitle="Manage customer-facing bespoke jewellery settings. Each section saves independently." icon={Settings2} />
    <nav className="custom-settings-tabs" aria-label="Custom jewellery settings sections">{tabs.map(([key, label]) => { const Icon = tabIcons[key]; return <button type="button" key={key} aria-current={!showRequests && section === key ? 'page' : undefined} className={!showRequests && section === key ? 'active' : ''} onClick={() => {
      if (dirty && !window.confirm('You have unsaved settings. Leave this tab and keep the changes as a draft?')) return;
      setSection(key); setShowRequests(false);
    }}><Icon size={16} />{label}</button>; })}{hasPermission('enquiry.view') && <button type="button" aria-current={showRequests ? 'page' : undefined} className={showRequests ? 'active' : ''} onClick={() => {
      if (dirty && !window.confirm('You have unsaved settings. Leave this tab and keep the changes as a draft?')) return;
      setShowRequests(true);
    }}><Inbox size={16} />Customer Requests</button>}</nav>
    {error && <ErrorState message={error} onRetry={load} />}
    {notice && <p className="custom-settings-notice" role="status">{notice}</p>}
    {showRequests && <CustomerRequestsPanel />}
    {!showRequests && loading && <LoadingState message="Loading custom jewellery settings…" />}
    {!showRequests && !loading && settings && <>
      <div className={`custom-settings-layout${section === 'banner' ? ' custom-settings-layout--single' : ''}`}>
        <FormCard title={`${tabs.find(([key]) => key === section)?.[1]} configuration`} className="custom-settings-card">
          <p className="custom-settings-help">{section === 'banner' ? 'Edit the banner customers see on the custom jewellery page. Changes go live when you save Banner & Promo.' : section === 'guide' ? 'Upload the guide banners customers will see when they open Guide, then save Guide.' : 'Changes are saved to the shared settings service and take effect when saved.'}</p>
          {section === 'banner'
            ? <BannerEditor value={settings.banner} nodeProps={{ section, onChange: update, onRemove: remove, onMove: move, assets, noAssets, canUpload, onUpload: uploadAsset }} />
            : <SettingNode value={settings[section]} name={section} path={section} section={section} onChange={update} onRemove={remove} onMove={move} assets={assets} noAssets={noAssets} canUpload={canUpload} onUpload={uploadAsset} />}
          {section === 'guide' && <section className="custom-guide-included"><div><strong>Included customer guides</strong><small>These two diamond guides are available to customers in the Guide popup.</small></div><div className="custom-guide-included-grid"><figure><img src="/assets/b/4c-cut.webp" alt="Diamond cut grade guide" /><figcaption>Diamond cut grade</figcaption></figure><figure><img src="/assets/b/4c-carat.webp" alt="Diamond carat and size guide" /><figcaption>Diamond carat and size</figcaption></figure></div></section>}
          {!canEdit && <p role="note">Your role can view settings but cannot save changes.</p>}
          <div className="custom-settings-actions"><span>{dirty ? <b className="custom-unsaved">Unsaved changes</b> : 'All changes saved'} · Version {settings.__v}</span><button type="button" className="button" onClick={save} disabled={!canEdit || saving}><Save size={16} />{saving ? 'Saving…' : `Save ${tabs.find(([key]) => key === section)?.[1]}`}</button></div>
        </FormCard>
        {section !== 'banner' && <FormCard title="Live customer preview" className="custom-settings-preview-card"><Preview section={section} value={settings[section]} assets={assets} /></FormCard>}
      </div>
    </>}
  </main>;
}
