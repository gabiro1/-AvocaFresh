import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BarChart3, Boxes, ClipboardCheck, Leaf, RefreshCw, ShoppingCart, Users, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardPageHeader } from '../../components/ui/page-header';
import { StatCard } from '../../components/ui/stat-card';
import { StatusPieChart } from '../../components/charts/status-pie-chart';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { dashboardService } from '../../services/dashboardService';
import { useAuth } from '../../hooks/useAuth';

const ROLE_CONFIG = {
  ADMIN: { title: 'System Overview', desc: 'Operational activity across the organisation.', hero: ['requests', 'activeBatches', 'staffAccounts'], actions: [{ label: 'Manage Users', to: '/dashboard/users', icon: Users }, { label: 'View Requests', to: '/dashboard/requests', icon: ShoppingCart }, { label: 'Settings', to: '/dashboard/settings', icon: Boxes }] },
  EXECUTIVE: { title: 'Strategic Overview', desc: 'Read-only business, production, quality, and impact measures.', hero: ['requests', 'qualityTestPassRate90d', 'completedBatches'], actions: [{ label: 'View Reports', to: '/dashboard/impact', icon: BarChart3 }, { label: 'View Requests', to: '/dashboard/requests', icon: ShoppingCart }, { label: 'View Impact', to: '/dashboard/impact', icon: Leaf }] },
  OPERATIONS: { title: 'Operations Overview', desc: 'Active production, request queue, and collection workload.', hero: ['activeBatches', 'requestQueue'], actions: [{ label: 'View Batches', to: '/dashboard/batches', icon: Boxes }, { label: 'View Requests', to: '/dashboard/requests', icon: ShoppingCart }, { label: 'Collections', to: '/dashboard/waste-collections', icon: Leaf }] },
  QUALITY_CONTROL: { title: 'Quality Control Overview', desc: 'Batches requiring review and recent quality outcomes.', hero: ['batchesWithoutPassingQc', 'passedTests'], actions: [{ label: 'Quality Control', to: '/dashboard/quality-control', icon: ClipboardCheck }, { label: 'View Batches', to: '/dashboard/batches', icon: Boxes }] },
  SALES: { title: 'Sales Overview', desc: 'Current request pipeline and customer activity.', hero: ['requests', 'activePipeline'], actions: [{ label: 'View Requests', to: '/dashboard/requests', icon: ShoppingCart }, { label: 'Customers', to: '/dashboard/customers', icon: Users }, { label: 'Partnerships', to: '/dashboard/partnerships', icon: TrendingUp }] },
  IMPACT_MANAGER: { title: 'Impact Overview', desc: 'Published impact, farmer participation, and recovered waste.', hero: ['publishedImpact', 'activeFarmers'], actions: [{ label: 'Impact Dashboard', to: '/dashboard/impact', icon: BarChart3 }, { label: 'Farmers', to: '/dashboard/farmers', icon: Users }, { label: 'Collections', to: '/dashboard/waste-collections', icon: Leaf }] },
};

const LABELS = {
  staffAccounts: 'Staff Accounts', requests: 'Total Requests', activeBatches: 'Active Batches', activeFarmers: 'Active Farmers', pendingCollections: 'Pending Collections', publishedImpact: 'Published Impact',
  activeRequests: 'Active Requests', fulfilledRequests: 'Fulfilled', completedBatches: 'Completed Batches', qualityTestPassRate90d: 'QC Pass Rate', requestQueue: 'Request Queue', openCollections: 'Open Collections', collectionKg: 'Workload',
  batchesWithoutPassingQc: 'Awaiting QC', passedTests: 'Passed', failedTests: 'Failed', conditionalTests: 'Conditional', activePipeline: 'Active Pipeline', customers: 'Customers', completedCollections: 'Completed', collectedWasteKg: 'Waste Collected',
};
const ICONS = { staffAccounts: Users, requests: ShoppingCart, activeFarmers: Users, customers: Users, publishedImpact: Leaf, collectedWasteKg: Leaf, qualityTestPassRate90d: ClipboardCheck, batchesWithoutPassingQc: ClipboardCheck, passedTests: ClipboardCheck, failedTests: ClipboardCheck, activeRequests: TrendingUp, fulfilledRequests: TrendingUp, completedBatches: Boxes, activeBatches: Boxes, requestQueue: ShoppingCart, activePipeline: TrendingUp, completedCollections: Leaf };
const SECTION_LABELS = { recentRequests: 'Recent Requests', activeBatches: 'Active Batches', recentBatches: 'Recent Completed Batches', requestQueue: 'Request Queue', collections: 'Open Supply Collections', batchesWithoutPassingQc: 'Batches Without a Passing QC Test', recentTests: 'Recent Quality Tests', recentImpact: 'Recent Published Impact' };
const STATUS_LABELS = { NEW: 'New', CONTACTED: 'Contacted', ASSESSING: 'Assessing', TRIAL_APPROVED: 'Trial approved', APPROVED: 'Approved', FULFILLED: 'Fulfilled', REJECTED: 'Rejected', PASS: 'Pass', FAIL: 'Fail', CONDITIONAL: 'Conditional' };

function displayValue(value) {
  if (value == null || value === '') return '-';
  if (typeof value === 'number') return value.toLocaleString();
  if (typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value)) return new Date(value).toLocaleDateString();
  return STATUS_LABELS[value] || String(value).replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
}
function rowSummary(row) {
  if (row.reference) return [row.reference, row.company || row.farmer?.name || row.processingStatus, row.status || `${row.quantityKg} kg`];
  if (row.batchNumber) return [row.batchNumber, row.produceType, `${row.quantity} ${row.unit}`];
  if (row.batch) return [row.batch.batchNumber, row.testerName, row.result];
  return [row.title, row.category, row.metricValue == null ? row.year : `${row.metricValue} ${row.metricUnit || ''}`];
}

function WorkList({ title, rows }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {rows.length === 0 ? (
          <p className="px-6 pb-4 text-sm text-muted-foreground">No current records.</p>
        ) : (
          <ul className="divide-y" aria-label={title}>
            {rows.map((row) => {
              const cells = rowSummary(row);
              return (
                <li key={row.id} className="grid gap-1 px-6 py-3 text-sm sm:grid-cols-3 hover:bg-muted/30 transition-colors">
                  {cells.map((cell, i) => (
                    <span key={i} className={i === 0 ? 'font-medium' : 'text-muted-foreground'}>{displayValue(cell)}</span>
                  ))}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await dashboardService.getOverview();
      if (!response.success) throw new Error();
      setData(response.data);
    } catch { setError('The dashboard could not be loaded.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const role = data?.role || user?.role;
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.ADMIN;
  const heroKeys = config.hero;
  const allMetrics = Object.entries(data?.metrics || {});
  const units = data?.units || {};
  const secondaryMetrics = allMetrics.filter(([key]) => !heroKeys.includes(key));
  const heroMetrics = allMetrics.filter(([key]) => heroKeys.includes(key));

  if (error) return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <AlertCircle className="h-10 w-10 text-destructive" />
      <p className="mt-4 font-medium">{error}</p>
      <Button className="mt-4" onClick={load}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>
    </div>
  );

  if (!loading && !data) return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <AlertCircle className="h-10 w-10 text-muted-foreground" />
      <p className="mt-4 font-medium text-muted-foreground">No data available.</p>
      <Button className="mt-4" onClick={load}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>
    </div>
  );

  return (
    <div>
      <DashboardPageHeader title={config.title} description={config.desc} />

      {/* Hero stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? Array.from({ length: heroKeys.length }, (_, i) => (
          <Card key={i}><CardContent className="p-5"><Skeleton className="h-3 w-20 mb-3" /><Skeleton className="h-9 w-28" /></CardContent></Card>
        )) : heroMetrics.map(([key, value]) => (
          <StatCard
            key={key}
            title={LABELS[key] || key}
            value={`${displayValue(value)}${units[key] === '%' ? '%' : ''}`}
            icon={ICONS[key] || BarChart3}
            description={units[key] && units[key] !== '%' ? units[key] : undefined}
            accent
          />
        ))}
      </div>

      {/* Secondary stats */}
      {secondaryMetrics.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? Array.from({ length: secondaryMetrics.length || 4 }, (_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-3 w-16 mb-2" /><Skeleton className="h-6 w-14" /></CardContent></Card>
          )) : secondaryMetrics.map(([key, value]) => (
            <StatCard
              key={key}
              title={LABELS[key] || key}
              value={`${displayValue(value)}${units[key] === '%' ? '%' : ''}`}
              icon={ICONS[key] || BarChart3}
              description={units[key] && units[key] !== '%' ? units[key] : undefined}
            />
          ))}
        </div>
      )}

      {/* Breakdowns */}
      {data?.breakdowns && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {Object.entries(data?.breakdowns || {}).map(([key, values]) => (
            <StatusPieChart
              key={key}
              title={key === 'qualityResults' ? 'Quality Results' : 'Requests by Status'}
              data={Object.entries(values).map(([name, value]) => ({ name: STATUS_LABELS[name] || displayValue(name), value }))}
            />
          ))}
          {config.actions && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {config.actions.map((action) => (
                  <Link key={action.to + action.label} to={action.to} className="flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium transition-colors hover:bg-muted/50">
                    <span className="flex items-center gap-3">
                      <action.icon className="h-4 w-4 text-muted-foreground" />
                      {action.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Work lists */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {Object.entries(data?.lists || {}).map(([key, rows]) => (
          <WorkList key={key} title={SECTION_LABELS[key] || displayValue(key)} rows={rows} />
        ))}
      </div>
    </div>
  );
}
