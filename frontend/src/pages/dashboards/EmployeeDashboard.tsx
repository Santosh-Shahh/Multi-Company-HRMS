import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LogIn, LogOut, Calendar, Wallet, FileText,
  Bell, Gift, TrendingUp,
} from 'lucide-react';
import { attendanceApi } from '@/lib/localDb';
import { useAuth } from '@/store/auth';
import { formatCurrency } from '@/lib/format';
import {
  MOCK_ANNOUNCEMENTS, MOCK_HOLIDAYS, MY_ATTENDANCE_TREND,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { ProgressRing } from '@/components/ProgressRing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AttendanceRecord {
  id: string;
  checkIn: string;
  checkOut?: string | null;
  date: string;
}

export function EmployeeDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [elapsed, setElapsed] = useState('00:00:00');
  const [error, setError] = useState('');

  const name = user?.email?.split('@')[0]?.split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ') ?? 'Team Member';
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const { data: today } = useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: async (): Promise<AttendanceRecord | null> => attendanceApi.today(user!.employeeId!),
    enabled: Boolean(user?.employeeId),
  });

  const hasCheckedIn = Boolean(today);
  const hasCheckedOut = Boolean(today?.checkOut);

  useEffect(() => {
    if (!hasCheckedIn || hasCheckedOut) return;
    const checkInTime = new Date(today!.checkIn).getTime();
    const tick = setInterval(() => {
      const diff = Date.now() - checkInTime;
      const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
      const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
      const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
      setElapsed(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(tick);
  }, [today, hasCheckedIn, hasCheckedOut]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['attendance'] });

  const punchIn = useMutation({
    mutationFn: async () => attendanceApi.checkIn(user!.employeeId!),
    onSuccess: invalidate,
    onError: () => setError('Check-in failed. Please try again.'),
  });

  const punchOut = useMutation({
    mutationFn: async () => attendanceApi.checkOut(user!.employeeId!),
    onSuccess: invalidate,
    onError: () => setError('Check-out failed. Please try again.'),
  });

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* ── Hero Greeting Banner ──────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-emerald-600 to-emerald-700 p-6 sm:p-8 text-white shadow-elevation-high">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-8 bottom-0 h-48 w-48 rounded-full bg-black/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl font-extrabold text-white backdrop-blur-sm border border-white/20 shadow-elevation-medium">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge className="bg-white/20 text-white border border-white/20 text-[10px] font-bold uppercase tracking-wider">
                  Employee Self-Service
                </Badge>
              </div>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                {greeting}, {name.split(' ')[0]}! 👋
              </h1>
              <p className="mt-1 text-sm text-white/80">
                {user?.companyName ?? 'SwiftDesk'} · Senior Software Engineer · August 7, 2026
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right">
              <p className="text-xs text-white/70 font-medium">Performance Score</p>
              <p className="text-3xl font-extrabold text-white tabular-nums">86.75%</p>
              <p className="text-xs text-emerald-200 font-semibold">↑ +2.08% vs last year</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick KPIs ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Annual Leave Left" value="10 days" icon={Calendar} accent="series-1" delta={0} deltaLabel="15 day balance" />
        <KpiCard label="Monthly Punctuality" value="98.5%" icon={TrendingUp} accent="series-3" delta={1.2} deltaLabel="vs last month" />
        <KpiCard label="Net Take-Home" value="₹1,25,150" icon={Wallet} accent="series-2" delta={3.5} deltaLabel="vs last month" />
        <KpiCard label="Pending Leave Req." value="1" icon={FileText} accent="series-7" delta={0} deltaLabel="awaiting approval" />
      </div>

      {/* ── Attendance Punch Card ─────────────────────────────────── */}
      <div className="rounded-3xl border border-border bg-card shadow-elevation-low overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">

          {/* Clock Panel */}
          <div className="flex flex-col items-center justify-center p-6 gap-3 sm:col-span-2">
            <div className="flex items-center gap-2 mb-1">
              <div className={cn(
                'h-2.5 w-2.5 rounded-full',
                hasCheckedIn && !hasCheckedOut ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30'
              )} />
              <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                {hasCheckedOut ? 'Shift Completed' : hasCheckedIn ? 'Currently Working' : 'Not Clocked In'}
              </span>
            </div>

            {/* Live Clock */}
            <div className="text-5xl font-extrabold tabular-nums tracking-tighter text-foreground sm:text-6xl">
              {hasCheckedIn && !hasCheckedOut ? elapsed : '—'}
            </div>

            {hasCheckedIn && (
              <p className="text-sm text-muted-foreground">
                Checked in at <strong className="text-foreground">{new Date(today!.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
                {hasCheckedOut && today?.checkOut && (
                  <> · Out at <strong className="text-foreground">{new Date(today.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></>
                )}
              </p>
            )}

            {error && <p className="text-xs text-destructive font-medium">{error}</p>}

            <div className="flex gap-3 mt-1">
              <Button
                className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-bold shadow-elevation-medium px-6 rounded-2xl"
                disabled={hasCheckedIn || punchIn.isPending}
                onClick={() => { setError(''); punchIn.mutate(); }}
              >
                <LogIn className="h-4 w-4" /> Clock In
              </Button>
              <Button
                variant="outline"
                className="gap-2 font-semibold px-6 rounded-2xl"
                disabled={!hasCheckedIn || hasCheckedOut || punchOut.isPending}
                onClick={() => { setError(''); punchOut.mutate(); }}
              >
                <LogOut className="h-4 w-4" /> Clock Out
              </Button>
            </div>
          </div>

          {/* Status Panel */}
          <div className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-foreground">Today's Status</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium">Work Day</span>
                <Badge variant="success">Thursday</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium">Shift Target</span>
                <span className="font-bold text-foreground">8.0 hrs</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium">Logged</span>
                <span className="font-bold text-foreground tabular-nums">
                  {hasCheckedIn && !hasCheckedOut ? elapsed : hasCheckedOut ? '8h 15m' : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium">Status</span>
                <Badge variant={hasCheckedOut ? 'success' : hasCheckedIn ? 'info' : 'warning'}>
                  {hasCheckedOut ? 'Day Complete' : hasCheckedIn ? 'Active' : 'Pending Check-in'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium">Overtime</span>
                <span className="font-bold text-purple-600">+1h 30m</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Leave Balance Rings + Trend Chart ────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">

        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 shadow-elevation-low">
          <h2 className="text-base font-bold text-foreground mb-4">My Leave Balances</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Annual', total: 15, used: 5, color: 'hsl(158 64% 38%)' },
              { label: 'Sick', total: 10, used: 2, color: 'hsl(213 72% 52%)' },
              { label: 'Casual', total: 8, used: 2, color: 'hsl(41 96% 54%)' },
              { label: 'Comp-Off', total: 4, used: 0, color: 'hsl(249 48% 58%)' },
            ].map((leave) => {
              const remaining = leave.total - leave.used;
              const pct = (remaining / leave.total) * 100;
              return (
                <div key={leave.label} className="flex flex-col items-center rounded-2xl border border-border bg-muted/20 p-4">
                  <ProgressRing value={pct} size={68} strokeWidth={6} color={leave.color} label={String(remaining)} sublabel="left" />
                  <p className="mt-2 text-xs font-bold text-foreground">{leave.label}</p>
                  <p className="text-[10px] text-muted-foreground">{leave.used}/{leave.total} used</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ChartCard title="My Daily Hours — Last 12 Days" subtitle="Logged working hours trend">
            <AreaTrendChart
              data={MY_ATTENDANCE_TREND}
              seriesColor="hsl(158 64% 38%)"
              formatValue={(v) => `${v.toFixed(1)}h`}
              referenceValue={8}
              referenceLabel="8h target"
              height={220}
            />
          </ChartCard>
        </div>
      </div>

      {/* ── Announcements + Payslips + Holidays ──────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        {/* Announcements */}
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-6 shadow-elevation-low">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" /> Company Announcements
            </h2>
            <Badge variant="amber" className="text-[10px]">
              1 Urgent
            </Badge>
          </div>
          <div className="space-y-3">
            {MOCK_ANNOUNCEMENTS.map((a) => (
              <div key={a.id} className={cn(
                'rounded-2xl border p-4 transition-all hover:shadow-elevation-low',
                a.urgent ? 'border-rose-500/20 bg-rose-500/5' : 'border-border bg-muted/20 hover:bg-muted/40'
              )}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {a.urgent && <Badge variant="rose" className="text-[10px] px-1.5">Urgent</Badge>}
                      <Badge variant="outline" className="text-[10px] px-1.5">{a.category}</Badge>
                    </div>
                    <p className="text-sm font-bold text-foreground leading-snug">{a.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">{a.body}</p>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground/70">{a.date}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5">

          {/* Upcoming Payslip */}
          <div className="rounded-3xl border border-border bg-card p-5 shadow-elevation-low">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <Wallet className="h-4 w-4 text-emerald-600" /> Latest Payslip
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Period</span><span className="font-bold">August 2026</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Gross</span><span className="font-bold">{formatCurrency(145000)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Deductions</span><span className="font-bold text-rose-600">-{formatCurrency(19850)}</span></div>
              <div className="flex justify-between pt-2 border-t border-border">
                <span className="font-bold text-foreground">Net Take-Home</span>
                <span className="font-extrabold text-emerald-600 text-sm">{formatCurrency(125150)}</span>
              </div>
            </div>
            <Button size="sm" variant="outline" className="w-full mt-3 text-xs font-semibold rounded-xl">
              Download Payslip PDF
            </Button>
          </div>

          {/* Upcoming Holidays */}
          <div className="rounded-3xl border border-border bg-card p-5 shadow-elevation-low">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <Gift className="h-4 w-4 text-purple-600" /> Upcoming Holidays
            </h3>
            <div className="space-y-2.5">
              {MOCK_HOLIDAYS.slice(0, 3).map((holiday) => (
                <div key={holiday.id} className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{holiday.name}</p>
                    <p className="text-[11px] text-muted-foreground">{holiday.date}</p>
                  </div>
                  <Badge variant={holiday.type === 'Public' ? 'emerald' : 'blue'} className="text-[10px] shrink-0 ml-2">
                    {holiday.daysAway === 0 ? 'Today' : `In ${holiday.daysAway}d`}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
