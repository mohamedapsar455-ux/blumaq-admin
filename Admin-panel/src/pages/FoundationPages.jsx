
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import {
  BadgeCheck,
  ChartNoAxesCombined,
  ClipboardList,
  Package,
  PackageCheck,
  PieChart,
  UsersRound,
} from 'lucide-react';

import {
  FormCard,
  PageHeader,
  StatsCard,
  TabNavigation,
  LoadingState,
  ErrorState,
} from '../components/AdminComponents.jsx';

import { pageTabs } from '../routes/catalog.js';

export function Dashboard() {
  const { hasPermission } = useAuth();
  const [state, setState] = useState({ status: 'loading', metrics: null, error: null });
  const requestMetrics = useCallback(() => api.get('/admin/dashboard/analytics'), []);
  const retry = useCallback(() => {
    setState({ status: 'loading', metrics: null, error: null });
    requestMetrics().then((response) => {
      setState({ status: 'ready', metrics: response.data?.data?.metrics, error: null });
    }).catch((error) => {
      setState({ status: error.status === 403 ? 'forbidden' : 'error', metrics: null, error });
    });
  }, [requestMetrics]);
  useEffect(() => {
    let active = true;
    requestMetrics().then((response) => {
      if (active) setState({ status: 'ready', metrics: response.data?.data?.metrics, error: null });
    }).catch((error) => {
      if (active) setState({ status: error.status === 403 ? 'forbidden' : 'error', metrics: null, error });
    });
    return () => { active = false; };
  }, [requestMetrics]);
  const metric = (value) => value?.availability === 'available' && Number.isFinite(value.value) ? value.value : null;
  const editingLinks = [
    { title: 'Homepage banners', description: 'Replace desktop and mobile banner images.', path: '/admin/banner/list', permission: 'banner.view' },
    { title: 'Product photos', description: 'Upload, reorder, or remove product images.', path: '/admin/product/list/in_house', permission: 'product.view' },
    { title: 'Category images', description: 'Update category tiles and category banners.', path: '/admin/category/view', permission: 'category.view' },
    { title: 'Offer strip', description: 'Edit and activate the announcement shown on the site.', path: '/admin/business-settings/announcement', permission: 'promotion.announcement' },
    { title: 'Media library', description: 'Find and manage images used across the storefront.', path: '/admin/media', permission: 'asset.view' },
  ].filter((item) => hasPermission(item.permission));

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Use these shortcuts to update the main content customers see." />

      {!!editingLinks.length && <FormCard title="Storefront quick edits"><div className="dashboard-shortcuts">{editingLinks.map((item) => <Link key={item.path} to={item.path} className="dashboard-shortcut"><strong>{item.title}<span aria-hidden="true">â†’</span></strong><small>{item.description}</small></Link>)}</div></FormCard>}

      <FormCard
        title="Business Analytics"
        icon={PieChart}
      >
        {state.status === 'loading' && <LoadingState message="Loading dashboard analytics…" />}
        {state.status === 'error' && <ErrorState message={state.error?.status === 503 ? 'Dashboard analytics are temporarily unavailable.' : 'Unable to load dashboard analytics.'} onRetry={retry} />}
        {state.status === 'forbidden' && <div role="alert" className="feedback-state"><p>Access denied. Your staff role does not allow dashboard analytics.</p></div>}
        {state.status === 'ready' && <>
        <div className="headline-stats">
          <StatsCard
            label="Total Sale"
            value={metric(state.metrics?.totalSale)}
            unavailableReason="Sales totals are unavailable while financial reporting rules are being defined."
            icon={ChartNoAxesCombined}
            color="#ec727b"
          />

          <StatsCard
            label="Total Products"
            value={metric(state.metrics?.totalProducts)}
            icon={Package}
            color="#ad752b"
          />

          <StatsCard
            label="Total Customers"
            value={metric(state.metrics?.totalCustomers)}
            icon={UsersRound}
            color="#658ac6"
          />
        </div>

        <div className="status-stats">
          <StatsCard
            compact
            label="Pending"
            value={metric(state.metrics?.orders?.pending)}
            icon={ClipboardList}
            color="#0076bc"
          />

          <StatsCard
            compact
            label="Confirmed"
            value={metric(state.metrics?.orders?.confirmed)}
            icon={BadgeCheck}
            color="#0c9872"
          />

          <StatsCard
            compact
            label="Processing"
            value={metric(state.metrics?.orders?.processing)}
            icon={Package}
            color="#b64949"
          />

          <StatsCard
            compact
            label="Delivered"
            value={metric(state.metrics?.orders?.delivered)}
            icon={PackageCheck}
            color="#0076bc"
          />
        </div>
        </>}
      </FormCard>
    </>
  );
}

export function PendingPage({
  page,
  missing = false,
}) {
  const title = missing
    ? 'Page not found'
    : page.title;

  const tabs =
    !missing && page?.path
      ? pageTabs(page.path)
      : undefined;

  return (
    <>
      <PageHeader title={title} />

      {tabs && (
        <TabNavigation
          tabs={tabs}
          label={title + ' sections'}
        />
      )}

      <FormCard>
        {missing
          ? 'Use the admin navigation to find a registered page.'
          : 'This page is reserved for a later implementation phase.'}
      </FormCard>
    </>
  );
}
