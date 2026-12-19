import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader, Pagination, SearchBar } from '../components/AdminComponents.jsx';

const LIMIT = 25;
const errorMessage = (error) => error?.response?.data?.error?.message || error?.message || 'Unable to load enquiries.';
const label = (value) => ({ new: 'New', in_progress: 'In progress', resolved: 'Resolved' }[value] || value);

// Every storefront form, and the admin list it lands in.
const FORMS = {
  general: [
    ['contact', 'Contact Us page'],
    ['enquiry', 'Enquiry popup'],
    ['custom_jewellery', 'Custom jewellery request'],
    ['appointment', 'Book appointment'],
    ['general', 'Other / older'],
  ],
  product: [
    ['product_enquiry', 'Product enquiry'],
    ['customization', 'Product customization'],
  ],
};
const PRODUCT_SOURCES = FORMS.product.map(([key]) => key);
const formName = (source) => [...FORMS.general, ...FORMS.product].find(([key]) => key === source)?.[1] || 'Website form';
const appointmentText = (a) => a && `${a.mode === 'virtual' ? `Virtual · ${a.channel || 'WhatsApp video'}` : 'In store'} · ${a.date ? new Date(`${a.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''} at ${a.time || ''} IST`;

export function EnquiryManagementPage() {
  const path = useLocation().pathname;
  const productMode = path.includes('product-enquiry');
  const appointmentsMode = path.endsWith('/appointments');
  const type = productMode ? 'product' : 'general';
  const title = productMode ? 'Product Enquiry' : appointmentsMode ? 'Appointments' : 'Enquiry';
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState([]); const [page, setPage] = useState(1); const [pages, setPages] = useState(0); const [total, setTotal] = useState(0);
  const [source, setSource] = useState(appointmentsMode ? 'appointment' : '');
  const [summary, setSummary] = useState({});
  const [statusFilter, setStatusFilter] = useState(''); const [term, setTerm] = useState(''); const [query, setQuery] = useState('');
  const [state, setState] = useState('loading'); const [error, setError] = useState(''); const [feedback, setFeedback] = useState('');
  useEffect(() => { const timer = setTimeout(() => { setSource(appointmentsMode ? 'appointment' : ''); setPage(1); }, 0); return () => clearTimeout(timer); }, [path, appointmentsMode]);
  const load = useCallback(async () => {
    setState('loading'); setError('');
    try {
      const [response, counts] = await Promise.all([
        // The Enquiry page shows every form: product enquiries (cart, product page) included.
        api.get(productMode ? '/admin/enquiries/product' : !source ? '/admin/enquiries/all' : `/admin/enquiries/${PRODUCT_SOURCES.includes(source) ? 'product' : 'general'}`,
          { params: { page, limit: LIMIT, q: query || undefined, status: statusFilter || undefined, source: source || undefined } }),
        api.get('/admin/enquiries/summary').catch(() => null),
      ]);
      setRows(response.data.data || []); setPages(response.data.pagination?.pages || 0); setTotal(response.data.pagination?.total ?? (response.data.data || []).length);
      if (counts) setSummary(productMode ? counts.data.data?.product || {} : { ...counts.data.data?.general, ...counts.data.data?.product });
      setState('ready');
    } catch (e) { setError(errorMessage(e)); setState('error'); }
  }, [productMode, page, query, statusFilter, source]);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);
  const rowType = (row) => row.type || (PRODUCT_SOURCES.includes(row.source) || row.productSnapshot ? 'product' : type);
  const updateStatus = async (row, status) => { setFeedback(''); try { await api.patch(`/admin/enquiries/${rowType(row)}/${row._id}/status`, { status, version: row.__v }); setFeedback('Enquiry status saved.'); await load(); } catch (e) { setFeedback(errorMessage(e)); } };

  const forms = (productMode ? FORMS.product : [...FORMS.general, ...FORMS.product]).filter(([key]) => key !== 'general' || summary.general?.total);
  const allCount = Object.values(summary).reduce((sum, item) => sum + (item?.total || 0), 0);
  const allNew = Object.values(summary).reduce((sum, item) => sum + (item?.new || 0), 0);
  const showAppointment = !productMode && (source === 'appointment' || source === '');
  const columns = [
    { key: 'createdAt', label: 'Received', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleString('en-IN') : '—' },
    { key: 'source', label: 'Form', render: (row) => <div className="enquiry-form-cell"><span className={`enquiry-form-badge ${row.source || 'general'}`}>{formName(row.source)}</span>{!productMode && row.productSnapshot?.sku && <small><strong>{row.productSnapshot.sku}</strong> · {row.productSnapshot.name}</small>}</div> },
    { key: 'customer', label: 'Customer', render: (row) => <div className="enquiry-customer"><strong>{row.name}</strong>{(row.phone || row.mobile) && <a href={`tel:+91${row.phone || row.mobile}`}>+91 {row.phone || row.mobile}</a>}{row.email && <a href={`mailto:${row.email}`}>{row.email}</a>}{row.location && <span>{row.location}</span>}{row.whatsappOptIn && <small>WhatsApp updates: yes</small>}</div> },
    ...(productMode ? [{ key: 'product', label: 'Product', render: (row) => row.productSnapshot?.sku ? <><strong>{row.productSnapshot.sku}</strong><br />{row.productSnapshot.name}</> : 'Product unavailable' }] : []),
    ...(showAppointment ? [{ key: 'appointment', label: 'Appointment', render: (row) => row.appointment?.date ? <div className="enquiry-appointment"><strong>{appointmentText(row.appointment)}</strong>{row.appointment.productCode && <small>{row.appointment.productName} ({row.appointment.productCode})</small>}</div> : '—' }] : []),
    {
      key: 'message', label: 'Message',
      render: (row) => (
        <div>
          {row.sampleFile && (
            <div>
              <a href={api.getUri({ url: `/admin/enquiries/${rowType(row)}/${row._id}/sample` })}
                target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                View customer image
              </a>
            </div>
          )}
          <span className="enquiry-message">{row.message || '—'}</span>
        </div>
      ),
    },
    { key: 'status', label: 'Status', render: (row) => <span className={`status-badge ${row.status === 'resolved' ? 'published' : row.status === 'in_progress' ? 'verified' : 'draft'}`}>{label(row.status)}</span> },
    { key: 'action', label: 'Update status', render: (row) => <select aria-label={`Status for ${row.name}`} value={row.status} disabled={!hasPermission('enquiry.resolve')} onChange={(event) => updateStatus(row, event.target.value)}><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select> },
  ];
  const tab = (key, text, counts) => <button key={key || 'all'} type="button" role="tab" aria-selected={source === key} className={`enquiry-form-tab ${source === key ? 'active' : ''}`} onClick={() => { setSource(key); setPage(1); }}>
    {text} <span className="enquiry-form-count">{counts?.total ?? 0}</span>{counts?.new > 0 && <span className="enquiry-form-new">{counts.new} new</span>}
  </button>;
  const subtitle = productMode
    ? 'Enquiries and customization requests sent from product pages.'
    : 'Every website form: Contact Us, Enquiry popup, product and cart enquiries, Custom jewellery request and Book appointment.';

  return <main className="admin-page"><PageHeader title={title} subtitle={subtitle} />{feedback && <p role="status">{feedback}</p>}
    <div className="enquiry-form-tabs" role="tablist" aria-label="Website form">
      {tab('', productMode ? 'All product forms' : 'All website forms', { total: allCount, new: allNew })}
      {forms.map(([key, text]) => tab(key, text, summary[key]))}
    </div>
    <FormCard title={`${source ? formName(source) : title} (${state === 'ready' ? total : '…'})`}><div className="product-filters"><SearchBar value={term} onChange={setTerm} onSearch={(value) => { setQuery(value.trim()); setPage(1); }} label={`Search ${type} enquiries`} /><label>Status<select aria-label="Filter enquiries by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}><option value="">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></label></div>
      {state === 'loading' ? <LoadingState /> : state === 'error' ? <ErrorState message={error} onRetry={load} /> : <><DataTable label={title} columns={columns} rows={rows} rowKey={(row) => row._id} empty={<EmptyState message={source ? `No ${formName(source)} submissions match these filters.` : 'No enquiries match these filters.'} />} /><Pagination page={page} pages={pages} onPage={setPage} /></>}
    </FormCard>
  </main>;
}
