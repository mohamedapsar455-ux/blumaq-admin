import OurStoryEditor from '../components/OurStoryEditor.jsx';
import { SectionImages, UploadImage } from '../components/StoreImages.jsx';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import CustomerSectionsEditor from '../components/CustomerSectionsEditor.jsx';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader, Pagination, SearchBar, StatusToggle } from '../components/AdminComponents.jsx';

const LIMIT = 20;
const assetId = (asset) => typeof asset === 'string' ? asset : asset?._id || '';
const errorText = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';
const assetBase = api.defaults.baseURL.replace(/\/+$/, '') + '/assets/';
const assetUrl = asset => assetId(asset) ? assetBase + assetId(asset) + '/s' : '';
const assetLargeUrl = asset => assetId(asset) ? assetBase + assetId(asset) + '/m' : '';

function BannerPreview({ row }) {
  const background = assetUrl(row.layout?.scatterImage);
  const foreground = assetUrl(row.layout?.gemImage) || assetUrl(row.image) || assetUrl(row.mobileImage);
  if (!foreground && !background) return 'No image';
  return (
    <div className="banner-preview">
      {background && <img src={background} alt="" />}
      {foreground && <img src={foreground} alt={row.bigTitle || row.smallTitle || 'Banner'} />}
    </div>
  );
}

function BrandVideoSetup() {
  const { hasPermission } = useAuth();
  const [config, setConfig] = useState(null);
  const [video, setVideo] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/admin/content/brand-video').catch(async err => {
        if (err.status !== 404) throw err;
        // Older servers expose the storefront video only through the public homepage.
        const response = await api.get('/homepage');
        const sections = response.data.data?.sections || [];
        const videos = key => sections.find(section => section.key === key)?.videos || [];
        const selected = videos('brand_video')[0] ||
          videos('reels').find(item => item.video?.filename === 'reel-bridal.mp4');
        return { data: { data: {
          readOnly: true, video: assetId(selected?.video), poster: assetUrl(selected?.poster),
        } } };
      });
      setConfig(data.data);
      setVideo(data.data.video || '');
    } catch (err) { setError(errorText(err)); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.put('/admin/content/brand-video', { video, version: config.version });
      setConfig((current) => ({ ...current, ...data.data }));
      setMessage('Homepage video updated.');
    } catch (err) { setError(errorText(err)); }
    finally { setSaving(false); }
  };

  return (
    <FormCard title="Homepage video banner">
      {error && <ErrorState message={error} onRetry={load} />}
      {message && <p role="status">{message}</p>}
      {!config && !error && <LoadingState />}
      {config?.readOnly && <>
        <p>Homepage video editing is unavailable on this server.</p>
        {video && <video src={assetBase + video} poster={config.poster || undefined}
          controls preload="none" width="320" aria-label="Current homepage video" />}
      </>}
      {config && !config.readOnly && (
        <form className="content-form" onSubmit={save}>
          <label>Background video
            <select value={video} onChange={(event) => setVideo(event.target.value)} disabled={saving || !hasPermission('banner.update')}>
              <option value="" disabled>Choose a video from the Media Library</option>
              {config.videos.map((asset) => <option key={asset._id} value={asset._id}>{asset.originalFilename || asset.filename}</option>)}
            </select>
          </label>
          {video && <video key={video} src={assetBase + video} controls preload="metadata" width="320" aria-label="Selected background video" />}
          <button className="button" disabled={!video || video === config.video || saving || !hasPermission('banner.update')}>
            {saving ? 'Saving…' : 'Save homepage video'}
          </button>
        </form>
      )}
    </FormCard>
  );
}

function BannerSetup() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState('');
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyRows, setBusyRows] = useState({});
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const emptyForm = () => ({ type: 'hero', image: '', link: '', customLink: false, displayOrder: 0 });
  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    api.get('/categories/admin/list', { params: { page: 1, limit: 100 }, signal: controller.signal })
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const presetLinks = useMemo(() => [
    { value: '/', label: 'Home page' },
    { value: '/shop', label: 'All jewellery' },
    ...categories.filter((category) => category.slug).map((category) => ({ value: `/category/${category.slug}`, label: `Category – ${category.name || category.slug}` })),
    { value: '/shop?tag=Bridal', label: 'Bridal collection' },
    { value: '/our-story', label: 'Our Story' },
    { value: '/contact', label: 'Contact / store' },
  ], [categories]);
  const formFromRow = (row) => {
    const link = row.button1?.link || '';
    return { type: row.type, image: assetId(row.image), link, customLink: Boolean(link) && !presetLinks.some((option) => option.value === link), displayOrder: row.displayOrder || 0 };
  };

  const load = useCallback(async () => {
    setState('loading'); setError('');
    try {
      const list = await api.get('/admin/content/banners', {
        params: { page, limit: LIMIT, q: query || undefined },
      });
      setRows(list.data.data || []); setTotal(list.data.pagination?.total || 0); setPages(list.data.pagination?.pages || 0);
      setState('ready');
    } catch (err) { setError(errorText(err)); setState('error'); }
  }, [page, query]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  const startCreate = () => { setEditing(null); setFormOpen(true); setForm({ ...emptyForm(), displayOrder: total }); setMessage(''); };
  const startEdit = (row) => { setEditing(row); setFormOpen(true); setForm(formFromRow(row)); setMessage(''); };
  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const resetForm = () => {
    if (!editing) { setForm({ ...emptyForm(), displayOrder: total }); return; }
    setForm(formFromRow(editing));
  };

  const save = async (event) => {
    event.preventDefault(); setMessage('');
    if (!form.image) {
      setMessage('Choose a banner image before saving.');
      return;
    }
    const link = form.link.trim();
    if (link && !(/^\/(?!\/)/.test(link) || /^https:\/\/\S+$/i.test(link))) {
      setMessage('Redirect location must be a site path like /shop or a full https:// link.');
      return;
    }
    setSaving(true);
    const payload = {
      type: form.type,
      image: form.image,
      // Banners are a single image plus an optional redirect; clear text saved by older versions.
      smallTitle: '', bigTitle: '', description: '',
      button1: { name: '', link }, button2: { name: '', link: '' },
      displayOrder: Number(form.displayOrder), layout: { theme: 'photo' },
    };
    try {
      if (editing) await api.put(`/admin/content/banners/${editing._id}`, { ...payload, version: editing.__v });
      else await api.post('/admin/content/banners', payload);
      setMessage(editing ? 'Banner updated.' : 'Banner created as a draft.'); setEditing(null); setFormOpen(false); await load();
    } catch (err) { setMessage(errorText(err)); }
    finally { setSaving(false); }
  };

  async function setPublished(row, published) {
    setBusyRows((current) => ({ ...current, [row._id]: true }));
    setMessage('');
    try {
      await api.put(`/admin/content/banners/${row._id}/publication`, { published, version: row.__v });
      setMessage(published ? 'Banner published on the storefront.' : 'Banner unpublished from the storefront.');
      await load();
    } catch (err) { setMessage(errorText(err)); }
    finally { setBusyRows((current) => ({ ...current, [row._id]: false })); }
  }

  async function deleteBanner(row) {
    if (!window.confirm(`Delete “${row.bigTitle || row.smallTitle || 'this banner'}”? This cannot be undone.`)) return;
    setBusyRows((current) => ({ ...current, [row._id]: true }));
    try {
      await api.delete(`/admin/content/banners/${row._id}`, { data: { version: row.__v } });
      setMessage('Banner deleted.');
      if (rows.length === 1 && page > 1) setPage((current) => current - 1);
      else await load();
    } catch (err) { setMessage(errorText(err)); }
    finally { setBusyRows((current) => ({ ...current, [row._id]: false })); }
  }

  const columns = [
    { key: 'sl', label: 'SL', render: (row) => (page - 1) * LIMIT + rows.indexOf(row) + 1 },
    { key: 'image', label: 'Image', render: row => <BannerPreview row={row} /> },
    { key: 'link', label: 'Redirect', render: row => row.button1?.link || '—' },
    { key: 'published', label: 'Published', render: (row) => <StatusToggle checked={row.published} disabled={!hasPermission('banner.publish') || busyRows[row._id]} label={`${row.published ? 'Unpublish' : 'Publish'} ${row.bigTitle || row.smallTitle || 'banner'}`} onChange={(published) => setPublished(row, published)} /> },
    { key: 'action', label: 'Action', render: row => <span className="banner-row-actions">
      <button type="button" className="button secondary banner-icon-button" aria-label={`Edit ${row.bigTitle || row.smallTitle || 'banner'}`} disabled={!hasPermission('banner.update') || busyRows[row._id]} onClick={() => startEdit(row)}><Pencil size={15} /></button>
      <button type="button" className="button danger banner-icon-button" aria-label={`Delete ${row.bigTitle || row.smallTitle || 'banner'}`} disabled={!hasPermission('banner.delete') || busyRows[row._id]} onClick={() => deleteBanner(row)}><Trash2 size={15} /></button>
    </span> },
  ];

  return <main className="admin-page banner-management"><PageHeader title="Banner" />
    {message && <p className="banner-feedback" role="status">{message}</p>}
    {formOpen && <FormCard title={editing ? 'Banner Update Form' : 'Banner Form'} className="banner-editor-card"><form className="banner-reference-form" onSubmit={save}>
      <div className="banner-reference-image">
        <div className="banner-image-preview">{form.image ? <img src={assetLargeUrl(form.image)} alt="Selected banner preview" /> : <span aria-hidden="true">▧</span>}</div>
        <div className="banner-upload-label"><span>Banner image (1920 × 360 px)</span><UploadImage label="Choose image file" image={form.image} autoUpload apply={asset => setField('image', asset._id)} /></div>
      </div>
      <div className="banner-reference-fields">
        <label>Redirect location
          <select value={form.customLink ? '__custom' : form.link} onChange={(event) => {
            const value = event.target.value;
            if (value === '__custom') setForm((current) => ({ ...current, customLink: true, link: '' }));
            else setForm((current) => ({ ...current, customLink: false, link: value }));
          }}>
            <option value="">No redirect (image only)</option>
            {presetLinks.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            <option value="__custom">Custom link…</option>
          </select>
        </label>
        {form.customLink && <label>Custom link<input type="text" value={form.link} placeholder="/shop?cat=rings or https://…" onChange={(event) => setField('link', event.target.value)} /></label>}
        <p className="banner-image-only-note">Shoppers who tap the banner go to this location. The banner shows only the image, with no text or buttons on it.</p>
      </div>
      {message && <p className="banner-form-error" role="alert">{message}</p>}
      <div className="banner-form-actions"><button className="button secondary" type="button" onClick={resetForm} disabled={saving}>Reset</button><button className="button secondary" type="button" onClick={() => { setEditing(null); setFormOpen(false); setMessage(''); }}>Cancel</button><button className="button" disabled={saving || (editing ? !hasPermission('banner.update') : !hasPermission('banner.create'))}>{saving ? 'Saving…' : editing ? 'Update' : 'Save'}</button></div>
    </form></FormCard>}
    <FormCard title={<span>Banner Table <span className="banner-count">{total}</span></span>}><div className="banner-list-toolbar"><SearchBar value={term} onChange={setTerm} onSearch={(value) => { setQuery(value.trim()); setPage(1); }} label="Search by Banner Type"/><button type="button" className="button" disabled={!hasPermission('banner.create')} onClick={startCreate}><Plus size={17} /> Add banner</button></div>
      {state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : <><DataTable label="Banner management" columns={columns} rows={rows} rowKey={(row) => row._id} empty={<EmptyState message="No banners to show." />} /><Pagination page={page} pages={pages} onPage={setPage} /></>}
    </FormCard>
    <details className="content-editor-section"><summary>Storefront section images</summary><p>Update artwork for category stories, promotional sections, and the diamond education area.</p><SectionImages /></details>
    <details className="content-editor-section"><summary>Our story images</summary><p>Change the images displayed on the Our Story page.</p><OurStoryEditor /></details>
    <details className="content-editor-section"><summary>Homepage video</summary><p>Choose the video shown in the homepage video banner.</p><BrandVideoSetup /></details>
    <details className="content-editor-section"><summary>Homepage reviews and FAQs</summary><p>Update review links, social links, and customer help content. Reels have a separate page in Promotion Management.</p><CustomerSectionsEditor /></details>
  </main>;
}

function AnnouncementSetup() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  const [text, setText] = useState(''); const [backgroundColor, setBackgroundColor] = useState('#111827'); const [textColor, setTextColor] = useState('#ffffff'); const [editing, setEditing] = useState(null); const [saving, setSaving] = useState(false); const [query, setQuery] = useState(''); const [term, setTerm] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const response = await api.get('/admin/content/announcements'); setRows(response.data.data || []); } catch (err) { setError(errorText(err)); } finally { setLoading(false); } }, []);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);
  const visible = useMemo(() => rows.filter((row) => !query || row.text?.toLowerCase().includes(query.toLowerCase())), [rows, query]);
  const reset = () => { setEditing(null); setText(''); setBackgroundColor('#111827'); setTextColor('#ffffff'); };
  const edit = (row) => { setEditing(row); setText(row.text || ''); setBackgroundColor(row.backgroundColor || '#111827'); setTextColor(row.textColor || '#ffffff'); setMessage(''); };
  const save = async (event) => { event.preventDefault(); setSaving(true); setMessage(''); try { if (editing) await api.put(`/admin/content/announcements/${editing._id}`, { text, backgroundColor, textColor, version: editing.__v }); else await api.post('/admin/content/announcements', { text, backgroundColor, textColor, status: 'inactive' }); setMessage('Announcement saved.'); reset(); await load(); } catch (err) { setMessage(errorText(err)); } finally { setSaving(false); } };
  const setStatus = async (row) => { try { await api.put(`/admin/content/announcements/${row._id}`, { status: row.status === 'active' ? 'inactive' : 'active', version: row.__v }); setMessage('Announcement status updated.'); await load(); } catch (err) { setMessage(errorText(err)); } };
  const columns = [{ key: 'text', label: 'Announcement', render: (row) => <span>{row.text}</span> }, { key: 'color', label: 'Colors', render: (row) => <span style={{ color: row.textColor || '#111827', backgroundColor: row.backgroundColor || '#ffffff', padding: '.3rem .5rem' }}>Preview</span> }, { key: 'status', label: 'Status' }, { key: 'actions', label: 'Actions', render: (row) => <span className="product-actions"><button type="button" className="button secondary" disabled={!hasPermission('promotion.announcement')} onClick={() => edit(row)}>Edit</button><button type="button" className="button secondary" disabled={!hasPermission('promotion.announcement')} onClick={() => setStatus(row)}>{row.status === 'active' ? 'Deactivate' : 'Activate'}</button></span> }];
  return <main className="admin-page"><PageHeader title="Announcement Setup" subtitle="One announcement is active at a time. Text is escaped by the API before storage." />{message && <p role="status">{message}</p>}
    <FormCard title={editing ? 'Edit Announcement' : 'Create Announcement'}><form className="content-form" onSubmit={save}><label>Announcement text<input required maxLength={200} value={text} onChange={(event) => setText(event.target.value)} /></label><label>Background color<input type="color" value={backgroundColor} onChange={(event) => setBackgroundColor(event.target.value)} /></label><label>Text color<input type="color" value={textColor} onChange={(event) => setTextColor(event.target.value)} /></label><button className="button" disabled={saving || !hasPermission('promotion.announcement')}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Save inactive announcement'}</button>{editing && <button className="button secondary" type="button" onClick={reset}>Cancel</button>}</form></FormCard>
    <FormCard title={`Announcements (${visible.length})`}><SearchBar value={term} onChange={setTerm} onSearch={(value) => setQuery(value.trim())} label="Search announcements" />{loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : <DataTable label="Announcements" columns={columns} rows={visible} rowKey={(row) => row._id} empty={<EmptyState message="No announcements match this search." />} />}</FormCard>
  </main>;
}

export function ContentManagementPage() {
  const announcementMode = useLocation().pathname.includes('announcement');
  return announcementMode ? <AnnouncementSetup /> : <BannerSetup />;
}
