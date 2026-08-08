import { useState } from 'react';
import {
  Users, CalendarDays, FileText, Clock, Briefcase,
  Download, TrendingUp, CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/store/auth';
import {
  MOCK_COMPANIES, DEPARTMENT_HEALTH, ATTENDANCE_TREND,
  UPCOMING_INTERVIEWS,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { AttendanceHeatmap, type HeatmapDay } from '@/components/AttendanceHeatmap';
import { StatusBadge } from '@/components/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const HEATMAP_DAYS: HeatmapDay[] = Array.from({ length: 31 }, (_, i) => {
  const dayNum = i + 1;
  const dateStr = `2026-08-${String(dayNum).padStart(2, '0')}`;
  const isWeekend = dayNum % 7 === 2; // Sunday is the only weekly holiday
  if (isWeekend) return { date: dateStr, dayNum, status: 'weekend' };
  if (dayNum === 15) return { date: dateStr, dayNum, status: 'holiday' };
  if (dayNum === 5 || dayNum === 19) return { date: dateStr, dayNum, status: 'leave', hours: 0 };
  if (dayNum === 3 || dayNum === 12 || dayNum === 24) return { date: dateStr, dayNum, status: 'late', hours: 8.5, checkIn: '09:42 AM', checkOut: '06:15 PM' };
  if (dayNum === 21) return { date: dateStr, dayNum, status: 'absent' };
  return { date: dateStr, dayNum, status: 'present', hours: 8.8, checkIn: '09:02 AM', checkOut: '06:05 PM' };
});

const DEPT_DISTRIBUTION = DEPARTMENT_HEALTH.map((d) => ({
  label: d.name,
  value: d.headcount,
  color: d.color,
}));

const LEAVE_QUEUE = [
  { name: 'Ayesha Siddiqui', type: 'Annual Leave', dates: 'Aug 12–14 (3d)', dept: 'Engineering', urgency: 'high' },
  { name: 'Omar Hassan', type: 'Sick Leave', dates: 'Aug 9 (1d)', dept: 'Sales', urgency: 'medium' },
  { name: 'Isabelle Morin', type: 'Casual Leave', dates: 'Aug 18 (1d)', dept: 'Marketing', urgency: 'low' },
  { name: 'Wei Zhang', type: 'Annual Leave', dates: 'Aug 20–22 (3d)', dept: 'Engineering', urgency: 'low' },
  { name: 'Layla Al-Rashid', type: 'Emergency Leave', dates: 'Aug 8 (1d)', dept: 'Product', urgency: 'high' },
];

export function CompanyAdminDashboard() {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<Record<string, 'approved' | 'rejected'>>({});
  const company = MOCK_COMPANIES.find((c) => c.id === user?.companyId) ?? MOCK_COMPANIES[0]!;
  const companyName = user?.companyName ?? company.name;

  const onDecide = (name: string, decision: 'approved' | 'rejected') => {
    setApprovals((prev) => ({ ...prev, [name]: decision }));
  };

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* ── Command Banner ────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 p-6 sm:p-8 text-white shadow-elevation-high">
        <div className="pointer-events-none absolute -right-20 -top-12 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-12 bottom-0 h-48 w-48 rounded-full bg-black/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge className="mb-2 bg-white/20 text-white text-[10px] px-3 py-0.5 border border-white/20 font-bold uppercase tracking-wider">
              HR Command Center
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl text-white">
              {companyName} — People Operations
            </h1>
            <p className="mt-1.5 text-sm text-white/80">
              Real-time workforce metrics, approvals, attendance, and department health for today.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="ghost" size="sm" className="gap-2 text-white hover:bg-white/20 border border-white/20 font-semibold rounded-2xl">
              <Download className="h-4 w-4" /> HR Export
            </Button>
            <Button size="sm" className="gap-2 bg-white text-emerald-800 hover:bg-white/90 shadow-elevation-medium font-bold rounded-2xl">
              <TrendingUp className="h-4 w-4" /> View Analytics
            </Button>
          </div>
        </div>
      </div>

      {/* ── HR KPIs (4 prominent cards) ──────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Headcount"
          value={company.employees.toLocaleString()}
          icon={Users}
          accent="series-1"
          delta={company.growthPct}
          deltaLabel="this quarter"
        />
        <KpiCard
          label="Attendance Rate"
          value={`${company.attendancePct.toFixed(1)}%`}
          icon={CalendarDays}
          accent="series-3"
          delta={1.4}
          deltaLabel="vs last month"
        />
        <KpiCard
          label="Pending Approvals"
          value={LEAVE_QUEUE.filter(l => !approvals[l.name]).length}
          icon={FileText}
          accent="series-2"
          delta={-2}
          deltaLabel="vs last week"
          upIsGood={false}
        />
        <KpiCard
          label="Open Positions"
          value={company.openPositions}
          icon={Briefcase}
          accent="series-7"
          delta={5}
          deltaLabel="new this month"
        />
      </div>

      {/* ── Attendance Heatmap ──────────────────────────────────── */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-elevation-low">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-foreground">August 2026 — Attendance Calendar</h2>
            <p className="text-xs text-muted-foreground">Day-by-day workforce attendance pattern for {companyName}</p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        </div>
        <AttendanceHeatmap days={HEATMAP_DAYS} monthName="August 2026" />
      </div>

      {/* ── Charts Row ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="Attendance Trend — Last 14 Working Days"
            subtitle="Company-wide daily attendance percentage"
          >
            <AreaTrendChart
              data={ATTENDANCE_TREND}
              seriesColor="hsl(158 64% 38%)"
              formatValue={(v) => `${v.toFixed(1)}%`}
              referenceValue={95}
              referenceLabel="Target 95%"
              height={220}
            />
          </ChartCard>
        </div>

        <ChartCard title="Department Headcount" subtitle="Active employees by department">
          <DonutChart
            data={DEPT_DISTRIBUTION}
            centerLabel={String(company.employees)}
            centerSubLabel="Employees"
            size={160}
            thickness={26}
          />
        </ChartCard>
      </div>

      {/* ── Bottom: Leave Queue + Dept Health + Interviews ──────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* Leave Approval Queue */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">Leave Approval Queue</h2>
              <p className="text-xs text-muted-foreground">{LEAVE_QUEUE.filter(l => !approvals[l.name]).length} requests awaiting decision</p>
            </div>
            <Badge variant="amber" className="text-xs font-bold">{LEAVE_QUEUE.filter(l => !approvals[l.name]).length} Pending</Badge>
          </div>

          <div className="space-y-2.5">
            {LEAVE_QUEUE.map((req) => {
              const decision = approvals[req.name];
              return (
                <div
                  key={req.name}
                  className={cn(
                    'flex flex-col gap-2 rounded-2xl border p-3.5 transition-all duration-200',
                    decision ? 'bg-muted/30 border-border opacity-60' : 'border-border bg-card hover:bg-muted/20'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white',
                        req.urgency === 'high' ? 'bg-rose-500' : req.urgency === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                      )}>
                        {req.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">{req.name}</p>
                        <p className="text-[11px] text-muted-foreground">{req.type} · {req.dates}</p>
                      </div>
                    </div>
                    {decision ? (
                      <StatusBadge status={decision === 'approved' ? 'APPROVED' : 'REJECTED'} />
                    ) : (
                      <div className="flex gap-1.5 shrink-0">
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 px-3 rounded-xl"
                          onClick={() => onDecide(req.name, 'approved')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950 px-3 rounded-xl"
                          onClick={() => onDecide(req.name, 'rejected')}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Health */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">Department Health Snapshot</h2>
              <p className="text-xs text-muted-foreground">Headcount, attendance, and open vacancies by team</p>
            </div>
          </div>
          <div className="space-y-2">
            {DEPARTMENT_HEALTH.map((dept) => (
              <div key={dept.id} className="flex items-center gap-3 rounded-2xl border border-border p-3 hover:bg-muted/30 transition-colors">
                <div
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: dept.color }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{dept.name}</span>
                    <div className="flex items-center gap-3 shrink-0 text-xs">
                      <span className="font-bold text-foreground tabular-nums">{dept.headcount} staff</span>
                      <span className={cn(
                        'font-bold tabular-nums',
                        dept.attendancePct >= 96 ? 'text-emerald-600' : dept.attendancePct >= 94 ? 'text-amber-600' : 'text-rose-600'
                      )}>
                        {dept.attendancePct.toFixed(0)}%
                      </span>
                      {dept.openPositions > 0 && (
                        <Badge variant="rose" className="text-[10px] px-1.5 py-0">
                          {dept.openPositions} open
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${dept.attendancePct}%`, backgroundColor: dept.color }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Upcoming Interviews */}
          <div className="mt-4 pt-4 border-t border-border">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> Today's Interviews
            </h3>
            <div className="space-y-2">
              {(UPCOMING_INTERVIEWS ?? []).slice(0, 3).map((interview) => (
                <div key={interview.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-blue-500/10 flex items-center justify-center text-[10px] font-bold text-blue-600">
                      {interview.candidateInitials}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">{interview.candidateName}</p>
                      <p className="text-[11px] text-muted-foreground">{interview.role}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-primary">{interview.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
