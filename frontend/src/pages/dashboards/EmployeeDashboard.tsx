import { useState, useEffect } from 'react';
import {
  Clock, Calendar, FileText, Download, CheckCircle2,
  Play, Square, Coffee, Sparkles, Bell, Gift, ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChartCard } from '@/components/ChartCard';
import { LineTrendChart } from '@/components/charts/LineTrendChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { HolidayCalendar } from '@/components/widgets/HolidayCalendar';
import {
  MY_ATTENDANCE_TREND, MY_LEAVE_USAGE,
  MOCK_ANNOUNCEMENTS, MOCK_HOLIDAYS,
} from '@/lib/mockData';
import { useAuth } from '@/store/auth';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';

type ClockState = 'out' | 'in' | 'break';

const QUICK_ACTIONS = [
  { label: 'Apply Leave', icon: Calendar, color: 'bg-series-4/10 text-series-4', route: '/leaves' },
  { label: 'Download Payslip', icon: Download, color: 'bg-series-1/10 text-series-1', route: '/payslips' },
  { label: 'My Attendance', icon: Clock, color: 'bg-series-3/10 text-series-3', route: '/attendance' },
  { label: 'My Documents', icon: FileText, color: 'bg-series-7/10 text-series-7', route: '/documents' },
  { label: 'Upcoming Holidays', icon: Gift, color: 'bg-series-2/10 text-series-2', route: '/leaves' },
  { label: 'Company Updates', icon: Bell, color: 'bg-series-5/10 text-series-5', route: '/dashboard' },
];

/** Matches Priya Sharma's ₹1,45,000/mo base salary in MOCK_EMPLOYEES — this dashboard is her persona. */
const MY_MONTHLY_SALARY = 145000;

const RECENT_PAYSLIPS = [
  { month: 'July 2026', amount: MY_MONTHLY_SALARY, status: 'Credited', date: 'Jul 31' },
  { month: 'June 2026', amount: MY_MONTHLY_SALARY, status: 'Credited', date: 'Jun 30' },
  { month: 'May 2026', amount: MY_MONTHLY_SALARY - 3500, status: 'Credited', date: 'May 31' },
];

export function EmployeeDashboard() {
  const { user } = useAuth();
  const [clockState, setClockState] = useState<ClockState>('out');
  const [clockInTime, setClockInTime] = useState<Date | null>(null);
  const [hoursToday, setHoursToday] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const handleClockIn = () => {
    setClockState('in');
    setClockInTime(new Date());
  };
  const handleBreak = () => setClockState('break');
  const handleClockOut = () => {
    setClockState('out');
    if (clockInTime) {
      const hrs = (Date.now() - clockInTime.getTime()) / 3600000;
      setHoursToday(prev => prev + Math.max(0, hrs));
    }
    setClockInTime(null);
  };

  const firstName = user?.email ? user.email.split('@')[0] : 'Priya';
  const greeting = currentTime.getHours() < 12 ? 'Good morning' : currentTime.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8">

      {/* ── Personal Greeting Header ────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-emerald-500/5 p-6 shadow-elevation-low">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-lg font-bold text-primary shadow-elevation-low">
              {user?.email ? user.email.slice(0,2).toUpperCase() : 'PS'}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <Badge variant="emerald" className="text-[11px] font-bold tracking-wide px-2.5">
                  SELF-SERVICE PORTAL
                </Badge>
                <Sparkles className="h-3.5 w-3.5 text-series-4" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {greeting}, {firstName}! 👋
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Senior Software Engineer · Engineering · SwiftDesk ·
                <span className="ml-1 text-muted-foreground">Employee ID: EMP-4821</span>
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="text-2xl font-bold text-foreground tabular-nums">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="text-xs text-muted-foreground">
              {currentTime.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* ── Today Status Cards ──────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {/* Attendance Clock */}
        <div className="col-span-2 rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Today's Attendance</p>
              <p className="text-xs text-muted-foreground">
                {clockState === 'out' ? 'Not clocked in yet' :
                 clockState === 'in' ? `Clocked in · ${hoursToday.toFixed(1)}h logged` :
                 'On break'}
              </p>
            </div>
            <div className={cn(
              'h-3 w-3 rounded-full',
              clockState === 'in' ? 'bg-status-good animate-pulse' :
              clockState === 'break' ? 'bg-status-warning animate-pulse' :
              'bg-border'
            )} />
          </div>
          <div className="flex items-center gap-2">
            {clockState === 'out' ? (
              <Button onClick={handleClockIn} className="gap-2 flex-1" size="sm">
                <Play className="h-4 w-4" /> Clock In
              </Button>
            ) : clockState === 'in' ? (
              <>
                <Button onClick={handleBreak} variant="outline" size="sm" className="gap-1.5 flex-1">
                  <Coffee className="h-3.5 w-3.5" /> Break
                </Button>
                <Button onClick={handleClockOut} variant="destructive" size="sm" className="gap-1.5 flex-1">
                  <Square className="h-3.5 w-3.5" /> Clock Out
                </Button>
              </>
            ) : (
              <>
                <Button onClick={handleClockIn} variant="outline" size="sm" className="gap-1.5 flex-1">
                  <Play className="h-3.5 w-3.5" /> Resume
                </Button>
                <Button onClick={handleClockOut} variant="destructive" size="sm" className="gap-1.5 flex-1">
                  <Square className="h-3.5 w-3.5" /> Clock Out
                </Button>
              </>
            )}
          </div>
          {clockInTime && (
            <p className="mt-2 text-xs text-muted-foreground">
              Clocked in at {clockInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
          <div className="mt-3 flex items-end gap-1.5 border-t border-border pt-3">
            {(() => {
              const last5 = MY_ATTENDANCE_TREND.slice(-5);
              const min = Math.min(...last5.map((d) => d.value));
              const max = Math.max(...last5.map((d) => d.value));
              const span = max - min || 1;
              // Floor at 25% so even the lowest day still reads as a visible bar, not a sliver.
              return last5.map((day) => {
                const pct = 25 + ((day.value - min) / span) * 75;
                return (
                  <div key={day.label} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-10 w-full items-end overflow-hidden rounded-md bg-muted" title={`${day.value.toFixed(1)}h`}>
                      <div
                        className="w-full rounded-md bg-series-3 transition-all"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{day.label.split(' ')[1]}</span>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* Leave Balance */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low hover:-translate-y-0.5 hover:shadow-elevation-medium transition-all duration-200">
          <p className="text-sm font-medium text-muted-foreground">Annual Leave</p>
          <div className="mt-2 flex items-end gap-1">
            <span className="text-3xl font-bold text-foreground">24</span>
            <span className="mb-1 text-sm text-muted-foreground">/ 33 days</span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-series-3 transition-all" style={{ width: '72.7%' }} />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">9 used · 24 remaining</p>
        </div>

        {/* Next Salary */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low hover:-translate-y-0.5 hover:shadow-elevation-medium transition-all duration-200">
          <p className="text-sm font-medium text-muted-foreground">Next Salary</p>
          <div className="mt-2">
            <span className="text-3xl font-bold text-foreground">{formatCurrency(MY_MONTHLY_SALARY)}</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-status-good" />
            <span className="text-xs text-muted-foreground">Disbursed Aug 31, 2026</span>
          </div>
          <Badge variant="success" className="mt-2 text-[10px]">In 26 days</Badge>
        </div>
      </div>

      {/* ── Quick Actions ───────────────────────────────────────── */}
      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_ACTIONS.map(({ label, icon: Icon, color }) => (
            <button
              key={label}
              className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border bg-card p-4 text-center shadow-elevation-low transition-all duration-200 hover:-translate-y-1 hover:shadow-elevation-medium"
            >
              <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl transition-transform group-hover:scale-110', color)}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-medium text-foreground">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── My Analytics ───────────────────────────────────────── */}
      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">My Analytics</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ChartCard title="My Attendance — Last 14 Days" subtitle="Daily hours logged (target: 8h)">
              <LineTrendChart
                data={MY_ATTENDANCE_TREND}
                seriesColor="hsl(var(--series-3))"
                formatValue={(v) => `${v.toFixed(1)}h`}
              />
            </ChartCard>
          </div>
          <ChartCard title="Leave Usage" subtitle="Annual leave balance breakdown">
            <DonutChart
              data={MY_LEAVE_USAGE}
              centerLabel="24d"
              centerSubLabel="Remaining"
              size={160}
              thickness={32}
            />
          </ChartCard>
        </div>
      </div>

      {/* ── Info Feeds Row ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Recent Payslips */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Recent Payslips</h2>
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-muted-foreground">
              View All <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
          <div className="space-y-3">
            {RECENT_PAYSLIPS.map(p => (
              <div key={p.month} className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-series-1/10">
                  <FileText className="h-4 w-4 text-series-1" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{p.month}</p>
                  <p className="text-xs text-muted-foreground">{p.date}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold text-foreground tabular-nums">{formatCurrency(p.amount)}</span>
                  <Badge variant="success" className="text-[10px]">{p.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Company Announcements */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Company Announcements</h2>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="space-y-4">
            {MOCK_ANNOUNCEMENTS.map(a => (
              <div key={a.id} className={cn(
                'rounded-xl border p-3.5 transition-colors hover:bg-muted/40',
                a.urgent ? 'border-status-warning/40 bg-status-warning/5' : 'border-border bg-muted/20'
              )}>
                {a.urgent && (
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-status-warning animate-pulse" />
                    <span className="text-[10px] font-bold text-status-warning uppercase tracking-wide">Urgent</span>
                  </div>
                )}
                <p className="text-sm font-semibold text-foreground leading-snug">{a.title}</p>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{a.body}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">{a.category}</Badge>
                  <span className="text-[10px] text-muted-foreground">{a.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Holidays */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Upcoming Holidays</h2>
            <Badge variant="outline" className="text-[11px]">{MOCK_HOLIDAYS.length} remaining</Badge>
          </div>
          <HolidayCalendar holidays={MOCK_HOLIDAYS} />
        </div>

      </div>

    </div>
  );
}
