import {
  Building2, Users, Wallet, Activity, ShieldCheck,
  Download, Plus, TrendingUp, ArrowUpRight, MoreHorizontal,
  Zap, Globe, Award,
} from 'lucide-react';
import {
  MOCK_COMPANIES, TOTAL_MOCK_EMPLOYEES, ACTIVE_COMPANIES,
  EMPLOYEE_GROWTH, RECENT_ACTIVITY, EXECUTIVE_INSIGHTS,
  PAYROLL_BY_COMPANY, COMPANY_DISTRIBUTION,
  RECENTLY_ONBOARDED, TOTAL_MONTHLY_PAYROLL, TOTAL_OPEN_POSITIONS,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { PremiumBarChart } from '@/components/charts/PremiumBarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { ActivityFeed } from '@/components/widgets/ActivityFeed';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrencyCompact } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ProgressRing } from '@/components/ProgressRing';

const EMPLOYEE_GROWTH_SPARK = EMPLOYEE_GROWTH.map((p) => p.value);
const PAYROLL_SPARK = [92, 95, 96, 98, 97, 100].map((v) => v * (TOTAL_MONTHLY_PAYROLL / 100));
const AVG_HEALTH_SCORE = Math.round(
  MOCK_COMPANIES.reduce((s, c) => s + c.healthScore, 0) / MOCK_COMPANIES.length
);

const STATUS_COLOR: Record<string, string> = {
  ACTIVE: 'bg-status-good/10 text-status-good border-status-good/20',
  ONBOARDING: 'bg-status-warning/10 text-status-warning border-status-warning/20',
  AT_RISK: 'bg-status-critical/10 text-status-critical border-status-critical/20',
};
const STATUS_DOT: Record<string, string> = {
  ACTIVE: 'bg-status-good',
  ONBOARDING: 'bg-status-warning',
  AT_RISK: 'bg-status-critical',
};

function CompanyRow({ company, rank }: { company: typeof MOCK_COMPANIES[0]; rank: number }) {
  const healthColor = company.healthScore >= 90 ? 'hsl(158 64% 38%)' :
                      company.healthScore >= 75 ? 'hsl(41 96% 54%)' : 'hsl(0 61% 52%)';
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:shadow-elevation-medium hover:-translate-y-0.5">
      <span className="w-6 text-center text-sm font-bold text-muted-foreground">#{rank}</span>

      {/* Company logo */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-elevation-low"
        style={{ background: `hsl(var(--${company.logoAccent}))` }}
      >
        {company.logoInitials}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-foreground">{company.name}</p>
          <Badge className={cn('border text-[10px] px-1.5', STATUS_COLOR[company.status])}>
            <span className={cn('mr-1 h-1.5 w-1.5 rounded-full', STATUS_DOT[company.status])} />
            {company.status.replace('_', ' ')}
          </Badge>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{company.industry} · {company.plan} plan</p>
      </div>

      {/* Metrics */}
      <div className="hidden items-center gap-8 md:flex">
        <div className="text-center">
          <p className="text-sm font-bold tabular-nums text-foreground">{company.employees.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground">Employees</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-bold tabular-nums text-foreground">{formatCurrencyCompact(company.monthlyPayroll)}</p>
          <p className="text-[10px] text-muted-foreground">Payroll</p>
        </div>
        <div className="text-center">
          <p className={cn(
            'text-sm font-bold tabular-nums',
            company.growthPct > 0 ? 'text-status-good' : 'text-status-critical'
          )}>
            {company.growthPct > 0 ? '+' : ''}{company.growthPct}%
          </p>
          <p className="text-[10px] text-muted-foreground">Growth</p>
        </div>
        <div className="flex items-center gap-2">
          <ProgressRing
            value={company.healthScore}
            size={40}
            strokeWidth={4}
            color={healthColor}
            label={String(company.healthScore)}
          />
        </div>
      </div>

      <button className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
        <MoreHorizontal className="h-4 w-4" />
      </button>
    </div>
  );
}

function InsightCard({ insight }: { insight: typeof EXECUTIVE_INSIGHTS[0] }) {
  const typeConfig = {
    positive: { border: 'border-status-good/30 bg-status-good/5', icon: TrendingUp, color: 'text-status-good', badge: 'bg-status-good/10 text-status-good' },
    warning: { border: 'border-status-warning/30 bg-status-warning/5', icon: Zap, color: 'text-status-warning', badge: 'bg-status-warning/10 text-status-warning' },
    info: { border: 'border-series-3/30 bg-series-3/5', icon: Globe, color: 'text-series-3', badge: 'bg-series-3/10 text-series-3' },
    critical: { border: 'border-status-critical/30 bg-status-critical/5', icon: Activity, color: 'text-status-critical', badge: 'bg-status-critical/10 text-status-critical' },
  };
  const cfg = typeConfig[insight.kind as keyof typeof typeConfig] ?? typeConfig.info;
  const Icon = cfg.icon;
  return (
    <div className={cn('rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5', cfg.border)}>
      <div className="flex items-start gap-3">
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', cfg.badge)}>
          <Icon className={cn('h-4 w-4', cfg.color)} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground leading-snug">{insight.metric}</p>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{insight.insight}</p>
          <p className="mt-2 text-[10px] font-medium text-muted-foreground/70">{insight.company} · {insight.detail}</p>
        </div>
      </div>
    </div>
  );
}

export function SuperAdminDashboard() {
  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* ── Executive Header ─────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-emerald-600 p-6 text-white shadow-elevation-high">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-black/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest">
                Super Admin Console
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-white/60 animate-pulse" />
              <span className="text-xs text-white/70">Live · August 7, 2026</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Platform Executive Overview
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-white/80">
              Monitoring <strong className="text-white">{MOCK_COMPANIES.length} tenant companies</strong>,{' '}
              <strong className="text-white">{TOTAL_MOCK_EMPLOYEES.toLocaleString()} global employees</strong>, and{' '}
              <strong className="text-white">{formatCurrencyCompact(TOTAL_MONTHLY_PAYROLL)}</strong> monthly payroll.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="ghost" size="sm" className="gap-2 text-white hover:bg-white/20 border border-white/20">
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button size="sm" className="gap-2 bg-white text-primary hover:bg-white/90 shadow-elevation-medium font-semibold">
              <Plus className="h-4 w-4" /> Onboard Tenant
            </Button>
          </div>
        </div>
      </div>

      {/* ── Platform KPIs ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="Tenant Companies" value={MOCK_COMPANIES.length} icon={Building2} accent="series-7" delta={25.0} deltaLabel="YoY" />
        <KpiCard label="Total Employees" value={TOTAL_MOCK_EMPLOYEES.toLocaleString()} icon={Users} accent="series-1" delta={8.4} deltaLabel="platform growth" sparkline={EMPLOYEE_GROWTH_SPARK} />
        <KpiCard label="Active Tenants" value={`${ACTIVE_COMPANIES}/${MOCK_COMPANIES.length}`} icon={Activity} accent="series-3" delta={0} deltaLabel="100% SLA" />
        <KpiCard label="Avg. Health Score" value={`${AVG_HEALTH_SCORE}/100`} icon={Award} accent="series-5" delta={2.1} deltaLabel="vs last quarter" />
        <KpiCard label="Monthly Payroll" value={formatCurrencyCompact(TOTAL_MONTHLY_PAYROLL)} icon={Wallet} accent="series-2" delta={6.7} deltaLabel="vs last month" sparkline={PAYROLL_SPARK} />
        <KpiCard label="Platform Uptime" value="99.98%" icon={ShieldCheck} accent="series-6" delta={0.0} deltaLabel="SLA compliance" />
      </div>

      {/* ── Executive Insights ───────────────────────────────────── */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">AI Executive Insights</h2>
            <p className="text-xs text-muted-foreground">Real-time anomaly detection and strategic recommendations</p>
          </div>
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground">
            View all <ArrowUpRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXECUTIVE_INSIGHTS.slice(0, 4).map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>
      </div>

      {/* ── Analytics Charts ─────────────────────────────────────── */}
      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Cross-Company Analytics</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ChartCard title="Platform Headcount Growth" subtitle="Combined workforce across all tenants — trailing 12 months">
              <AreaTrendChart
                data={EMPLOYEE_GROWTH}
                seriesColor="hsl(158 64% 38%)"
                formatValue={(v) => v.toLocaleString()}
                height={220}
              />
            </ChartCard>
          </div>
          <ChartCard title="Tenant Distribution" subtitle="Employee share by company">
            <DonutChart
              data={COMPANY_DISTRIBUTION}
              centerLabel={TOTAL_MOCK_EMPLOYEES.toLocaleString()}
              centerSubLabel="Employees"
            />
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard title="Monthly Payroll by Company" subtitle="August 2026 disbursements">
              <PremiumBarChart
                data={PAYROLL_BY_COMPANY}
                seriesColor="hsl(17 82% 56%)"
                formatValue={(v) => `₹${v.toFixed(0)}L`}
                height={220}
              />
            </ChartCard>
          </div>
          <ChartCard title="Open Positions" subtitle={`${TOTAL_OPEN_POSITIONS} roles across ${MOCK_COMPANIES.length} companies`}>
            <div className="space-y-2.5 mt-2">
              {[...MOCK_COMPANIES].sort((a, b) => b.openPositions - a.openPositions).map(c => (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 truncate text-xs font-medium text-foreground">{c.name.split(' ')[0]}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-series-5 transition-all"
                      style={{ width: `${(c.openPositions / TOTAL_OPEN_POSITIONS) * 100}%` }}
                    />
                  </div>
                  <span className="w-5 shrink-0 text-right text-xs font-bold text-foreground tabular-nums">
                    {c.openPositions}
                  </span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* ── Company Rankings Table ────────────────────────────────── */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Company Performance Leaderboard</h2>
            <p className="text-xs text-muted-foreground">All {MOCK_COMPANIES.length} tenants ranked by health score</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[11px]">Q3 2026</Badge>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          {[...MOCK_COMPANIES]
            .sort((a, b) => b.healthScore - a.healthScore)
            .map((company, i) => (
              <CompanyRow key={company.id} company={company} rank={i + 1} />
            ))}
        </div>
      </div>

      {/* ── Activity Feed ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recently Onboarded */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Recently Onboarded</h2>
              <p className="text-xs text-muted-foreground">Companies added in the last 30 days</p>
            </div>
          </div>
          <div className="space-y-3">
            {RECENTLY_ONBOARDED.map((company) => (
              <div key={company.id} className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-muted/40">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{ background: `hsl(var(--${company.logoAccent}))` }}
                >
                  {company.logoInitials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{company.name}</p>
                  <p className="text-xs text-muted-foreground">{company.industry} · {company.plan}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold tabular-nums text-foreground">{company.employees}</p>
                  <p className="text-[10px] text-muted-foreground">employees</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Stream */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Platform Activity Stream</h2>
              <p className="text-xs text-muted-foreground">Real-time events across all tenants</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-status-good animate-pulse" />
              <span className="text-xs font-medium text-status-good">Live</span>
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto scrollbar-thin pr-1">
            <ActivityFeed items={RECENT_ACTIVITY} />
          </div>
        </div>
      </div>

    </div>
  );
}
