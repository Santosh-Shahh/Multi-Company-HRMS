import {
  Users, UserCheck, CalendarDays, Wallet, UserSearch, UserPlus,
  Plus, Download,
} from 'lucide-react';
import {
  ATTENDANCE_TREND, HIRING_FUNNEL, PENDING_APPROVALS,
  NEW_HIRES, UPCOMING_BIRTHDAYS, WORK_ANNIVERSARIES,
  MOCK_COMPANIES, RECENT_ACTIVITY, UPCOMING_INTERVIEWS,
  DEPARTMENT_DISTRIBUTION, DEPARTMENT_HEALTH, HIRING_GROWTH,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { LineTrendChart } from '@/components/charts/LineTrendChart';
import { HiringFunnelChart } from '@/components/charts/HiringFunnelChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { BarChart } from '@/components/charts/BarChart';
import { ActivityFeed } from '@/components/widgets/ActivityFeed';
import { PendingApprovals } from '@/components/widgets/PendingApprovals';
import { NewHires } from '@/components/widgets/NewHires';
import { UpcomingBirthdays } from '@/components/widgets/UpcomingBirthdays';
import { WorkAnniversaries } from '@/components/widgets/WorkAnniversaries';
import { UpcomingInterviews } from '@/components/widgets/UpcomingInterviews';
import { DepartmentOverview } from '@/components/widgets/DepartmentOverview';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/store/auth';
import { formatCurrencyCompact } from '@/lib/format';

const ATTENDANCE_SPARK = ATTENDANCE_TREND.map((p) => p.value);
const HIRING_SPARK = HIRING_GROWTH.map((p) => p.value);

export function CompanyAdminDashboard() {
  const { user } = useAuth();
  const companyId = user?.companyId ?? 'swiftdesk';
  const company = MOCK_COMPANIES.find(c => c.id === companyId) ?? MOCK_COMPANIES[0]!;
  const companyActivity = RECENT_ACTIVITY.filter(a =>
    a.company === company.name || a.company === 'Acme Corp'
  ).slice(0, 6);

  const presentToday = Math.round(company.employees * (company.attendancePct / 100));
  const onLeaveToday = Math.round(company.employees * 0.048);

  return (
    <div className="space-y-8">

      {/* ── Company Command Header ──────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-blue-500/5 p-6 shadow-elevation-low">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="blue" className="text-[11px] font-bold tracking-wide px-2.5">
                HR OPERATIONS CONSOLE
              </Badge>
              <span className="text-xs text-muted-foreground">• {company.name} Workspace</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {company.name} People Management
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{company.employees} active employees</span> across{' '}
              <span className="font-semibold text-foreground">{company.departmentCount} departments</span>.{' '}
              Monthly payroll: <span className="font-semibold text-foreground">{formatCurrencyCompact(company.monthlyPayroll)}</span>.{' '}
              {PENDING_APPROVALS.length} items require your attention.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" /> HR Report
            </Button>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> Onboard Employee
            </Button>
          </div>
        </div>
      </div>

      {/* ── HR KPI Row (6 cards) ────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="Total Employees" value={company.employees} icon={Users} accent="series-1" delta={company.growthPct} deltaLabel="this quarter" />
        <KpiCard label="Present Today" value={presentToday} icon={UserCheck} accent="series-3" delta={1.2} deltaLabel={`${company.attendancePct.toFixed(1)}% rate`} sparkline={ATTENDANCE_SPARK} />
        <KpiCard label="On Leave Today" value={onLeaveToday} icon={CalendarDays} accent="series-4" delta={-0.8} upIsGood={false} deltaLabel="vs yesterday" />
        <KpiCard label="Open Positions" value={company.openPositions} icon={UserSearch} accent="series-5" delta={14.0} deltaLabel="new this month" />
        <KpiCard label="Monthly Payroll" value={formatCurrencyCompact(company.monthlyPayroll)} icon={Wallet} accent="series-2" delta={4.2} deltaLabel="August 2026" />
        <KpiCard label="New Hires (Aug)" value={NEW_HIRES.length} icon={UserPlus} accent="series-6" delta={22.4} deltaLabel="vs last month" sparkline={HIRING_SPARK} />
      </div>

      {/* ── Analytics Grid ──────────────────────────────────────── */}
      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Workforce Analytics</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="14-Day Attendance Rate" subtitle={`Daily % present — ${company.name}`}>
            <LineTrendChart data={ATTENDANCE_TREND} seriesColor="hsl(var(--series-3))" formatValue={(v) => `${v.toFixed(1)}%`} />
          </ChartCard>

          <ChartCard title="Department Distribution" subtitle="Employee headcount by department">
            <DonutChart
              data={DEPARTMENT_DISTRIBUTION}
              centerLabel={`${company.employees}`}
              centerSubLabel="Employees"
            />
          </ChartCard>

          <ChartCard title="Hiring Pipeline" subtitle={`${company.openPositions} open roles — candidates by stage`}>
            <HiringFunnelChart stages={HIRING_FUNNEL} />
          </ChartCard>

          <ChartCard title="Monthly Hiring Volume" subtitle="New hires per month — last 6 months">
            <BarChart data={HIRING_GROWTH} seriesColor="hsl(var(--series-1))" />
          </ChartCard>
        </div>
      </div>

      {/* ── HR Action Center ────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Pending Approvals */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Leave Approvals Required</h2>
              <p className="text-xs text-muted-foreground">Review and process pending employee time-off requests.</p>
            </div>
            <Badge variant="warning" className="px-2.5 py-1">
              {PENDING_APPROVALS.length} Pending
            </Badge>
          </div>
          <PendingApprovals items={PENDING_APPROVALS} />
        </div>

        {/* Department Overview */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-foreground">Department Overview</h2>
            <p className="text-xs text-muted-foreground">Headcount, attendance, and open roles by department.</p>
          </div>
          <DepartmentOverview departments={DEPARTMENT_HEALTH} />
        </div>
      </div>

      {/* ── Upcoming Interviews ─────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Scheduled Interviews</h2>
            <p className="text-xs text-muted-foreground">Today &amp; tomorrow's interview slots across the hiring pipeline.</p>
          </div>
          <Badge variant="outline" className="text-[11px]">{UPCOMING_INTERVIEWS.length} scheduled</Badge>
        </div>
        <UpcomingInterviews interviews={UPCOMING_INTERVIEWS} />
      </div>

      {/* ── Team Engagement ─────────────────────────────────────── */}
      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Team Engagement</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
            <h3 className="mb-4 text-sm font-semibold text-foreground">New Employees This Month</h3>
            <NewHires hires={NEW_HIRES} />
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Work Anniversaries</h3>
            <WorkAnniversaries anniversaries={WORK_ANNIVERSARIES} />
            <div className="mt-4 border-t border-border pt-4">
              <h3 className="mb-3 text-sm font-semibold text-foreground">Upcoming Birthdays</h3>
              <UpcomingBirthdays birthdays={UPCOMING_BIRTHDAYS} />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Recent HR Activity</h3>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground">View All</Button>
            </div>
            <ActivityFeed items={companyActivity} />
          </div>
        </div>
      </div>

    </div>
  );
}
