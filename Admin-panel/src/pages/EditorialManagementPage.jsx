import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader, Pagination, SearchBar, TabNavigation } from '../components/AdminComponents.jsx';
import { pageTabs } from '../routes/catalog.js';
import BlogManager from './BlogManager.jsx';

const PAGE_LIMIT = 20;
const POLICY_TITLES = {
  'terms-condition': 'Terms & Conditions',
  'privacy-policy': 'Privacy Policy',
  'shipping-and-return': 'Shipping and Return',
};
const messageOf = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';

export function EditorialManagementPage() {
  const location = useLocation();
  const { hasPermission } = useAuth();
  const path = location.pathname;
  if (path.includes('/business-settings/')) return <PolicyEditor path={path} hasPermission={hasPermission} />;
  if (path.includes('blog_category')) return <BlogCategoryManager hasPermission={hasPermission} />;
  return <BlogManager hasPermission={hasPermission} />;
}

function BlogCategoryManager({ hasPermission }) {
  const [rows, setRows] = useState([]); const [page, setPage] = useState(1); const [pages, setPages] = useState(0);
  const [term, setTerm] = useState(''); const [query, setQuery] = useState(''); const [state, setState] = useState('loading');
  const [error, setError] = useState(''); const [feedback, setFeedback] = useState(''); const [name, setName] = useState(''); const [editing, setEditing] = useState(null); const [saving, setSaving] = useState(false);
  const load = useCallback(async () => { setState('loading'); setError(''); try { const r = await api.get('/admin/editorial/blog-categories', { params: { page, limit: PAGE_LIMIT, q: query || undefined } }); setRows(r.data.data || []); setPages(r.data.pagination?.pages || 0); setState('ready'); } catch (e) { setError(messageOf(e)); setState('error'); } }, [page, query]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);
  const submit = async (event) => { event.preventDefault(); setSaving(true); setFeedback(''); try { if (editing) await api.put(`/admin/editorial/blog-categories/${editing._id}`, { name: name.trim(), version: editing.__v }); else await api.post('/admin/editorial/blog-categories', { name: name.trim() }); setName(''); setEditing(null); setFeedback('Blog category saved.'); await load(); } catch (e) { setFeedback(messageOf(e)); } finally { setSaving(false); } };
  const columns = [{ key: 'name', label: 'Category' }, { key: 'slug', label: 'Slug' }, { key: 'status', label: 'State', render: (r) => r.published ? 'Published (read-only)' : r.archivedAt ? 'Archived' : 'Draft' }, { key: 'action', label: 'Action', render: (r) => <button className="button secondary" type="button" disabled={r.published || r.archivedAt || !hasPermission('blog.update')} onClick={() => { setEditing(r); setName(r.name); }}>Edit draft</button> }];
  return <main className="admin-page"><PageHeader title="Blog Category" subtitle="Manage draft blog categories. Published content is read-only." />{feedback && <p role="status">{feedback}</p>}
    {hasPermission('blog.create') && <FormCard title={editing ? 'Edit Category' : 'Add Category'}><form className="content-form" onSubmit={submit}><label>Category name<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label><button className="button" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}</button>{editing && <button type="button" className="button secondary" onClick={() => { setEditing(null); setName(''); }}>Cancel</button>}</form></FormCard>}
    <FormCard title="Category List"><div className="product-filters"><SearchBar value={term} onChange={setTerm} onSearch={(v) => { setQuery(v.trim()); setPage(1); }} label="Search blog categories" /></div>{state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : <><DataTable label="Blog categories" columns={columns} rows={rows} rowKey={(r) => r._id} empty={<EmptyState message="No blog categories found." />} /><Pagination page={page} pages={pages} onPage={setPage} /></>}</FormCard>
  </main>;
}

const POLICY_LINKS = {
  'terms-condition': '/terms-and-conditions',
  'privacy-policy': '/privacy-policy',
  'shipping-and-return': '/shipping-and-return',
};
const decodeEntities = (value) => String(value || '').replace(/&(amp|lt|gt|quot|#39);/g, (_, code) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[code]);
const formatWhen = (value) => (value ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');

function PolicyEditor({ path, hasPermission }) {
  const type = useMemo(() => Object.keys(POLICY_TITLES).find((key) => path.endsWith(`/${key}`)), [path]);
  const [page, setPage] = useState(null); const [content, setContent] = useState(''); const [saved, setSaved] = useState('');
  const [state, setState] = useState('loading'); const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null); const [publishing, setPublishing] = useState(false);
  const load = useCallback(async () => {
    setState('loading'); setError(''); setFeedback(null);
    try {
      const index = await api.get('/admin/editorial/pages');
      const exists = (index.data.data || []).some((row) => row.type === type);
      const doc = exists ? (await api.get(`/admin/editorial/pages/${type}`)).data.data : null;
      const text = decodeEntities(doc?.contentHtml);
      setPage(doc); setContent(text); setSaved(text); setState('ready');
    } catch (err) {
      setError(messageOf(err)); setState('error');
    }
  }, [type]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  const canPublish = hasPermission('page.publish');
  const isLive = page?.status === 'published';
  const dirty = content !== saved;
  const publish = async () => {
    setPublishing(true); setFeedback(null);
    try {
      const response = await api.put(`/admin/editorial/pages/${type}/publish`, { contentHtml: content, version: page?.__v ?? null });
      const text = decodeEntities(response.data.data.contentHtml);
      setPage(response.data.data); setContent(text); setSaved(text);
      setFeedback({ ok: true, text: `${POLICY_TITLES[type]} is published and live on the website.` });
    } catch (err) { setFeedback({ ok: false, text: `Not published: ${messageOf(err)}` }); }
    finally { setPublishing(false); }
  };

  const statusText = isLive ? `Live on the website · updated ${formatWhen(page.publishedAt || page.updatedAt)}` : 'Not published yet: the website does not show this page';
  return <main className="admin-page policy-page">
    <PageHeader title="Pages" subtitle="Write the policy text customers read on the website, then publish it." />
    <TabNavigation tabs={pageTabs(path)} label="Policy pages" />
    {state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : <section className="policy-card">
      <header className="policy-head">
        <div>
          <h2>{POLICY_TITLES[type]}</h2>
          <p className={`policy-status${isLive ? ' live' : ''}`}><span aria-hidden="true" />{statusText}</p>
        </div>
        <span className="policy-link">blumaqdiamonds.com{POLICY_LINKS[type]}</span>
      </header>
      <label className="policy-label" htmlFor={`policy-${type}`}>Policy text</label>
      <p className="policy-hint">Put each heading on its own line and leave a blank line between sections. The website shows short lines without a full stop as headings.</p>
      <textarea id={`policy-${type}`} className="policy-text" rows={22} maxLength={100000} disabled={!canPublish}
        value={content} onChange={(e) => { setContent(e.target.value); setFeedback(null); }} />
      <footer className={`policy-bar${dirty ? ' dirty' : ''}`}>
        {feedback ? <span className={feedback.ok ? 'policy-ok' : 'policy-error'} role={feedback.ok ? 'status' : 'alert'}>{feedback.text}</span>
          : <span>{!canPublish ? 'You can view this page but not publish it.' : dirty ? 'You have unpublished changes' : isLive ? 'All changes are live' : 'Nothing published yet'}</span>}
        <span className="policy-actions">
          <small>{content.length.toLocaleString('en-IN')} / 1,00,000</small>
          <button type="button" className="button" disabled={!canPublish || publishing || !content.trim() || (!dirty && isLive)} onClick={publish}>{publishing ? 'Publishing…' : 'Publish'}</button>
        </span>
      </footer>
    </section>}
  </main>;
}
