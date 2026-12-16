import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader } from '../components/AdminComponents.jsx';

const localDateTime = value => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const defaultDate = () => localDateTime(Date.now() + 60000);

export function RateManagementPage() {
  const { hasPermission } = useAuth();
  const [metals, setMetals] = useState([]);
  const [diamonds, setDiamonds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [karat, setKarat] = useState('22');
  const [gold, setGold] = useState('');
  const [quality, setQuality] = useState('');
  const [diamond, setDiamond] = useState('');
  const [effective, setEffective] = useState(defaultDate);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [metalResponse, diamondResponse] = await Promise.all([
        api.get('/admin/rates/metals', { params: { limit: 100 } }),
        api.get('/admin/rates/diamonds', { params: { limit: 100 } }),
      ]);
      setMetals(metalResponse.data.data || []);
      setDiamonds(diamondResponse.data.data || []);
    } catch (err) { setError(err.message || 'Unable to load rates.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const reset = () => {
    setEditing(null);
    setGold(''); setDiamond(''); setQuality(''); setKarat('22'); setEffective(defaultDate());
  };

  const startEdit = (kind, row) => {
    setMessage('');
    setEditing({ kind, id: row._id });
    setEffective(localDateTime(row.effectiveFrom));
    if (kind === 'gold') { setKarat(String(row.karat)); setGold(String(row.ratePerG)); }
    else { setQuality(row.quality); setDiamond(String(row.ratePerCt)); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async (kind, event) => {
    event.preventDefault();
    setSaving(true); setMessage('');
    const isEditing = editing?.kind === kind;
    const common = { effectiveFrom: new Date(effective).toISOString() };
    try {
      if (kind === 'gold') {
        const payload = { metal: 'gold', karat: Number(karat), ratePerG: gold, ...common };
        if (isEditing) await api.put(`/admin/rates/metals/${editing.id}`, payload);
        else await api.post('/admin/rates/metals', payload);
      } else {
        const payload = { quality: quality.trim(), ratePerCt: diamond, ...common };
        if (isEditing) await api.put(`/admin/rates/diamonds/${editing.id}`, payload);
        else await api.post('/admin/rates/diamonds', payload);
      }
      setMessage(isEditing ? 'Rate updated.' : 'Rate recorded.');
      reset();
      await load();
    } catch (err) { setMessage(err.response?.data?.error?.message || err.message || 'Unable to save rate.'); }
    finally { setSaving(false); }
  };

  const remove = async (kind, row) => {
    const label = kind === 'gold' ? `${row.karat}K gold` : `${row.quality} diamond`;
    if (!window.confirm(`Delete the ${label} rate effective ${new Date(row.effectiveFrom).toLocaleString()}? This cannot be undone.`)) return;
    setMessage('');
    try {
      await api.delete(`/admin/rates/${kind === 'gold' ? 'metals' : 'diamonds'}/${row._id}`, { data: {} });
      setMessage('Rate deleted.');
      if (editing?.id === row._id) reset();
      await load();
    } catch (err) { setMessage(err.response?.data?.error?.message || err.message || 'Unable to delete rate.'); }
  };

  const actions = kind => ({ key: 'actions', label: 'Actions', render: row => <div className="rate-row-actions">
    <button type="button" className="button secondary" disabled={!hasPermission('pricing.update')} onClick={() => startEdit(kind, row)}>Edit</button>
    <button type="button" className="button secondary rate-delete-button" disabled={!hasPermission('pricing.update')} onClick={() => remove(kind, row)}>Delete</button>
  </div> });
  const goldColumns = [
    { key: 'karat', label: 'Gold Purity', render: row => `${row.karat}K` },
    { key: 'rate', label: 'Rate (₹/g)', render: row => row.ratePerG },
    { key: 'effective', label: 'Effective From', render: row => new Date(row.effectiveFrom).toLocaleString() },
    { key: 'by', label: 'Recorded By', render: row => row.setBy?.name || '—' },
    ...(hasPermission('pricing.update') ? [actions('gold')] : []),
  ];
  const diamondColumns = [
    { key: 'quality', label: 'Diamond Quality', render: row => row.quality },
    { key: 'rate', label: 'Rate (₹/ct)', render: row => row.ratePerCt },
    { key: 'effective', label: 'Effective From', render: row => new Date(row.effectiveFrom).toLocaleString() },
    { key: 'by', label: 'Recorded By', render: row => row.setBy?.name || '—' },
    ...(hasPermission('pricing.update') ? [actions('diamond')] : []),
  ];

  return <main className="admin-page">
    <PageHeader title="Gold & Diamond Rates" subtitle="Edit or remove a rate from its Actions column. New rates keep a dated history entry." />
    {message && <p role="status" className="rate-feedback">{message}</p>}
    {error && <ErrorState message={error} onRetry={load} />}
    {loading ? <LoadingState /> : <>
      <FormCard title={editing?.kind === 'gold' ? 'Edit Gold Rate' : 'Gold Rates'}>
        <form className="rate-entry" onSubmit={event => save('gold', event)}>
          <label>Gold Purity<select value={karat} onChange={event => setKarat(event.target.value)}>{[14, 18, 22, 24].map(value => <option key={value} value={value}>{value}K</option>)}</select></label>
          <label>Rate per gram (₹)<input required type="number" min="0.000001" step="any" value={gold} onChange={event => setGold(event.target.value)} /></label>
          <label>Effective from<input required type="datetime-local" value={effective} onChange={event => setEffective(event.target.value)} /></label>
          <button className="button" disabled={!hasPermission('pricing.update') || saving}>{saving ? 'Saving…' : editing?.kind === 'gold' ? 'Save changes' : 'Record rate'}</button>
          {editing?.kind === 'gold' && <button type="button" className="button secondary" onClick={reset}>Cancel edit</button>}
        </form>
        <DataTable label="Gold rate history" columns={goldColumns} rows={metals} rowKey={row => row._id} empty={<EmptyState message="No gold rates have been recorded." />} />
      </FormCard>
      <FormCard title={editing?.kind === 'diamond' ? 'Edit Diamond Rate' : 'Diamond Rates'}>
        <form className="rate-entry" onSubmit={event => save('diamond', event)}>
          <label>Quality<input required maxLength={100} value={quality} onChange={event => setQuality(event.target.value)} /></label>
          <label>Rate per carat (₹)<input required type="number" min="0.000001" step="any" value={diamond} onChange={event => setDiamond(event.target.value)} /></label>
          <label>Effective from<input required type="datetime-local" value={effective} onChange={event => setEffective(event.target.value)} /></label>
          <button className="button" disabled={!hasPermission('pricing.update') || saving}>{saving ? 'Saving…' : editing?.kind === 'diamond' ? 'Save changes' : 'Record rate'}</button>
          {editing?.kind === 'diamond' && <button type="button" className="button secondary" onClick={reset}>Cancel edit</button>}
        </form>
        <DataTable label="Diamond rate history" columns={diamondColumns} rows={diamonds} rowKey={row => row._id} empty={<EmptyState message="No diamond rates have been recorded." />} />
      </FormCard>
    </>}
  </main>;
}
