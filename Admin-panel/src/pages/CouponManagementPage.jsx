import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader, Pagination, SearchBar } from '../components/AdminComponents.jsx';

// Amounts are entered in rupees; the API stores paise (flat discount, minimum order, maximum discount).
const BLANK = { code: '', title: '', discountType: 'percentage', value: '', minOrder: '', maxDiscount: '', startsAt: '', expiresAt: '', usageLimit: '', perCustomerLimit: 1 };
const messageOf = (error) => error?.response?.data?.error?.message || error?.message || 'Unable to save coupon.';
const rupees = (paise) => `₹${Math.round((paise || 0) / 100).toLocaleString('en-IN')}`;
const toPaise = (value) => Math.round(Number(value) * 100);
const fromPaise = (paise) => (paise == null ? '' : String(paise / 100));
const localInput = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function discountText(row) {
  const off = row.discountType === 'percentage'
    ? `${row.value}% off${row.maxDiscountPaise ? ` (max ${rupees(row.maxDiscountPaise)})` : ''}`
    : `${rupees(row.value)} off`;
  return row.minOrderPaise ? `${off} · min ${rupees(row.minOrderPaise)}` : off;
}

function stateOf(row) {
  const now = Date.now();
  if (row.status !== 'active') return { label: 'Inactive', className: 'pending' };
  if (row.startsAt && new Date(row.startsAt).getTime() > now) return { label: 'Scheduled', className: 'verified' };
  if (row.expiresAt && new Date(row.expiresAt).getTime() <= now) return { label: 'Expired', className: 'archived' };
  if (row.usageLimit && (row.usedCount || 0) >= row.usageLimit) return { label: 'Used up', className: 'archived' };
  return { label: 'Live', className: 'published' };
}

function validity(row) {
  const day = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  if (!row.startsAt && !row.expiresAt) return 'No end date';
  return `${row.startsAt ? day(row.startsAt) : 'Now'} – ${row.expiresAt ? day(row.expiresAt) : 'No end date'}`;
}

export function CouponManagementPage() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState([]); const [page, setPage] = useState(1); const [pages, setPages] = useState(0);
  const [query, setQuery] = useState(''); const [term, setTerm] = useState(''); const [state, setState] = useState('loading');
  const [error, setError] = useState(''); const [feedback, setFeedback] = useState('');
  const [form, setForm] = useState(BLANK); const [editing, setEditing] = useState(null); const [saving, setSaving] = useState(false); const [busyId, setBusyId] = useState('');
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const load = useCallback(async () => {
    setState('loading'); setError('');
    try {
      const r = await api.get('/admin/coupons', { params: { page, limit: 25, q: query || undefined } });
      setRows(r.data.data || []); setPages(r.data.pagination?.pages || 0); setState('ready');
    } catch (e) { setError(messageOf(e)); setState('error'); }
  }, [page, query]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);

  const edit = (row) => {
    setEditing(row); setFeedback('');
    setForm({
      code: row.code, title: row.title || '', discountType: row.discountType,
      value: row.discountType === 'flat' ? fromPaise(row.value) : String(row.value),
      minOrder: row.minOrderPaise ? fromPaise(row.minOrderPaise) : '', maxDiscount: fromPaise(row.maxDiscountPaise),
      startsAt: localInput(row.startsAt), expiresAt: localInput(row.expiresAt),
      usageLimit: row.usageLimit ?? '', perCustomerLimit: row.perCustomerLimit ?? 1,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const cancel = () => { setEditing(null); setForm(BLANK); };

  const save = async (event) => {
    event.preventDefault(); setSaving(true); setFeedback('');
    const payload = {
      code: form.code.trim(), title: form.title.trim() || undefined, discountType: form.discountType,
      value: form.discountType === 'flat' ? toPaise(form.value) : Number(form.value),
      minOrderPaise: form.minOrder !== '' ? toPaise(form.minOrder) : 0,
      perCustomerLimit: Number(form.perCustomerLimit || 1),
      ...(form.discountType === 'percentage' && form.maxDiscount !== '' ? { maxDiscountPaise: toPaise(form.maxDiscount) } : {}),
      ...(form.startsAt ? { startsAt: new Date(form.startsAt).toISOString() } : {}),
      ...(form.expiresAt ? { expiresAt: new Date(form.expiresAt).toISOString() } : {}),
      ...(form.usageLimit !== '' ? { usageLimit: Number(form.usageLimit) } : {}),
    };
    try {
      if (editing) await api.put(`/admin/coupons/${editing._id}`, { ...payload, version: editing.__v });
      else await api.post('/admin/coupons', payload);
      setFeedback(editing ? `Coupon ${payload.code.toUpperCase()} updated.` : `Coupon ${payload.code.toUpperCase()} created as inactive. Click Activate to make it available to customers.`);
      cancel(); await load();
    } catch (e) { setFeedback(messageOf(e)); } finally { setSaving(false); }
  };

  const setStatus = async (row, status) => {
    setBusyId(row._id); setFeedback('');
    try { await api.put(`/admin/coupons/${row._id}/status`, { status, version: row.__v }); setFeedback(`Coupon ${row.code} ${status === 'active' ? 'activated' : 'deactivated'}.`); await load(); }
    catch (e) { setFeedback(messageOf(e)); } finally { setBusyId(''); }
  };
  const remove = async (row) => {
    if (!window.confirm(`Delete coupon ${row.code}? Customers will no longer be able to use it.`)) return;
    setBusyId(row._id); setFeedback('');
    try { await api.delete(`/admin/coupons/${row._id}`); if (editing?._id === row._id) cancel(); setFeedback(`Coupon ${row.code} deleted.`); await load(); }
    catch (e) { setFeedback(messageOf(e)); } finally { setBusyId(''); }
  };

  const percent = form.discountType === 'percentage';
  const columns = [
    { key: 'code', label: 'Code', render: (r) => <><strong>{r.code}</strong>{r.title && <div className="text-muted">{r.title}</div>}</> },
    { key: 'discount', label: 'Discount', render: discountText },
    { key: 'validity', label: 'Validity', render: validity },
    { key: 'used', label: 'Used', render: (r) => `${r.usedCount || 0}${r.usageLimit ? ` / ${r.usageLimit}` : ''}` },
    { key: 'status', label: 'Status', render: (r) => { const s = stateOf(r); return <span className={`status-badge ${s.className}`}>{s.label}</span>; } },
    { key: 'action', label: 'Action', render: (r) => <div className="coupon-actions">
      {hasPermission('coupon.update') && <button type="button" className="button secondary" disabled={busyId === r._id} onClick={() => setStatus(r, r.status === 'active' ? 'inactive' : 'active')}>{r.status === 'active' ? 'Deactivate' : 'Activate'}</button>}
      {hasPermission('coupon.update') && <button type="button" className="button secondary" onClick={() => edit(r)}>Edit</button>}
      {hasPermission('coupon.delete') && <button type="button" className="button secondary danger" disabled={busyId === r._id} onClick={() => remove(r)}>Delete</button>}
    </div> },
  ];

  return <main className="admin-page">
    <PageHeader title="Coupons" subtitle="Create discount codes. Active coupons can be applied by customers in the cart; the discount is calculated by the server." />
    {feedback && <p role="status">{feedback}</p>}
    {(editing ? hasPermission('coupon.update') : hasPermission('coupon.create')) && <FormCard title={editing ? `Edit coupon ${editing.code}` : 'Create coupon'}>
      <form className="content-form settings-form" onSubmit={save}>
        <fieldset className="settings-group">
          <legend>Coupon</legend>
          <label>Coupon code<input required maxLength={64} pattern="[A-Za-z0-9][A-Za-z0-9_-]*" placeholder="e.g. NEWYEAR10" style={{ textTransform: 'uppercase' }} value={form.code} onChange={set('code')} /></label>
          <label>Title (shown to customers)<input maxLength={160} placeholder="e.g. New Year offer" value={form.title} onChange={set('title')} /></label>
          <label>Discount type<select value={form.discountType} onChange={set('discountType')}><option value="percentage">Percentage (%)</option><option value="flat">Flat amount (₹)</option></select></label>
        </fieldset>
        <fieldset className="settings-group">
          <legend>Discount</legend>
          <label>{percent ? 'Discount (%)' : 'Discount amount (₹)'}<input required type="number" min={percent ? '0.01' : '1'} max={percent ? '100' : undefined} step={percent ? '0.01' : '1'} placeholder={percent ? 'e.g. 10' : 'e.g. 1000'} value={form.value} onChange={set('value')} /></label>
          <label>Minimum order (₹)<input type="number" min="0" step="1" placeholder="No minimum" value={form.minOrder} onChange={set('minOrder')} /></label>
          {percent && <label>Maximum discount (₹)<input type="number" min="1" step="1" placeholder="No maximum" value={form.maxDiscount} onChange={set('maxDiscount')} /></label>}
        </fieldset>
        <fieldset className="settings-group">
          <legend>Validity &amp; limits</legend>
          <label>Starts at<input type="datetime-local" value={form.startsAt} onChange={set('startsAt')} /></label>
          <label>Expires at<input type="datetime-local" value={form.expiresAt} onChange={set('expiresAt')} /></label>
          <label>Total uses<input type="number" min="1" step="1" placeholder="Unlimited" value={form.usageLimit} onChange={set('usageLimit')} /></label>
          <label>Uses per customer<input type="number" min="1" step="1" value={form.perCustomerLimit} onChange={set('perCustomerLimit')} /></label>
        </fieldset>
        <div className="settings-actions">
          {editing && <button type="button" className="button secondary" onClick={cancel}>Cancel</button>}
          <button className="button" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create coupon'}</button>
        </div>
      </form>
    </FormCard>}
    <FormCard title="All coupons">
      <div className="product-filters"><SearchBar value={term} onChange={setTerm} onSearch={(v) => { setQuery(v.trim()); setPage(1); }} label="Search coupons" /></div>
      {state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : <>
        <DataTable label="Coupons" columns={columns} rows={rows} rowKey={(r) => r._id} empty={<EmptyState message="No coupons yet. Create one above." />} />
        <Pagination page={page} pages={pages} onPage={setPage} />
      </>}
    </FormCard>
  </main>;
}
