import OurStoryEditor from '../components/OurStoryEditor.jsx';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import CustomerSectionsEditor from '../components/CustomerSectionsEditor.jsx';
import { BookOpen, Clapperboard, GalleryHorizontal, Images, LayoutGrid, MessageSquareQuote } from 'lucide-react';
import HeroBannersPanel from '../components/banners/HeroBannersPanel.jsx';
import CollectionsPanel from '../components/banners/CollectionsPanel.jsx';
import SectionImagesPanel from '../components/banners/SectionImagesPanel.jsx';
import { DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader, SearchBar } from '../components/AdminComponents.jsx';

const assetId = (asset) => typeof asset === 'string' ? asset : asset?._id || '';
const errorText = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';
const assetBase = api.defaults.baseURL.replace(/\/+$/, '') + '/assets/';
const assetUrl = asset => assetId(asset) ? assetBase + assetId(asset) + '/s' : '';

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

const BANNER_TABS = [
  { key: 'hero', label: 'Hero banners', icon: GalleryHorizontal, render: () => <HeroBannersPanel /> },
  { key: 'collections', label: 'Collections', icon: LayoutGrid, render: () => <CollectionsPanel /> },
  { key: 'sections', label: 'Section images', icon: Images, render: () => <SectionImagesPanel /> },
  { key: 'video', label: 'Homepage video', icon: Clapperboard, render: () => <BrandVideoSetup /> },
  { key: 'story', label: 'Our story', icon: BookOpen, render: () => <section className="bn-panel"><div className="bn-panel-head"><div><h2>Our story</h2><p>Images on the Our Story page.</p></div></div><OurStoryEditor /></section> },
  { key: 'reviews', label: 'Reviews & FAQs', icon: MessageSquareQuote, render: () => <section className="bn-panel"><div className="bn-panel-head"><div><h2>Reviews &amp; FAQs</h2><p>Review links, social links and customer help content. Reels have their own page.</p></div></div><CustomerSectionsEditor /></section> },
];

// Banners & homepage content, one tab per website section (proposed layout: no screenshot reference).
function BannerSetup() {
  const [params, setParams] = useSearchParams();
  const active = BANNER_TABS.find((tab) => tab.key === params.get('tab')) || BANNER_TABS[0];
  const selectTab = (key) => setParams(key === 'hero' ? {} : { tab: key }, { replace: true });
  const handleTabKeyDown = (event, key) => {
    const index = BANNER_TABS.findIndex((tab) => tab.key === key);
    const nextIndex = event.key === 'ArrowRight' ? (index + 1) % BANNER_TABS.length
      : event.key === 'ArrowLeft' ? (index - 1 + BANNER_TABS.length) % BANNER_TABS.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? BANNER_TABS.length - 1 : -1;
    if (nextIndex < 0) return;
    event.preventDefault();
    const next = BANNER_TABS[nextIndex];
    selectTab(next.key);
    document.getElementById(`banner-tab-${next.key}`)?.focus();
  };
  return <main className="admin-page bn-page">
    <PageHeader title="Banners" subtitle="Everything image-based on the website, section by section." />
    <nav className="bn-tabs" role="tablist" aria-label="Banner sections">
      {BANNER_TABS.map(({ key, label, icon: Icon }) => <button key={key} id={`banner-tab-${key}`} type="button" role="tab" aria-selected={key === active.key}
        aria-controls="banner-tabpanel" tabIndex={key === active.key ? 0 : -1} className={key === active.key ? 'on' : ''}
        onClick={() => selectTab(key)} onKeyDown={(event) => handleTabKeyDown(event, key)}>
        <Icon aria-hidden="true" />{label}
      </button>)}
    </nav>
    <div id="banner-tabpanel" role="tabpanel" aria-labelledby={`banner-tab-${active.key}`} key={active.key}>{active.render()}</div>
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
