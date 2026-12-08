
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
} from '../components/AdminComponents.jsx';

import { pageTabs } from '../routes/catalog.js';

export function Dashboard() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Analytics unavailable in the foundation preview."
      />

      <FormCard
        title="Business Analytics"
        icon={PieChart}
      >
        <div className="headline-stats">
          <StatsCard
            label="Total Sale"
            icon={ChartNoAxesCombined}
            color="#ec727b"
          />

          <StatsCard
            label="Total Products"
            icon={Package}
            color="#ad752b"
          />

          <StatsCard
            label="Total Customers"
            icon={UsersRound}
            color="#658ac6"
          />
        </div>

        <div className="status-stats">
          <StatsCard
            compact
            label="Pending"
            icon={ClipboardList}
            color="#0076bc"
          />

          <StatsCard
            compact
            label="Confirmed"
            icon={BadgeCheck}
            color="#0c9872"
          />

          <StatsCard
            compact
            label="Processing"
            icon={Package}
            color="#b64949"
          />

          <StatsCard
            compact
            label="Delivered"
            icon={PackageCheck}
            color="#0076bc"
          />
        </div>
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
