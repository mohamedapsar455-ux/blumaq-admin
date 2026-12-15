import OurStoryEditor from '../components/OurStoryEditor.jsx';
import { SectionImages, BannerImages, UploadImage } from '../components/StoreImages.jsx';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import CustomerSectionsEditor from '../components/CustomerSectionsEditor.jsx';
import { DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader, Pagination, SearchBar } from '../components/AdminComponents.jsx';

const LIMIT = 20;
const BANNER_TYPES = ['hero', 'promo_duo', 'poster', 'education', 'listing', 'campaign'];
const assetId = (asset) => typeof asset === 'string' ? asset : asset?._id || '';
const errorText = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';
const assetBase = api.defaults.baseURL.replace(/\/+$/, '') + '/assets/';
const assetUrl = asset => assetId(asset) ? assetBase + assetId(asset) + '/s' : '';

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
  const [assets, setAssets] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ type: 'hero', image: '', mobileImage: '', smallTitle: '', bigTitle: '', description: '', button1Name: '', button1Link: '', button2Name: '', button2Link: '', displayOrder: 0, theme: 'navy' });

  const load = useCallback(async () => {
    setState('loading'); setError('');
    try {
      const list = await api.get('/admin/content/banners', {
        params: { page, limit: LIMIT, q: query || undefined, type: typeFilter || undefined },
      });
      setRows(list.data.data || []); setTotal(list.data.pagination?.total || 0); setPages(list.data.pagination?.pages || 0);
      setState('ready');
    } catch (err) { setError(errorText(err)); setState('error'); }
  }, [page, query, typeFilter]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  useEffect(() => {
    if (!formOpen) return;
    let active = true;
    api.get('/assets/admin/list', { params: { assetType: 'banner', limit: 100 } })
      .then(media => { if (active) setAssets(media.data.data || []); })
      .catch(err => { if (active) setMessage(errorText(err)); });
    return () => { active = false; };
  }, [formOpen]);

  const startCreate = () => { setEditing(null); setFormOpen(true); setForm({ type: 'hero', image: '', mobileImage: '', smallTitle: '', bigTitle: '', description: '', button1Name: '', button1Link: '', button2Name: '', button2Link: '', displayOrder: total, theme: 'navy' }); setMessage(''); };
  const startEdit = (row) => { setEditing(row); setFormOpen(true); setForm({ type: row.type, image: assetId(row.image), mobileImage: assetId(row.mobileImage), smallTitle: row.smallTitle || '', bigTitle: row.bigTitle || '', description: row.description || '', button1Name: row.button1?.name || '', button1Link: row.button1?.link || '', button2Name: row.button2?.name || '', button2Link: row.button2?.link || '', displayOrder: row.displayOrder || 0, theme: row.layout?.theme || 'navy' }); setMessage(''); };
  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const save = async (event) => {
    event.preventDefault(); setMessage('');
    if (Boolean(form.button1Name.trim()) !== Boolean(form.button1Link.trim())) {
      setMessage('Enter both the button text and its destination, or leave both blank.');
      return;
    }
    setSaving(true);
    const payload = {
      type: form.type,
      ...(form.image ? { image: form.image } : {}), ...(form.mobileImage ? { mobileImage: form.mobileImage } : {}),
      smallTitle: form.smallTitle, bigTitle: form.bigTitle, description: form.description,
      displayOrder: Number(form.displayOrder), layout: { theme: form.theme },
      ...(form.button1Name || form.button1Link ? { button1: { name: form.button1Name, link: form.button1Link } } : {}),
      ...(form.button2Name || form.button2Link ? { button2: { name: form.button2Name, link: form.button2Link } } : {}),
    };
    try {
      if (editing) await api.put(`/admin/content/banners/${editing._id}`, { ...payload, version: editing.__v });
      else await api.post('/admin/content/banners', payload);
      setMessage('Banner draft saved. Publication and scheduling are not available.'); setEditing(null); setFormOpen(false); await load();
    } catch (err) { setMessage(errorText(err)); }
    finally { setSaving(false); }
  };

  const columns = [
    { key: 'image', label: 'Image', render: row => <BannerPreview row={row} /> },
    { key: 'type', label: 'Type' }, { key: 'title', label: 'Title', render: (row) => row.bigTitle || row.smallTitle || '—' },
    { key: 'order', label: 'Display order', render: (row) => row.displayOrder ?? 0 },
    { key: 'publication', label: 'State', render: (row) => row.published ? 'Published' : 'Draft' },
    { key: 'actions', label: 'Actions', render: row => hasPermission('banner.update') && <>
      <BannerImages row={row} reload={load} />
      {!row.published && <button type="button" className="button secondary" onClick={() => startEdit(row)}>Edit draft</button>}
    </> },
  ];

  return <main className="admin-page"><PageHeader title="Homepage banners" subtitle="Update the images customers see on the home page. Product and category photos have their own quick links on Dashboard."><button type="button" className="button" disabled={!hasPermission('banner.create')} onClick={startCreate}>Create banner draft</button></PageHeader>
    {message && <p role="status">{message}</p>}
    {formOpen && <FormCard title={editing ? 'Edit homepage banner' : 'Create homepage banner'} className="banner-editor-card"><form className="content-form" onSubmit={save}>
      <p className="banner-editor-intro">Add the image and message customers will see. A separate mobile image is optional.</p>
      <label>Banner type<select value={form.type} onChange={(event) => setField('type', event.target.value)}>{BANNER_TYPES.map((value) => <option key={value} value={value}>{value.replace('_', ' ')}</option>)}</select></label>
      {['image', 'mobileImage'].map(field => <UploadImage key={field} label={field === 'image' ? 'Upload main image' : 'Upload mobile image'}
        action="Use in draft" apply={asset => {
          setAssets(list => [asset, ...list.filter(item => item._id !== asset._id)]);
          setField(field, asset._id);
        }} />)}
      <label>Main image<select value={form.image} onChange={(event) => setField('image', event.target.value)}><option value="">No image</option>{assets.map((asset) => <option key={asset._id} value={asset._id}>{asset.filename}</option>)}</select></label>
      <label>Mobile image<select value={form.mobileImage} onChange={(event) => setField('mobileImage', event.target.value)}><option value="">Use main image / no mobile image</option>{assets.map((asset) => <option key={asset._id} value={asset._id}>{asset.filename}</option>)}</select></label>
      <label>Small title<input maxLength={120} value={form.smallTitle} onChange={(event) => setField('smallTitle', event.target.value)} /></label>
      <label>Title<input maxLength={180} value={form.bigTitle} onChange={(event) => setField('bigTitle', event.target.value)} /></label>
      <label>Description<textarea maxLength={1000} value={form.description} onChange={(event) => setField('description', event.target.value)} /></label>
      <section className="banner-cta-settings" aria-labelledby="banner-cta-title">
        <div><h3 id="banner-cta-title">Banner button and destination</h3><p>Customers see this button on the banner. Add a site path such as <code>/shop?tag=Bridal</code>; clicking it opens that page.</p></div>
        <label>Button text<input maxLength={80} placeholder="Explore bridal" value={form.button1Name} onChange={(event) => setField('button1Name', event.target.value)} /></label>
        <label>Destination page or URL<input maxLength={500} type="text" placeholder="/shop?tag=Bridal" value={form.button1Link} onChange={(event) => setField('button1Link', event.target.value)} /></label>
      </section>
      <details className="content-editor-section banner-advanced-settings"><summary>Optional settings</summary>
      <label>Display order<input type="number" min="0" max="100" value={form.displayOrder} onChange={(event) => setField('displayOrder', event.target.value)} /></label>
      <label>Theme<select value={form.theme} onChange={(event) => setField('theme', event.target.value)}><option value="navy">Navy</option><option value="teal">Teal</option><option value="photo">Photo</option></select></label>
      <label>Button 2 label<input maxLength={80} value={form.button2Name} onChange={(event) => setField('button2Name', event.target.value)} /></label>
      <label>Button 2 link<input maxLength={500} value={form.button2Link} onChange={(event) => setField('button2Link', event.target.value)} /></label>
      </details>
      <button className="button" disabled={saving || (editing ? !hasPermission('banner.update') : !hasPermission('banner.create'))}>{saving ? 'Saving…' : 'Save draft'}</button>
      <button className="button secondary" type="button" onClick={() => { setEditing(null); setFormOpen(false); }}>Cancel</button>
    </form></FormCard>}
    <FormCard title={`Banners (${total})`}><div className="product-filters"><SearchBar value={term} onChange={setTerm} onSearch={(value) => { setQuery(value.trim()); setPage(1); }} label="Search banner text"/><select aria-label="Banner type filter" value={typeFilter} onChange={(event) => { setTypeFilter(event.target.value); setPage(1); }}><option value="">All types</option>{BANNER_TYPES.map((value) => <option key={value} value={value}>{value}</option>)}</select></div>
      {state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : <><DataTable label="Banner management" columns={columns} rows={rows} rowKey={(row) => row._id} empty={<EmptyState message="No banners match this search." />} /><Pagination page={page} pages={pages} onPage={setPage} /></>}
    </FormCard>
    <details className="content-editor-section"><summary>Storefront section images</summary><p>Update artwork for category stories, promotional sections, and the diamond education area.</p><SectionImages /></details>
    <details className="content-editor-section"><summary>Our story images</summary><p>Change the images displayed on the Our Story page.</p><OurStoryEditor /></details>
    <details className="content-editor-section"><summary>Homepage video</summary><p>Choose the video shown in the homepage video banner.</p><BrandVideoSetup /></details>
    <details className="content-editor-section"><summary>Homepage reviews, reels, and FAQs</summary><p>Update social links, video cards, and customer help content.</p><CustomerSectionsEditor /></details>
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
