import {
  Building2, Users, Wallet, Activity, ShieldCheck,
  Download, Plus, ArrowUpRight,
  Globe, Award, AlertTriangle, CheckCircle2, ExternalLink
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

const AVG_HEALTH_SCORE = Math.round(
  MOCK_COMPANIES.reduce((s, c) => s + c.healthScore, 0) / MOCK_COMPANIES.length
);

const COMPANIES_BY_OPEN_POSITIONS = [...MOCK_COMPANIES].sort((a, b) => b.openPositions - a.openPositions);
const COMPANIES_BY_HEALTH_SCORE = [...MOCK_COMPANIES].sort((a, b) => b.healthScore - a.healthScore);

const STATUS_COLOR: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20',
  ONBOARDING: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
  AT_RISK: 'bg-rose-500/10 text-rose-700 border-rose-500/20',
};
const STATUS_DOT: Record<string, string> = {
  ACTIVE: 'bg-emerald-500',
  ONBOARDING: 'bg-amber-500',
  AT_RISK: 'bg-rose-500',
};

function CompanyRow({ company, rank }: { company: typeof MOCK_COMPANIES[0]; rank: number }) {
  const healthColor = company.healthScore >= 90 ? 'hsl(158 64% 38%)' :
                      company.healthScore >= 75 ? 'hsl(41 96% 54%)' : 'hsl(0 61% 52%)';

  const rankBadge =
    rank === 1 ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 font-extrabold' :
    rank === 2 ? 'bg-slate-500/10 text-slate-600 border-slate-500/20 font-bold' :
    rank === 3 ? 'bg-amber-700/10 text-amber-800 border-amber-700/20 font-bold' : 'text-muted-foreground';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:shadow-elevation-medium hover:-translate-y-0.5">
      <div className="flex items-center gap-3 min-w-0">
        <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs border', rankBadge)}>
          #{rank}
        </span>

        {/* Company logo */}
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white shadow-elevation-low"
          style={{ background: `hsl(var(--${company.logoAccent}))` }}
        >
          {company.logoInitials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-base font-bold text-foreground truncate">{company.name}</p>
            <Badge className={cn('border text-[10px] px-2 py-0.5', STATUS_COLOR[company.status])}>
              <span className={cn('mr-1.5 h-1.5 w-1.5 rounded-full', STATUS_DOT[company.status])} />
              {company.status.replace('_', ' ')}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{company.industry} · {company.plan} plan</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="flex items-center justify-between sm:justify-end gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-border">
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
            'text-sm font-bold tabular-nums flex items-center justify-center gap-0.5',
            company.growthPct > 0 ? 'text-emerald-600' : 'text-rose-600'
          )}>
            {company.growthPct > 0 ? '↑ +' : '↓ '}{company.growthPct}%
          </p>
          <p className="text-[10px] text-muted-foreground">Growth</p>
        </div>
        <div className="flex items-center gap-2">
          <ProgressRing
            value={company.healthScore}
            size={42}
            strokeWidth={4.5}
            color={healthColor}
            label={String(company.healthScore)}
          />
        </div>
      </div>
    </div>
  );
}

function InsightCard({ insight }: { insight: typeof EXECUTIVE_INSIGHTS[0] }) {
  const typeConfig = {
    positive: {
      border: 'border-emerald-500/30 bg-emerald-500/5',
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      actionText: 'View Details',
      actionColor: 'border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10',
    },
    warning: {
      border: 'border-rose-500/30 bg-rose-500/5',
      icon: AlertTriangle,
      color: 'text-rose-600 dark:text-rose-400',
      badge: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
      actionText: 'Investigate Now',
      actionColor: 'border-rose-500/30 text-rose-700 hover:bg-rose-500/10',
    },
    neutral: {
      border: 'border-blue-500/30 bg-blue-500/5',
      icon: Globe,
      color: 'text-blue-600 dark:text-blue-400',
      badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
      actionText: 'Review Onboarding',
      actionColor: 'border-blue-500/30 text-blue-700 hover:bg-blue-500/10',
    },
  };
  const cfg = typeConfig[insight.tone] ?? typeConfig.neutral;
  const Icon = cfg.icon;
  return (
    <div className={cn('group flex flex-col justify-between rounded-3xl border p-5 shadow-elevation-low transition-all duration-200 hover:-translate-y-1 hover:shadow-elevation-medium', cfg.border)}>
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-elevation-low', cfg.badge)}>
            <Icon className={cn('h-5 w-5', cfg.color)} />
          </span>
          <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-semibold">
            {insight.company}
          </Badge>
        </div>
        <h3 className="text-base font-extrabold text-foreground leading-snug">{insight.headline}</h3>
        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{insight.detail}</p>
      </div>

      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-muted-foreground">{insight.company} Insights</span>
        <Button variant="outline" size="sm" className={cn('h-7 text-xs font-semibold gap-1 rounded-xl', cfg.actionColor)}>
          {cfg.actionText} <ExternalLink className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

export function SuperAdminDashboard() {
  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* ── Executive Header Banner ──────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-emerald-600 to-teal-700 p-6 sm:p-8 text-white shadow-elevation-high">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-8 -bottom-8 h-56 w-56 rounded-full bg-black/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-white shadow-elevation-low border border-white/20">
                Super Admin Console
              </span>
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              <span className="text-xs font-medium text-white/80">Live Platform Feed · August 7, 2026</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl text-white">
              Platform Executive Dashboard
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90">
              Monitoring <strong className="text-white font-bold">{MOCK_COMPANIES.length} tenant companies</strong>,{' '}
              <strong className="text-white font-bold">{TOTAL_MOCK_EMPLOYEES.toLocaleString()} global workforce members</strong>, and{' '}
              <strong className="text-white font-bold">{formatCurrencyCompact(TOTAL_MONTHLY_PAYROLL)}</strong> monthly payroll disbursement.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="ghost" size="sm" className="gap-2 text-white hover:bg-white/20 border border-white/20 font-semibold rounded-2xl">
              <Download className="h-4 w-4" /> Export Report
            </Button>
            <Button size="sm" className="gap-2 bg-white text-emerald-800 hover:bg-white/90 shadow-elevation-medium font-bold rounded-2xl">
              <Plus className="h-4 w-4" /> Onboard Tenant
            </Button>
          </div>
        </div>
      </div>

      {/* ── Platform KPIs (6 Prominent Cards) ────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Tenant Companies" value={MOCK_COMPANIES.length} icon={Building2} accent="series-7" delta={25.0} deltaLabel="YoY" />
        <KpiCard label="Total Employees" value={TOTAL_MOCK_EMPLOYEES.toLocaleString()} icon={Users} accent="series-1" delta={8.4} deltaLabel="Platform Growth" />
        <KpiCard label="Active Tenants" value={`${ACTIVE_COMPANIES}/${MOCK_COMPANIES.length}`} icon={Activity} accent="series-3" delta={0} deltaLabel="100% SLA Uptime" />
        <KpiCard label="Avg. Health Score" value={`${AVG_HEALTH_SCORE}/100`} icon={Award} accent="series-5" delta={2.1} deltaLabel="vs last quarter" />
        <KpiCard label="Monthly Payroll" value={formatCurrencyCompact(TOTAL_MONTHLY_PAYROLL)} icon={Wallet} accent="series-2" delta={6.7} deltaLabel="vs last month" />
        <KpiCard label="Platform Uptime" value="99.98%" icon={ShieldCheck} accent="series-6" delta={0.0} deltaLabel="SOC2 Compliant" />
      </div>

      {/* ── Executive Insights (Color-coded cards per Requirement 3) ── */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">AI Executive Insights &amp; Anomaly Detection</h2>
            <p className="text-xs text-muted-foreground">Strategic notifications, growth benchmarks, and risk alerts</p>
          </div>
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground font-semibold">
            View All Insights <ArrowUpRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXECUTIVE_INSIGHTS.slice(0, 4).map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>
      </div>

      {/* ── Analytics Charts (Recharts Gradient Area & Bar) ─────── */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-foreground">Cross-Company Analytics &amp; Distribution</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ChartCard title="Platform Headcount Growth" subtitle="Combined workforce across all tenants — trailing 12 months">
              <AreaTrendChart
                data={EMPLOYEE_GROWTH}
                seriesColor="hsl(158 64% 38%)"
                formatValue={(v) => v.toLocaleString()}
                height={240}
              />
            </ChartCard>
          </div>
          <ChartCard title="Tenant Headcount Share" subtitle="Employee distribution by tenant">
            <DonutChart
              data={COMPANY_DISTRIBUTION}
              centerLabel={TOTAL_MOCK_EMPLOYEES.toLocaleString()}
              centerSubLabel="Employees"
            />
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard title="Monthly Payroll by Tenant" subtitle="August 2026 payroll disbursements">
              <PremiumBarChart
                data={PAYROLL_BY_COMPANY}
                seriesColor="hsl(17 82% 56%)"
                formatValue={(v) => `₹${v.toFixed(0)}L`}
                height={240}
              />
            </ChartCard>
          </div>
          <ChartCard title="Open Recruitment Positions" subtitle={`${TOTAL_OPEN_POSITIONS} active vacancies across ${MOCK_COMPANIES.length} companies`}>
            <div className="space-y-3 mt-3">
              {COMPANIES_BY_OPEN_POSITIONS.map(c => (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 truncate text-xs font-semibold text-foreground">{c.name}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${(c.openPositions / TOTAL_OPEN_POSITIONS) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 shrink-0 text-right text-xs font-bold text-foreground tabular-nums">
                    {c.openPositions}
                  </span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* ── Company Leaderboard ──────────────────────────────────── */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">Company Health Leaderboard</h2>
            <p className="text-xs text-muted-foreground">All {MOCK_COMPANIES.length} tenant organizations ranked by health score, attendance &amp; growth</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-semibold">Q3 2026</Badge>
            <Button variant="outline" size="sm" className="gap-1.5 font-semibold">
              <Download className="h-3.5 w-3.5" /> Export Leaderboard
            </Button>
          </div>
        </div>
        <div className="space-y-3">
          {COMPANIES_BY_HEALTH_SCORE.map((company, i) => (
            <CompanyRow key={company.id} company={company} rank={i + 1} />
          ))}
        </div>
      </div>

      {/* ── Activity Stream & Onboarded ──────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recently Onboarded */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">Recently Onboarded Tenants</h2>
              <p className="text-xs text-muted-foreground">Tenant organizations added in the last 30 days</p>
            </div>
          </div>
          <div className="space-y-3">
            {RECENTLY_ONBOARDED.map((company) => (
              <div key={company.id} className="flex items-center gap-3 rounded-2xl border border-border p-3.5 transition-colors hover:bg-muted/40">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-elevation-low"
                  style={{ background: `hsl(var(--${company.logoAccent}))` }}
                >
                  {company.logoInitials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground truncate">{company.name}</p>
                  <p className="text-xs text-muted-foreground">{company.industry} · {company.plan} Tier</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold tabular-nums text-foreground">{company.employees}</p>
                  <p className="text-[10px] text-muted-foreground">employees</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Stream */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">Platform Real-Time Audit Stream</h2>
              <p className="text-xs text-muted-foreground">Real-time system events across all tenants</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-600">Live</span>
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto scrollbar-thin pr-1">
            <ActivityFeed items={RECENT_ACTIVITY} />
          </div>
        </div>
      </div>

    </div>
  );
}
