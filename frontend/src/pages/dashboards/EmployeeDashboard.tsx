import { useState, useEffect } from 'react';
import {
  Clock, Calendar, FileText, Download, CheckCircle2,
  Play, Square, Coffee, Sparkles, Bell, Gift, ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChartCard } from '@/components/ChartCard';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { ProgressRing } from '@/components/ProgressRing';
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
  { label: 'Apply Leave', icon: Calendar, color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  { label: 'Download Payslip', icon: Download, color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  { label: 'My Attendance', icon: Clock, color: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  { label: 'My Documents', icon: FileText, color: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
  { label: 'Holidays', icon: Gift, color: 'bg-pink-500/10 text-pink-600 border-pink-500/20' },
  { label: 'Announcements', icon: Bell, color: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20' },
];

const MY_MONTHLY_SALARY = 145000;

const RECENT_PAYSLIPS = [
  { month: 'July 2026', amount: MY_MONTHLY_SALARY, status: 'Paid', date: 'Jul 31, 2026' },
  { month: 'June 2026', amount: MY_MONTHLY_SALARY, status: 'Paid', date: 'Jun 30, 2026' },
  { month: 'May 2026', amount: MY_MONTHLY_SALARY - 3500, status: 'Paid', date: 'May 31, 2026' },
];

export function EmployeeDashboard() {
  const { user } = useAuth();
  const [clockState, setClockState] = useState<ClockState>('out');
  const [clockInTime, setClockInTime] = useState<Date | null>(null);
  const [hoursToday, setHoursToday] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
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
    <div className="space-y-6 animate-fade-in-up">

      {/* ── Greeting Header ─────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-primary p-6 text-white shadow-elevation-high">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold text-white shadow-elevation-low backdrop-blur-md border border-white/20">
              {user?.email ? user.email.slice(0, 2).toUpperCase() : 'PS'}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest">
                  Employee Self-Service
                </span>
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              </div>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl capitalize">
                {greeting}, {firstName}! 👋
              </h1>
              <p className="mt-0.5 text-xs text-white/80">
                Senior Software Engineer · Engineering · {user?.companyName ?? 'SwiftDesk'} · EMP-4821
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start sm:items-end shrink-0">
            <span className="text-2xl font-bold tabular-nums">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <span className="text-xs text-white/80">
              {currentTime.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* ── Clock & Status Row ──────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 sm:grid-cols-2">

        {/* Attendance Clock Card */}
        <div className="col-span-1 lg:col-span-2 rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-semibold text-foreground">Attendance Clock</p>
                <p className="text-xs text-muted-foreground">
                  {clockState === 'out' ? 'Not checked in today' :
                   clockState === 'in' ? `Working · ${hoursToday.toFixed(1)}h logged` : 'On break'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  clockState === 'in' ? 'bg-emerald-500 animate-pulse' :
                  clockState === 'break' ? 'bg-amber-500 animate-pulse' : 'bg-muted-foreground/30'
                )} />
                <span className="text-xs font-semibold uppercase text-muted-foreground">
                  {clockState === 'in' ? 'Active' : clockState === 'break' ? 'Break' : 'Offline'}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              {clockState === 'out' ? (
                <Button onClick={handleClockIn} className="gap-2 flex-1 bg-emerald-600 hover:bg-emerald-700 font-semibold" size="sm">
                  <Play className="h-4 w-4" /> Clock In Now
                </Button>
              ) : clockState === 'in' ? (
                <>
                  <Button onClick={handleBreak} variant="outline" size="sm" className="gap-1.5 flex-1 border-amber-300 text-amber-700 hover:bg-amber-50">
                    <Coffee className="h-3.5 w-3.5" /> Take Break
                  </Button>
                  <Button onClick={handleClockOut} variant="destructive" size="sm" className="gap-1.5 flex-1">
                    <Square className="h-3.5 w-3.5" /> Clock Out
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={handleClockIn} variant="outline" size="sm" className="gap-1.5 flex-1 border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                    <Play className="h-3.5 w-3.5" /> Resume Work
                  </Button>
                  <Button onClick={handleClockOut} variant="destructive" size="sm" className="gap-1.5 flex-1">
                    <Square className="h-3.5 w-3.5" /> Clock Out
                  </Button>
                </>
              )}
            </div>
            {clockInTime && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                Clocked in at <span className="font-semibold text-foreground">{clockInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </p>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
            <span>Shift: <strong className="text-foreground">09:00 AM - 06:00 PM</strong></span>
            <span>Target: <strong className="text-foreground">8.0 hrs/day</strong></span>
          </div>
        </div>

        {/* Leave Balance Ring */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Annual Leave</p>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-foreground">24</span>
              <span className="text-xs text-muted-foreground">/ 33 days</span>
            </div>
            <p className="mt-1 text-xs text-emerald-600 font-medium">9 used · 24 remaining</p>
          </div>
          <ProgressRing
            value={72.7}
            size={68}
            strokeWidth={7}
            color="hsl(158 64% 38%)"
            label="73%"
          />
        </div>

        {/* Salary Card */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Net Monthly Salary</p>
            <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
              {formatCurrency(MY_MONTHLY_SALARY)}
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-xs text-muted-foreground">Next payout: <strong className="text-foreground">Aug 31</strong></span>
            </div>
          </div>
          <Badge variant="success" className="mt-3 text-[10px] self-start px-2 py-0.5">In 24 days</Badge>
        </div>

      </div>

      {/* ── Quick Actions ───────────────────────────────────────── */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-foreground">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_ACTIONS.map(({ label, icon: Icon, color }) => (
            <button
              key={label}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center shadow-elevation-low transition-all duration-200 hover:-translate-y-1 hover:shadow-elevation-medium hover:border-primary/40"
            >
              <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl border transition-transform group-hover:scale-110', color)}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-medium text-foreground">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── My Analytics ───────────────────────────────────────── */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-foreground">My Attendance &amp; Leave Usage</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ChartCard title="My Hours Logged — Trailing 14 Days" subtitle="Daily working hours vs target (8h/day)">
              <AreaTrendChart
                data={MY_ATTENDANCE_TREND}
                seriesColor="hsl(158 64% 38%)"
                formatValue={(v) => `${v.toFixed(1)}h`}
                height={200}
              />
            </ChartCard>
          </div>

          <ChartCard title="Leave Usage Breakdown" subtitle="Annual leave entitlement summary">
            <DonutChart
              data={MY_LEAVE_USAGE}
              centerLabel="24d"
              centerSubLabel="Remaining"
              size={160}
              thickness={30}
            />
          </ChartCard>
        </div>
      </div>

      {/* ── Info Feeds Row ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        {/* Recent Payslips */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Recent Payslips</h2>
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-primary">
              View All <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
          <div className="space-y-3">
            {RECENT_PAYSLIPS.map(p => (
              <div key={p.month} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/30 transition-colors">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">{p.month}</p>
                  <p className="text-xs text-muted-foreground">{p.date}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-bold text-foreground tabular-nums">{formatCurrency(p.amount)}</span>
                  <Badge variant="success" className="text-[10px] px-1.5">{p.status}</Badge>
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
          <div className="space-y-3">
            {MOCK_ANNOUNCEMENTS.slice(0, 3).map(a => (
              <div key={a.id} className={cn(
                'rounded-xl border p-3.5 transition-colors',
                a.urgent ? 'border-amber-300 bg-amber-50/50' : 'border-border bg-muted/20'
              )}>
                {a.urgent && (
                  <div className="mb-1 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Urgent</span>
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
            <Badge variant="outline" className="text-xs">{MOCK_HOLIDAYS.length} remaining</Badge>
          </div>
          <HolidayCalendar holidays={MOCK_HOLIDAYS} />
        </div>

      </div>

    </div>
  );
}
