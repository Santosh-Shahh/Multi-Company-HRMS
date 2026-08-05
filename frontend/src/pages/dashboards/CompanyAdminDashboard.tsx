import {
  Users, UserCheck, CalendarDays, Wallet, Plus
} from 'lucide-react';
import {
  ATTENDANCE_TREND,
  HIRING_FUNNEL,
  RECENT_ACTIVITY,
  PENDING_APPROVALS,
  NEW_HIRES,
  UPCOMING_BIRTHDAYS,
  MOCK_COMPANIES,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { LineTrendChart } from '@/components/charts/LineTrendChart';
import { HiringFunnelChart } from '@/components/charts/HiringFunnelChart';
import { PendingApprovals } from '@/components/widgets/PendingApprovals';
import { NewHires } from '@/components/widgets/NewHires';
import { UpcomingBirthdays } from '@/components/widgets/UpcomingBirthdays';
import { ActivityFeed } from '@/components/widgets/ActivityFeed';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/store/auth';
import { formatCurrency } from '@/lib/format';

export function CompanyAdminDashboard() {
  const { user } = useAuth();
  const companyName = user?.companyName || 'Acme Corp';
  const company = MOCK_COMPANIES.find(c => c.name === companyName) || MOCK_COMPANIES[0]!;

  return (
    <div className="space-y-8">
      {/* Company HR Operations Header */}
      <div className="rounded-2xl border border-border bg-gradient-to-r from-card via-card to-blue-500/5 p-6 shadow-elevation-low">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="blue" className="px-2.5 py-0.5 text-xs font-semibold">
                HR Operations Console
              </Badge>
              <span className="text-xs text-muted-foreground">• {companyName} Tenant</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {companyName} Workforce Hub
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Managing <span className="font-semibold text-foreground">{company.employees} active employees</span>,{' '}
              <span className="font-semibold text-foreground">{company.departmentCount} departments</span>, and{' '}
              <span className="font-semibold text-foreground">{formatCurrency(company.monthlyPayroll)}</span> monthly payroll.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <CalendarDays className="h-4 w-4" /> Run Payroll
            </Button>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> Onboard Employee
            </Button>
          </div>
        </div>
      </div>

      {/* Company Admin KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Employees"
          value={company.employees}
          icon={Users}
          accent="series-1"
          delta={company.growthPct}
          deltaLabel="this quarter"
        />
        <KpiCard
          label="Present Today"
          value={`${Math.round(company.employees * (company.attendancePct / 100))}`}
          icon={UserCheck}
          accent="series-3"
          delta={company.attendancePct}
          deltaLabel={`${company.attendancePct}% attendance rate`}
        />
        <KpiCard
          label="Pending Approvals"
          value={PENDING_APPROVALS.length}
          icon={CalendarDays}
          accent="series-4"
          delta={-2}
          upIsGood={false}
          deltaLabel="requires HR action"
        />
        <KpiCard
          label="Monthly Disbursed Payroll"
          value={formatCurrency(company.monthlyPayroll)}
          icon={Wallet}
          accent="series-2"
          delta={4.2}
          deltaLabel="August 2026"
        />
      </div>

      {/* Analytics: Attendance Trend & Hiring Pipeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="14-Day Attendance Pattern"
            subtitle={`Daily attendance rate (% present) for ${companyName}`}
          >
            <LineTrendChart
              data={ATTENDANCE_TREND}
              seriesColor="hsl(var(--series-3))"
              formatValue={(v) => `${v.toFixed(1)}%`}
            />
          </ChartCard>
        </div>

        <ChartCard
          title="Recruitment Pipeline"
          subtitle={`Active candidates by hiring stage (${company.openPositions} open positions)`}
        >
          <HiringFunnelChart stages={HIRING_FUNNEL} />
        </ChartCard>
      </div>

      {/* HR Action Center: Approvals & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Pending Approvals Widget */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-foreground">Action Required: Leave & Payroll Approvals</h3>
              <p className="text-xs text-muted-foreground">
                Review and process pending employee leave requests and compensation updates.
              </p>
            </div>
            <Badge variant="warning" className="px-2.5 py-1 text-xs">
              {PENDING_APPROVALS.length} Pending
            </Badge>
          </div>
          <PendingApprovals items={PENDING_APPROVALS} />
        </div>

        {/* Company Activity Stream */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">Recent HR Activity</h3>
            <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground">
              View Log
            </Button>
          </div>
          <ActivityFeed items={RECENT_ACTIVITY.filter(a => a.company === companyName || a.company === 'Acme Corp')} />
        </div>
      </div>

      {/* Team Engagement & Onboarding */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">Recent Joins & Onboarding</h3>
            <span className="text-xs font-medium text-muted-foreground">This Month</span>
          </div>
          <NewHires hires={NEW_HIRES} />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">Birthdays & Anniversaries</h3>
            <span className="text-xs font-medium text-muted-foreground">Upcoming Days</span>
          </div>
          <UpcomingBirthdays birthdays={UPCOMING_BIRTHDAYS} />
        </div>
      </div>
    </div>
  );
}
