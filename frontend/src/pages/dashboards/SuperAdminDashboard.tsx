import {
  Building2, Users, Wallet, Activity, ShieldCheck, UserCog,
  Download, Plus,
} from 'lucide-react';
import {
  MOCK_COMPANIES, TOTAL_MOCK_EMPLOYEES, ACTIVE_COMPANIES,
  EMPLOYEE_GROWTH, RECENT_ACTIVITY, EXECUTIVE_INSIGHTS,
  PAYROLL_BY_COMPANY, COMPANY_DISTRIBUTION,
  RECENTLY_ONBOARDED, TOTAL_MONTHLY_PAYROLL, TOTAL_OPEN_POSITIONS,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { LineTrendChart } from '@/components/charts/LineTrendChart';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { ExecutiveInsights } from '@/components/ExecutiveInsights';
import { CompanyComparisonTable } from '@/components/CompanyComparisonTable';
import { CompanyRankings } from '@/components/widgets/CompanyRankings';
import { CompanyHealthOverview } from '@/components/widgets/CompanyHealthOverview';
import { RecentOnboarding } from '@/components/widgets/RecentOnboarding';
import { ActivityFeed } from '@/components/widgets/ActivityFeed';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrencyCompact } from '@/lib/format';

const EMPLOYEE_GROWTH_SPARK = EMPLOYEE_GROWTH.map((p) => p.value);
const PAYROLL_SPARK = [92, 95, 96, 98, 97, 100].map((v) => v * (TOTAL_MONTHLY_PAYROLL / 100));
const AVG_HEALTH_SCORE = Math.round(
  MOCK_COMPANIES.reduce((s, c) => s + c.healthScore, 0) / MOCK_COMPANIES.length
);

export function SuperAdminDashboard() {
  return (
    <div className="space-y-8">

      {/* ── Platform Control Header ─────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/5 p-6 shadow-elevation-low">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/5 blur-3xl" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="info" className="text-[11px] font-bold tracking-wide px-2.5">
                SUPER ADMIN CONSOLE
              </Badge>
              <span className="text-xs text-muted-foreground">• August 5, 2026</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Platform Executive Overview
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Monitoring{' '}
              <span className="font-semibold text-foreground">{MOCK_COMPANIES.length} tenant companies</span>,{' '}
              <span className="font-semibold text-foreground">{TOTAL_MOCK_EMPLOYEES.toLocaleString()} global employees</span>, and{' '}
              <span className="font-semibold text-foreground">{formatCurrencyCompact(TOTAL_MONTHLY_PAYROLL)}</span> monthly payroll disbursed across all tenants.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" /> Export Audit Report
            </Button>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> Onboard Tenant
            </Button>
          </div>
        </div>
      </div>

      {/* ── Platform KPIs (6 cards) ────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="Tenant Companies" value={MOCK_COMPANIES.length} icon={Building2} accent="series-7" delta={25.0} deltaLabel="YoY" />
        <KpiCard label="Total Employees" value={TOTAL_MOCK_EMPLOYEES.toLocaleString()} icon={Users} accent="series-1" delta={8.4} deltaLabel="platform growth" sparkline={EMPLOYEE_GROWTH_SPARK} />
        <KpiCard label="Active Tenants" value={ACTIVE_COMPANIES} icon={Activity} accent="series-3" delta={0} deltaLabel="100% operational" />
        <KpiCard label="Avg. Health Score" value={`${AVG_HEALTH_SCORE}/100`} icon={UserCog} accent="series-5" delta={2.1} deltaLabel="vs last quarter" />
        <KpiCard label="Monthly Payroll" value={formatCurrencyCompact(TOTAL_MONTHLY_PAYROLL)} icon={Wallet} accent="series-2" delta={6.7} deltaLabel="vs last month" sparkline={PAYROLL_SPARK} />
        <KpiCard label="Platform Uptime" value="99.98%" icon={ShieldCheck} accent="series-6" delta={0.0} deltaLabel="SLA compliance" />
      </div>

      {/* ── Executive AI Insights ──────────────────────────────── */}
      <ExecutiveInsights insights={EXECUTIVE_INSIGHTS} />

      {/* ── Company Champion Rankings ──────────────────────────── */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Company Champion Rankings</h2>
            <p className="text-xs text-muted-foreground">Top-performing tenants by key metric this quarter</p>
          </div>
          <Badge variant="outline" className="text-[11px]">Q3 2026</Badge>
        </div>
        <CompanyRankings />
      </div>

      {/* ── Company Health ──────────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-foreground">Company Health</h2>
          <p className="text-xs text-muted-foreground">
            Composite health score per tenant — blends attendance, retention, and growth trend. Lowest scores surface first.
          </p>
        </div>
        <CompanyHealthOverview companies={MOCK_COMPANIES} />
      </div>

      {/* ── Cross-Company Analytics ────────────────────────────── */}
      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Cross-Company Analytics</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ChartCard title="Platform Headcount Growth" subtitle="Combined workforce across all tenants — trailing 12 months">
              <LineTrendChart data={EMPLOYEE_GROWTH} seriesColor="hsl(var(--series-1))" />
            </ChartCard>
          </div>
          <ChartCard title="Tenant Headcount Distribution" subtitle="Employee share by company">
            <DonutChart
              data={COMPANY_DISTRIBUTION}
              centerLabel={TOTAL_MOCK_EMPLOYEES.toLocaleString()}
              centerSubLabel="Total Employees"
            />
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard title="Monthly Payroll by Company" subtitle="August 2026 disbursements (in ₹ lakh)">
              <BarChart
                data={PAYROLL_BY_COMPANY}
                seriesColor="hsl(var(--series-2))"
                formatValue={(v) => `₹${v.toFixed(0)}L`}
              />
            </ChartCard>
          </div>
          <ChartCard title="Open Positions" subtitle={`${TOTAL_OPEN_POSITIONS} roles across ${MOCK_COMPANIES.length} companies`}>
            <div className="space-y-3 mt-2">
              {MOCK_COMPANIES.sort((a, b) => b.openPositions - a.openPositions).map(c => (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 truncate text-xs text-muted-foreground">{c.name.split(' ')[0]}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-series-5"
                      style={{ width: `${(c.openPositions / TOTAL_OPEN_POSITIONS) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 shrink-0 text-right text-xs font-semibold text-foreground tabular-nums">
                    {c.openPositions}
                  </span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* ── Tenant Comparison Matrix ───────────────────────────── */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Tenant Comparison Matrix</h2>
            <p className="text-xs text-muted-foreground">
              Headcount, attendance, payroll, growth rate, and operational status across all {MOCK_COMPANIES.length} registered tenants.
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 self-start sm:self-auto">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>
        <CompanyComparisonTable companies={MOCK_COMPANIES} />
      </div>

      {/* ── Recently Onboarded + Activity Feed ────────────────── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-foreground">Recently Onboarded Tenants</h2>
            <p className="text-xs text-muted-foreground">Companies added to the platform in the last 30 days</p>
          </div>
          <RecentOnboarding companies={RECENTLY_ONBOARDED} />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Platform Activity Stream</h2>
              <p className="text-xs text-muted-foreground">Real-time events across all tenants</p>
            </div>
            <Badge variant="outline" className="text-[11px]">Live</Badge>
          </div>
          <div className="max-h-72 overflow-y-auto scrollbar-thin pr-1">
            <ActivityFeed items={RECENT_ACTIVITY} />
          </div>
        </div>
      </div>

    </div>
  );
}
