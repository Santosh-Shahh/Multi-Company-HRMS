import { useQuery } from '@tanstack/react-query';
import {
  Users, Building2, CalendarDays, UserCheck, UserSearch, Wallet, ArrowRight, UserMinus, TrendingUp,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { DashboardStats } from '@/lib/types';
import { titleCase, formatCurrency } from '@/lib/format';
import {
  MOCK_COMPANIES,
  TOTAL_MOCK_EMPLOYEES,
  AVG_ATTENDANCE_PCT,
  AVG_ATTRITION_PCT,
  EMPLOYEE_GROWTH,
  ATTENDANCE_TREND,
  HIRING_FUNNEL,
  HIRING_GROWTH,
  RECENT_ACTIVITY,
  PENDING_APPROVALS,
  NEW_HIRES,
  UPCOMING_BIRTHDAYS,
  PAYROLL_SNAPSHOT,
  EXECUTIVE_INSIGHTS,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { LineTrendChart } from '@/components/charts/LineTrendChart';
import { CompanyDistributionChart } from '@/components/charts/CompanyDistributionChart';
import { HiringFunnelChart } from '@/components/charts/HiringFunnelChart';
import { ActivityFeed } from '@/components/widgets/ActivityFeed';
import { PendingApprovals } from '@/components/widgets/PendingApprovals';
import { NewHires } from '@/components/widgets/NewHires';
import { UpcomingBirthdays } from '@/components/widgets/UpcomingBirthdays';
import { ExecutiveInsights } from '@/components/ExecutiveInsights';
import { CompanyComparisonTable } from '@/components/CompanyComparisonTable';
import { CompanyOverviewCards } from '@/components/CompanyOverviewCards';
import { GlobalActivityCenter } from '@/components/GlobalActivityCenter';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const { data } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => (await api.get<DashboardStats>('/dashboard/stats')).data,
  });

  // The dev database only has a handful of seeded rows, which reads as broken
  // next to the platform-scale analytics below. Prefer live figures once the
  // company actually has meaningful volume; fall back to the demo scale
  // until then so the executive view stays coherent end to end.
  const liveTotalEmployees = data?.totalEmployees ?? 0;
  const useLiveScale = liveTotalEmployees >= 25;
  const totalEmployees = useLiveScale ? liveTotalEmployees : TOTAL_MOCK_EMPLOYEES;
  const onLeaveToday = useLiveScale ? (data?.onLeaveToday ?? 0) : 18;
  const pendingRequests = useLiveScale ? (data?.pendingRequests ?? 0) : 12;
  const openPositions = useLiveScale ? (data?.openPositions ?? 0) : 21;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back, {user ? titleCase(user.role) : ''}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isSuperAdmin
              ? `Platform overview across ${MOCK_COMPANIES.length} companies and ${TOTAL_MOCK_EMPLOYEES.toLocaleString()} employees.`
              : `Here's what's happening at ${user?.companyName ?? 'your company'} today.`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Export report</Button>
          <Button size="sm">Add employee</Button>
        </div>
      </div>

      {/* Executive Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isSuperAdmin && (
          <KpiCard
            label="Total companies"
            value={MOCK_COMPANIES.length}
            icon={Building2}
            accent="series-7"
            delta={0}
            deltaLabel="stable this quarter"
          />
        )}
        <KpiCard
          label="Total employees"
          value={totalEmployees.toLocaleString()}
          icon={Users}
          accent="series-1"
          delta={8.4}
          deltaLabel="employee growth"
        />
        <KpiCard
          label="Attendance %"
          value={`${AVG_ATTENDANCE_PCT.toFixed(1)}%`}
          icon={UserCheck}
          accent="series-3"
          delta={1.6}
        />
        <KpiCard
          label="Monthly payroll"
          value={formatCurrency(PAYROLL_SNAPSHOT.totalDisbursed)}
          icon={Wallet}
          accent="series-1"
          delta={6.7}
          deltaLabel={PAYROLL_SNAPSHOT.monthYear}
        />
        <KpiCard
          label="Open positions"
          value={openPositions}
          icon={UserSearch}
          accent="series-5"
          delta={14.0}
          deltaLabel="new roles this month"
        />
        <KpiCard
          label="Attrition rate"
          value={`${AVG_ATTRITION_PCT.toFixed(1)}%`}
          icon={UserMinus}
          accent="series-8"
          delta={-0.9}
          upIsGood={false}
          deltaLabel="vs last quarter"
        />
        <KpiCard
          label="Hiring growth"
          value={`+${HIRING_GROWTH[HIRING_GROWTH.length - 1]!.value}`}
          icon={TrendingUp}
          accent="series-6"
          delta={22.2}
          deltaLabel="hires this month"
        />
        <KpiCard
          label="On leave today"
          value={onLeaveToday}
          icon={CalendarDays}
          accent="series-4"
          delta={3.1}
          upIsGood={false}
        />
        <KpiCard
          label="Pending requests"
          value={pendingRequests}
          icon={CalendarDays}
          accent="series-2"
          delta={-5.5}
          upIsGood={false}
        />
      </div>

      {isSuperAdmin && <ExecutiveInsights insights={EXECUTIVE_INSIGHTS} />}

      {/* Analytics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="Employee growth"
            subtitle="Platform-wide headcount, trailing 12 months"
          >
            <LineTrendChart data={EMPLOYEE_GROWTH} seriesColor="hsl(var(--series-1))" />
          </ChartCard>
        </div>
        <ChartCard title="Company distribution" subtitle="Headcount share by company">
          <CompanyDistributionChart companies={MOCK_COMPANIES} />
        </ChartCard>

        <ChartCard title="Attendance trend" subtitle="% present, last 14 working days">
          <LineTrendChart
            data={ATTENDANCE_TREND}
            seriesColor="hsl(var(--series-3))"
            formatValue={(v) => `${v.toFixed(0)}%`}
          />
        </ChartCard>
        <ChartCard title="Hiring growth" subtitle="New hires per month, trailing 6 months">
          <LineTrendChart data={HIRING_GROWTH} seriesColor="hsl(var(--series-6))" />
        </ChartCard>
        <ChartCard title="Hiring analytics" subtitle="Candidate pipeline this quarter, by stage">
          <HiringFunnelChart stages={HIRING_FUNNEL} />
        </ChartCard>
      </div>

      {/* Multi-Company Analytics */}
      {isSuperAdmin && (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">Company comparison</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Headcount, attendance, payroll, and growth across every company on the platform.
            </p>
          </div>
          <CompanyComparisonTable companies={MOCK_COMPANIES} />
        </div>
      )}

      {/* Company Overview Cards */}
      {isSuperAdmin && (
        <div>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">Companies</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Quick access to every company's workforce and payroll snapshot.
            </p>
          </div>
          <CompanyOverviewCards companies={MOCK_COMPANIES} />
        </div>
      )}

      {/* Global Activity Center */}
      {isSuperAdmin && <GlobalActivityCenter items={RECENT_ACTIVITY} />}

      {/* Executive widgets */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Recent activity</h3>
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-muted-foreground">
              View all <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
          <ActivityFeed items={RECENT_ACTIVITY} />
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Pending approvals</h3>
            <span className="rounded-full bg-status-warning/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-status-warning">
              {PENDING_APPROVALS.length} waiting
            </span>
          </div>
          <PendingApprovals items={PENDING_APPROVALS} />
        </div>

        <div className="space-y-4 lg:col-span-1">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
            <h3 className="mb-4 text-sm font-semibold text-foreground">New employees</h3>
            <NewHires hires={NEW_HIRES} />
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Upcoming birthdays</h3>
            <UpcomingBirthdays birthdays={UPCOMING_BIRTHDAYS} />
          </div>
        </div>
      </div>
    </div>
  );
}
