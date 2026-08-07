import {
  Users, UserCheck, CalendarDays, Wallet, UserSearch, UserPlus,
  Plus, Download,
} from 'lucide-react';
import {
  ATTENDANCE_TREND, PENDING_APPROVALS,
  NEW_HIRES, UPCOMING_BIRTHDAYS, WORK_ANNIVERSARIES,
  MOCK_COMPANIES, RECENT_ACTIVITY, UPCOMING_INTERVIEWS,
  DEPARTMENT_DISTRIBUTION, DEPARTMENT_HEALTH, HIRING_GROWTH,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { PremiumBarChart } from '@/components/charts/PremiumBarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { AttendanceHeatmap, type HeatmapDay } from '@/components/AttendanceHeatmap';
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

const DEMO_HEATMAP_DAYS: HeatmapDay[] = Array.from({ length: 31 }, (_, i) => {
  const dayNum = i + 1;
  const dateStr = `2026-08-${String(dayNum).padStart(2, '0')}`;
  const isWeekend = dayNum % 7 === 1 || dayNum % 7 === 2;
  if (isWeekend) return { date: dateStr, dayNum, status: 'weekend' };
  if (dayNum === 15) return { date: dateStr, dayNum, status: 'holiday' };
  if (dayNum === 5 || dayNum === 19) return { date: dateStr, dayNum, status: 'leave', hours: 0 };
  if (dayNum === 3 || dayNum === 12 || dayNum === 24) return { date: dateStr, dayNum, status: 'late', hours: 8.5, checkIn: '09:42 AM', checkOut: '06:15 PM' };
  if (dayNum === 21) return { date: dateStr, dayNum, status: 'absent' };
  return { date: dateStr, dayNum, status: 'present', hours: 8.8, checkIn: '09:02 AM', checkOut: '06:05 PM' };
});

export function CompanyAdminDashboard() {
  const { user } = useAuth();
  const companyId = user?.companyId ?? 'swiftdesk';
  const company = MOCK_COMPANIES.find(c => c.id === companyId) ?? MOCK_COMPANIES[0]!;
  const companyActivity = RECENT_ACTIVITY.filter(a =>
    a.company === company.name || a.company === 'SwiftDesk'
  ).slice(0, 6);

  const presentToday = Math.round(company.employees * (company.attendancePct / 100));
  const onLeaveToday = Math.round(company.employees * 0.048);

  return (
    <div className="space-y-6 animate-fade-in-up">

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-primary p-6 text-white shadow-elevation-high">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest">
                HR Operations Console
              </span>
              <span className="text-xs text-white/80">• {company.name} Workspace</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {company.name} People Management
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-white/80">
              Managing <strong className="text-white">{company.employees} active employees</strong> across{' '}
              <strong className="text-white">{company.departmentCount} departments</strong>.{' '}
              Monthly payroll: <strong className="text-white">{formatCurrencyCompact(company.monthlyPayroll)}</strong>.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="ghost" size="sm" className="gap-2 text-white hover:bg-white/20 border border-white/20">
              <Download className="h-4 w-4" /> HR Report
            </Button>
            <Button size="sm" className="gap-2 bg-white text-emerald-700 hover:bg-white/90 shadow-elevation-medium font-semibold">
              <Plus className="h-4 w-4" /> Onboard Employee
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="Total Employees" value={company.employees} icon={Users} accent="series-1" delta={company.growthPct} deltaLabel="this quarter" />
        <KpiCard label="Present Today" value={presentToday} icon={UserCheck} accent="series-3" delta={1.2} deltaLabel={`${company.attendancePct.toFixed(1)}% rate`} sparkline={ATTENDANCE_SPARK} />
        <KpiCard label="On Leave Today" value={onLeaveToday} icon={CalendarDays} accent="series-4" delta={-0.8} upIsGood={false} deltaLabel="vs yesterday" />
        <KpiCard label="Open Positions" value={company.openPositions} icon={UserSearch} accent="series-5" delta={14.0} deltaLabel="new this month" />
        <KpiCard label="Monthly Payroll" value={formatCurrencyCompact(company.monthlyPayroll)} icon={Wallet} accent="series-2" delta={4.2} deltaLabel="August 2026" />
        <KpiCard label="New Hires (Aug)" value={NEW_HIRES.length} icon={UserPlus} accent="series-6" delta={22.4} deltaLabel="vs last month" sparkline={HIRING_SPARK} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Attendance Overview Heatmap</h2>
              <p className="text-xs text-muted-foreground">Monthly organization-wide attendance &amp; check-in consistency</p>
            </div>
            <Badge variant="outline" className="text-xs">August 2026</Badge>
          </div>
          <AttendanceHeatmap days={DEMO_HEATMAP_DAYS} monthName="August 2026" />
        </div>

        <ChartCard title="Department Share" subtitle="Employee headcount by department">
          <DonutChart
            data={DEPARTMENT_DISTRIBUTION}
            centerLabel={`${company.employees}`}
            centerSubLabel="Employees"
          />
        </ChartCard>
      </div>

      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Recruitment &amp; Attendance Analytics</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ChartCard title="14-Day Attendance Trend" subtitle={`Daily % present — ${company.name}`}>
            <AreaTrendChart
              data={ATTENDANCE_TREND}
              seriesColor="hsl(213 72% 52%)"
              formatValue={(v) => `${v.toFixed(1)}%`}
              height={200}
            />
          </ChartCard>

          <ChartCard title="Monthly Hiring Volume" subtitle="New hires per month — last 6 months">
            <PremiumBarChart
              data={HIRING_GROWTH}
              seriesColor="hsl(158 64% 38%)"
              height={200}
            />
          </ChartCard>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Leave Approvals Required</h2>
              <p className="text-xs text-muted-foreground">Review and process pending employee time-off requests.</p>
            </div>
            <Badge variant="warning" className="px-2.5 py-1 text-xs">
              {PENDING_APPROVALS.length} Pending
            </Badge>
          </div>
          <PendingApprovals items={PENDING_APPROVALS} />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-foreground">Department Overview</h2>
            <p className="text-xs text-muted-foreground">Headcount, attendance, and open roles by department.</p>
          </div>
          <DepartmentOverview departments={DEPARTMENT_HEALTH} />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Scheduled Interviews</h2>
            <p className="text-xs text-muted-foreground">Today &amp; tomorrow's interview slots across the hiring pipeline.</p>
          </div>
          <Badge variant="outline" className="text-xs">{UPCOMING_INTERVIEWS.length} scheduled</Badge>
        </div>
        <UpcomingInterviews interviews={UPCOMING_INTERVIEWS} />
      </div>

      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Team Engagement &amp; Updates</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
            <h3 className="mb-4 text-sm font-semibold text-foreground">New Hires This Month</h3>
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
