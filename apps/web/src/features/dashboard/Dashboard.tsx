import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import {
  ArrowRight, ArrowUpRight, ChartNoAxesCombined, ChartPie, ChevronRight, CircleCheckBig,
  ClipboardList, FolderKanban, HardHat, Package, Plus, ReceiptText, Wallet,
} from 'lucide-react';
import type { ApiResponse, DashboardOverview } from '@constructtrack/types';
import { authFetch } from '../../auth-fetch';
import { PageLayout } from '../../shared/components/PageLayout';
import { Skeleton } from '../../shared/components/Skeleton';
import { useAuthStore } from '../../stores/auth-store';
import { formatCompactCurrency } from '../../utils';
import { ActivityHeatmap } from './ActivityHeatmap';
import { BudgetChart, dollars } from './BudgetChart';

function useDashboard(days: number) {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ['dashboard', user?.tenantId, user?.id, days],
    queryFn: async ({ signal }) => {
      const res = await authFetch(`/api/v1/dashboard/overview?days=${days}`, { signal });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? 'Unable to load the dashboard.');
      }
      return ((await res.json()) as ApiResponse<DashboardOverview>).data;
    },
    staleTime: 0,
    placeholderData: (previous, query) =>
      query?.queryKey[1] === user?.tenantId && query?.queryKey[2] === user?.id ? previous : undefined,
  });
}

function Welcome() {
  const name = useAuthStore((s) => s.user?.name?.trim().split(/\s+/)[0]);
  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <HStack className="dash-intro" justify="between" align="center" gap={3}>
      <VStack gap={1}>
        <h2>{greeting}{name && `, ${name}`}</h2>
        <time>{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</time>
      </VStack>
      <HStack gap={2}>
        <Link className="dash-action" to="/reports"><ChartNoAxesCombined size={16} /> View reports</Link>
        <Link className="dash-action dash-primary" to="/projects?new=1"><Plus size={17} /> New project</Link>
      </HStack>
    </HStack>
  );
}

function Overview({ data }: { data: DashboardOverview }) {
  const { projects, financial } = data;
  const { totalBudgetCents, totalSpentCents, remainingBudgetCents } = financial;
  const used = totalBudgetCents > 0 ? Math.round(totalSpentCents / totalBudgetCents * 100) : null;
  const metrics = [
    { title: 'Total budget', amount: totalBudgetCents, icon: Wallet, to: '/projects', detail: 'Across all projects' },
    { title: 'Total spent', amount: totalSpentCents, icon: ReceiptText, to: '/inventory/transactions', detail: 'Material purchases' },
    { title: 'Remaining budget', amount: remainingBudgetCents, icon: ChartPie, to: '/reports',
      detail: remainingBudgetCents < 0 ? 'Over budget' : used === null ? 'No budget set' : `${used}% of budget used` },
  ];

  return (
    <Grid className="dash-metrics" columns={4} gap={4}>
      <Link className="dash-metric dash-active" to="/projects">
        <h3>Active projects</h3>
        <strong>{projects.active}</strong>
        <p>{projects.onHold} on hold</p>
      </Link>
      {metrics.map(({ title, amount, icon: Icon, to, detail }) => (
        <Link key={title} className="dash-metric" to={to} data-negative={amount < 0}>
          <h3><Icon size={17} /> {title}</h3>
          <strong title={dollars.format(amount / 100)}>
            {Math.abs(amount) >= 100_000 ? formatCompactCurrency(amount) : dollars.format(amount / 100)}
          </strong>
          <p>{detail}</p>
        </Link>
      ))}
    </Grid>
  );
}

function SectionTitle({ title, link, label = 'View all' }: { title: string; link?: string; label?: string }) {
  return (
    <HStack align="center" justify="between" gap={2}>
      <h3>{title}</h3>
      {link && <Link className="dash-link" to={link} aria-label={`${label} — ${title}`}>{label} <ArrowRight size={14} /></Link>}
    </HStack>
  );
}

function Schedules({ data }: { data: DashboardOverview }) {
  return (
    <section className="dash-panel dash-schedules">
      <SectionTitle title="Project schedules" link="/projects" />
      <p>Time elapsed on active projects</p>
      {data.projectProgress.length ? (
        <ul>
          {data.projectProgress.slice(0, 3).map((project) => (
            <li key={project.id}>
              <Link to={`/projects/${project.id}`}>
                <HStack align="center" justify="between" gap={3}>
                  <strong>{project.name} <small>{project.code}</small></strong>
                  <b>{project.progressPercent}%</b>
                </HStack>
                <progress max={100} value={project.progressPercent} aria-label={`${project.name} schedule elapsed`} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <VStack className="dash-empty" justify="center" align="center" gap={2}>
          <FolderKanban size={24} />
          <p>No active projects</p>
          <Link className="dash-link" to="/projects?new=1">Create a project <Plus size={15} /></Link>
        </VStack>
      )}
      <Link to="/projects?status=active" className="schedule-summary">
        <CircleCheckBig size={15} />
        {data.projects.completingSoon} due within 30 days
        <ChevronRight size={15} />
      </Link>
    </section>
  );
}

function Operations({ data }: { data: DashboardOverview }) {
  const { inventory, equipment, tasks } = data;
  const items = [
    { label: 'Tasks at risk', description: tasks.mineToday ? `${tasks.mineToday} due for you by today` : 'No tasks due for you today',
      value: tasks.atRisk, icon: ClipboardList, to: '/tasks', alert: tasks.atRisk > 0 },
    { label: 'Equipment utilization', description: equipment.total ? `${equipment.assigned} of ${equipment.total} assigned` : 'No equipment added',
      value: `${equipment.utilizationRate}%`, icon: HardHat, to: '/equipment' },
    { label: 'Low stock items', description: inventory.totalMaterials ? `${inventory.totalMaterials} materials tracked` : 'No materials added',
      value: inventory.lowStockItems, icon: Package, to: '/inventory', alert: inventory.lowStockItems > 0 },
  ];
  return (
    <section className="dash-panel dash-operations">
      <SectionTitle title="Site operations" />
      <ul>
        {items.map(({ label, value, description, icon: Icon, to, alert }) => (
          <li key={to}>
            <Link to={to} data-alert={alert}>
              <Icon size={18} />
              <VStack gap={0.5}>
                <strong>{label}</strong>
                <small>{description}</small>
              </VStack>
              <b>{value}</b>
              <ChevronRight size={16} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function shortDate(date: Date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function Expenses({ expenses }: { expenses: DashboardOverview['recentExpenses'] }) {
  return (
    <section className="dash-panel dash-expenses">
      <SectionTitle title="Recent expenses" link="/inventory/transactions" />
      {expenses.length ? (
        <table>
          <thead><tr><th>Material</th><th>Project</th><th>Date</th><th>Amount</th></tr></thead>
          <tbody>
            {expenses.map((entry) => (
              <tr key={entry.id}>
                <td>{entry.materialName || entry.description}</td>
                <td>{entry.projectId ? <Link to={`/projects/${entry.projectId}`}>{entry.projectName ?? 'Project'}</Link> : '—'}</td>
                <td>{shortDate(entry.createdAt)}</td>
                <td>{dollars.format(entry.amountCents / 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <VStack className="dash-empty" align="center" justify="center" gap={2}>
          <ReceiptText size={25} />
          <p>No material purchases yet</p>
          <Link to="/inventory/deliveries" className="dash-link">Record a delivery <ArrowUpRight size={14} /></Link>
        </VStack>
      )}
    </section>
  );
}

const activityLabels: Record<string, string> = {
  'user.login': 'User signed in',
  'user.google_login': 'User signed in with Google',
  'user.logout': 'User signed out',
  'user.registered': 'User registered',
  'inventory.transaction.receive': 'Materials received',
  'inventory.transaction.consume': 'Materials used',
  'inventory.transaction.adjust': 'Stock adjusted',
  'delivery.create': 'Delivery recorded',
};

function activityTitle(action: string) {
  if (Object.hasOwn(activityLabels, action)) return activityLabels[action];
  const text = action.replace(/[._-]+/g, ' ').replace(/ (create|update|delete|release|archive)$/, ' $1d');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Activity({ data }: { data: DashboardOverview }) {
  const groups: Array<DashboardOverview['recentActivity'][number] & { count: number }> = [];
  for (const change of data.recentActivity) {
    const latest = groups.at(-1);
    if (latest && latest.action === change.action && latest.entityType === change.entityType
      && new Date(latest.createdAt).toDateString() === new Date(change.createdAt).toDateString()) {
      latest.count++;
    } else {
      groups.push({ ...change, count: 1 });
    }
  }
  return (
    <section className="dash-panel dash-activity">
      <SectionTitle title="Recent activity" link="/audit" label="Audit log" />
      <p>Changes over the last 16 weeks</p>
      <ActivityHeatmap data={data.activityHeatmap} binSize={0} />
      {groups.length ? (
        <ol>
          {groups.slice(0, 3).map((event) => (
            <li key={event.id}>
              <p>{activityTitle(event.action)} {event.count > 1 && <small>×{event.count}</small>}</p>
              <time title={new Date(event.createdAt).toLocaleString()}>{shortDate(event.createdAt)}</time>
            </li>
          ))}
        </ol>
      ) : <p>No activity recorded yet</p>}
    </section>
  );
}

export function Dashboard() {
  const [params, setParams] = useSearchParams();
  const range = Number(params.get('days'));
  const days = [1, 7, 30, 90, 180, 365].includes(range) ? range : 180;
  const setDays = (value: number) => {
    const updated = new URLSearchParams(params);
    updated.set('days', String(value));
    setParams(updated, { replace: true });
  };
  const { data, error, refetch, isPlaceholderData } = useDashboard(days);

  return (
    <PageLayout title="Dashboard" className="project-dashboard">
      <Welcome />
      {error && (
        <HStack className="dash-panel" justify="between" align="center" role="alert" gap={3}>
          <p>{error.message}</p>
          <button type="button" className="dash-action" onClick={() => refetch()}>Retry</button>
        </HStack>
      )}
      {!data && !error && (
        <VStack gap={4} role="status" aria-label="Loading dashboard">
          <Skeleton className="metrics-placeholder" />
          <Skeleton className="chart-placeholder" />
        </VStack>
      )}
      {data && (
        <>
          <Overview data={data} />
          <Grid className="dash-grid" columns={2} gap={4}>
            <BudgetChart days={days} onChange={setDays} trend={data.spendingTrend} loading={isPlaceholderData} />
            <Schedules data={data} />
            <Operations data={data} />
            <Expenses expenses={data.recentExpenses} />
            <Activity data={data} />
          </Grid>
        </>
      )}
    </PageLayout>
  );
}
