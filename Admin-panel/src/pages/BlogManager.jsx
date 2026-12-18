import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import api from '../api/client.js';
import { EmptyState, ErrorState, LoadingState, PageHeader, Pagination, SearchBar } from '../components/AdminComponents.jsx';
import ImageDrop from '../components/ImageDrop.jsx';
import RichTextEditor from '../components/RichTextEditor.jsx';
import { assetImageUrl } from '../components/mediaLinks.js';

const PAGE_LIMIT = 20;
const SITE = 'https://blumaqdiamonds.com';
const BLANK = { title: '', slug: '', category: '', briefDescription: '', description: '', image: '', seoTitle: '', seoDescription: '', published: true };
const messageOf = (error) => error?.response?.data?.error?.message || error?.message || 'The request could not be completed.';
const decode = (value) => String(value || '').replace(/&(amp|lt|gt|quot|#39);/g, (_, code) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[code]);
const toSlug = (value) => String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 200);
const formatDate = (value) => (value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const assetId = (asset) => asset?._id || asset || '';

export default function BlogManager({ hasPermission }) {
  const [rows, setRows] = useState([]); const [total, setTotal] = useState(0); const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1); const [pages, setPages] = useState(0); const [term, setTerm] = useState(''); const [query, setQuery] = useState('');
  const [state, setState] = useState('loading'); const [error, setError] = useState(''); const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null); const [form, setForm] = useState(BLANK); const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false); const [busyRow, setBusyRow] = useState('');
  const formRef = useRef(null);
  const canCreate = hasPermission('blog.create'); const canUpdate = hasPermission('blog.update');
  const canPublish = hasPermission('blog.publish'); const canDelete = hasPermission('blog.delete');
  const canEditForm = editing ? canUpdate : canCreate;

  const load = useCallback(async () => {
    setState('loading'); setError('');
    try {
      const [list, cats] = await Promise.all([
        api.get('/admin/editorial/blogs', { params: { page, limit: PAGE_LIMIT, q: query || undefined } }),
        api.get('/admin/editorial/blog-categories', { params: { limit: 100 } }),
      ]);
      setRows(list.data.data || []); setPages(list.data.pagination?.pages || 0); setTotal(list.data.pagination?.total || 0);
      setCategories((cats.data.data || []).filter((c) => !c.archivedAt)); setState('ready');
    } catch (err) { setError(messageOf(err)); setState('error'); }
  }, [page, query]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  const set = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const setTitle = (title) => setForm((current) => ({ ...current, title, slug: slugTouched ? current.slug : toSlug(title) }));
  const reset = () => { setEditing(null); setForm(BLANK); setSlugTouched(false); };
  const startCreate = () => { reset(); setNotice(null); formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  async function startEdit(row) {
    setNotice(null);
    try {
      const blog = (await api.get(`/admin/editorial/blogs/${row._id}`)).data.data;
      setEditing(blog); setSlugTouched(true);
      setForm({ title: blog.title || '', slug: blog.slug || '', category: blog.category?._id || '', briefDescription: blog.briefDescription || '',
        description: decode(blog.description), image: assetId(blog.image), seoTitle: blog.seo?.title || '', seoDescription: decode(blog.seo?.description),
        published: blog.status === 'published' });
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) { setNotice({ ok: false, text: messageOf(err) }); }
  }

  async function save(event) {
    event.preventDefault();
    if (!form.title.trim()) { setNotice({ ok: false, text: 'Add a title.' }); return; }
    setSaving(true); setNotice(null);
    const seo = { title: form.seoTitle.trim(), description: form.seoDescription.trim(), ...(form.image ? { image: form.image } : {}) };
    const fields = { title: form.title.trim(), briefDescription: form.briefDescription.trim(), description: form.description, seo };
    try {
      let blog;
      if (editing) {
        blog = (await api.put(`/admin/editorial/blogs/${editing._id}`, { ...fields, slug: form.slug || undefined, category: form.category || null,
          image: form.image || null, seo: { ...seo, image: form.image || null }, version: editing.__v })).data.data;
      } else {
        blog = (await api.post('/admin/editorial/blogs', { ...fields, ...(form.slug ? { slug: form.slug } : {}), ...(form.category ? { category: form.category } : {}),
          ...(form.image ? { image: form.image } : {}) })).data.data;
      }
      const wanted = form.published ? 'published' : 'draft';
      if (canPublish && blog.status !== wanted) blog = (await api.put(`/admin/editorial/blogs/${blog._id}/status`, { status: wanted, version: blog.__v })).data.data;
      const live = blog.status === 'published';
      setNotice({ ok: true, text: `“${blog.title}” saved${live ? ' and live on the website' : ' as a draft (hidden from the website)'}.` });
      reset(); await load();
    } catch (err) { setNotice({ ok: false, text: `Not saved: ${messageOf(err)}` }); }
    finally { setSaving(false); }
  }

  async function toggle(row) {
    setBusyRow(row._id); setNotice(null);
    try {
      const status = row.status === 'published' ? 'draft' : 'published';
      await api.put(`/admin/editorial/blogs/${row._id}/status`, { status, version: row.__v });
      setNotice({ ok: true, text: `“${row.title}” is ${status === 'published' ? 'now live on the website' : 'hidden from the website'}.` });
      await load();
    } catch (err) { setNotice({ ok: false, text: messageOf(err) }); }
    finally { setBusyRow(''); }
  }

  async function remove(row) {
    if (!window.confirm(`Delete “${row.title}”? It will be removed from the website.`)) return;
    setBusyRow(row._id); setNotice(null);
    try {
      await api.delete(`/admin/editorial/blogs/${row._id}`);
      if (editing?._id === row._id) reset();
      setNotice({ ok: true, text: `“${row.title}” deleted.` });
      await load();
    } catch (err) { setNotice({ ok: false, text: messageOf(err) }); }
    finally { setBusyRow(''); }
  }

  return <main className="admin-page blog-admin">
    <PageHeader title="Blog" subtitle="Write, edit and publish the articles shown at blumaqdiamonds.com/blogs." />
    {notice && <p className={`blog-notice ${notice.ok ? 'ok' : 'error'}`} role={notice.ok ? 'status' : 'alert'}>{notice.text}</p>}

    <section className="blog-form-card" ref={formRef}>
      <header className="blog-form-head">
        <div><h2>{editing ? 'Edit article' : 'New article'}</h2>{editing && <p>Editing “{editing.title}”</p>}</div>
        {editing && <button type="button" className="button secondary" onClick={reset}><Plus aria-hidden="true" />New article instead</button>}
      </header>
      <form className="blog-form" onSubmit={save}>
        <div className="blog-form-main">
          <label className="blog-field">Title<input required maxLength={200} value={form.title} disabled={!canEditForm} onChange={(e) => setTitle(e.target.value)} placeholder="Article title" /></label>
          <label className="blog-field">Web address
            <span className="blog-slug"><span>blumaqdiamonds.com/blogs/</span><input value={form.slug} maxLength={200} disabled={!canEditForm} placeholder="article-address"
              onChange={(e) => { setSlugTouched(true); set('slug', toSlug(e.target.value)); }} /></span>
          </label>
          <div className="blog-field-row">
            <label className="blog-field">Category<select value={form.category} disabled={!canEditForm} onChange={(e) => set('category', e.target.value)}>
              <option value="">No category</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></label>
            <label className="blog-switch"><input type="checkbox" checked={form.published} disabled={!canPublish || !canEditForm} onChange={(e) => set('published', e.target.checked)} />
              <span aria-hidden="true" /><b>{form.published ? 'Show on website' : 'Hidden (draft)'}</b></label>
          </div>
          <label className="blog-field">Short description<small>Shown on the blog list and in search results. Up to 500 characters.</small>
            <textarea rows={3} maxLength={500} value={form.briefDescription} disabled={!canEditForm} onChange={(e) => set('briefDescription', e.target.value)} /></label>
          <div className="blog-field">Article<small>Use the toolbar for headings, bold text, lists and links.</small>
            <RichTextEditor key={editing?._id || 'new'} label="Article" value={form.description} disabled={!canEditForm} onChange={(html) => set('description', html)} /></div>
          <fieldset className="blog-seo">
            <legend>Search engine (SEO)</legend>
            <label className="blog-field">Meta title<input maxLength={200} value={form.seoTitle} disabled={!canEditForm} placeholder={form.title || 'Defaults to the article title'} onChange={(e) => set('seoTitle', e.target.value)} /></label>
            <label className="blog-field">Meta description<textarea rows={3} maxLength={500} value={form.seoDescription} disabled={!canEditForm} placeholder="Defaults to the short description" onChange={(e) => set('seoDescription', e.target.value)} /></label>
          </fieldset>
        </div>
        <aside className="blog-form-side">
          <ImageDrop label="Article image" hint="Landscape, about 1200 × 900 px (4:3). JPG, PNG or WebP." ratio="4 / 3" assetType="blog" asset={form.image || null}
            emptyText="Choose image" disabled={!canEditForm} onUploaded={(asset) => set('image', asset._id)} onRemove={() => set('image', '')} />
          <div className="blog-form-actions">
            <button type="button" className="button secondary" disabled={saving} onClick={reset}><RotateCcw aria-hidden="true" />Reset</button>
            <button className="button" disabled={saving || !canEditForm}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Save article'}</button>
          </div>
        </aside>
      </form>
    </section>

    <section className="blog-table-card">
      <header className="blog-table-head">
        <h2>Blog table <span className="blog-count">{total}</span></h2>
        <div className="blog-table-tools">
          <SearchBar value={term} onChange={setTerm} onSearch={(v) => { setQuery(v.trim()); setPage(1); }} label="Search blogs" />
          {canCreate && <button type="button" className="button" onClick={startCreate}><Plus aria-hidden="true" />Add blog</button>}
        </div>
      </header>
      {state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : !rows.length ? <EmptyState message="No blogs found." /> : <>
        <div className="blog-table-wrap"><table className="blog-table">
          <thead><tr><th scope="col">#</th><th scope="col">Image</th><th scope="col">Title</th><th scope="col">Published</th><th scope="col">On website</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{rows.map((row, index) => <tr key={row._id} className={editing?._id === row._id ? 'editing' : ''}>
            <td className="blog-num">{(page - 1) * PAGE_LIMIT + index + 1}</td>
            <td><span className="blog-thumb">{row.image ? <img src={assetImageUrl(row.image, 's')} alt="" loading="lazy" /> : <span>No image</span>}</span></td>
            <td className="blog-title-cell"><strong>{row.title}</strong><small>/blogs/{row.slug}</small></td>
            <td>{formatDate(row.publishedAt)}</td>
            <td><label className="blog-switch small" title={row.status === 'published' ? 'Live on the website' : 'Hidden from the website'}>
              <input type="checkbox" checked={row.status === 'published'} disabled={!canPublish || busyRow === row._id} onChange={() => toggle(row)} aria-label={`Show “${row.title}” on the website`} />
              <span aria-hidden="true" /></label></td>
            <td><span className="blog-actions">
              {row.status === 'published' && <a className="bn-icon" href={`${SITE}/blogs/${row.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View “${row.title}” on the website`}><ExternalLink aria-hidden="true" /></a>}
              <button type="button" className="bn-icon" disabled={!canUpdate || busyRow === row._id} aria-label={`Edit “${row.title}”`} onClick={() => startEdit(row)}><Pencil aria-hidden="true" /></button>
              <button type="button" className="bn-icon danger" disabled={!canDelete || busyRow === row._id} aria-label={`Delete “${row.title}”`} onClick={() => remove(row)}><Trash2 aria-hidden="true" /></button>
            </span></td>
          </tr>)}</tbody>
        </table></div>
        <Pagination page={page} pages={pages} onPage={setPage} />
      </>}
    </section>
  </main>;
}
