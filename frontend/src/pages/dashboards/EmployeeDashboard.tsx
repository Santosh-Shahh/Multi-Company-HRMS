import { useState, useEffect } from 'react';
import {
  Clock, Calendar, FileText, Download, CheckCircle2, ArrowRight, Play, Square, Coffee, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/store/auth';
import { formatCurrency } from '@/lib/format';

export function EmployeeDashboard() {
  const { user } = useAuth();
  const [time, setTime] = useState(new Date());
  const [clockedIn, setClockedIn] = useState(true);
  const [onBreak, setOnBreak] = useState(false);
  const [clockInTime] = useState('09:14 AM');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-8">
      {/* Employee Greeting Banner */}
      <div className="rounded-2xl border border-border bg-gradient-to-r from-card via-card to-emerald-500/5 p-6 shadow-elevation-low">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
                Employee Self-Service Portal
              </Badge>
              <span className="text-xs text-muted-foreground">• Employee Code: EMP-042</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Hello, {user?.email?.split('@')[0] || 'John'} 👋
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Software Engineer</span> in{' '}
              <span className="font-semibold text-foreground">Engineering Department</span> at{' '}
              <span className="font-semibold text-foreground">{user?.companyName || 'Acme Corp'}</span>.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <FileText className="h-4 w-4" /> Download Latest Payslip
            </Button>
            <Button size="sm" className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
              <Calendar className="h-4 w-4" /> Apply for Leave
            </Button>
          </div>
        </div>
      </div>

      {/* Daily Time Clock & Punch Widget */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Interactive Clock Card */}
        <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-card to-emerald-500/5 p-6 shadow-elevation-low lg:col-span-2">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Clock className="h-4 w-4 text-emerald-500" />
                Live Work Clock • {time.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
              <div className="text-4xl font-extrabold tracking-tight text-foreground font-mono">
                {time.toLocaleTimeString()}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Badge variant={clockedIn ? 'emerald' : 'secondary'} className="px-3 py-1 text-xs">
                  {clockedIn ? (onBreak ? 'On Break' : `Clocked In at ${clockInTime}`) : 'Clocked Out'}
                </Badge>
                <span className="text-xs text-muted-foreground">Shift: 09:00 AM – 06:00 PM (8h 12m elapsed)</span>
              </div>
            </div>

            {/* Clock Controls */}
            <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
              {clockedIn ? (
                <>
                  <Button
                    onClick={() => setOnBreak(!onBreak)}
                    variant="outline"
                    className="gap-2 border-emerald-500/30 text-xs font-semibold"
                  >
                    <Coffee className="h-4 w-4 text-amber-500" />
                    {onBreak ? 'End Break' : 'Take Break'}
                  </Button>

                  <Button
                    onClick={() => { setClockedIn(false); setOnBreak(false); }}
                    variant="destructive"
                    className="gap-2 text-xs font-semibold"
                  >
                    <Square className="h-4 w-4" />
                    Punch Out
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => setClockedIn(true)}
                  className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Clock In Now
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Quick Leave Balance Summary */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Annual Leave Summary</h3>
              <Badge variant="outline" className="text-[11px]">2026 Allowance</Badge>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium">Casual Leave</span>
                  <span className="text-muted-foreground font-semibold">14 / 18 Available</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '77%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium">Sick Leave</span>
                  <span className="text-muted-foreground font-semibold">8 / 10 Available</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '80%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium">Annual / Paid Leave</span>
                  <span className="text-muted-foreground font-semibold">12 / 15 Available</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: '80%' }} />
                </div>
              </div>
            </div>
          </div>

          <Button variant="ghost" size="sm" className="mt-4 w-full justify-between text-xs text-primary">
            View full leave balance history <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Personal KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border shadow-elevation-low">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Punctuality Rate
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">98.5%</div>
            <p className="text-xs text-muted-foreground mt-1">0 Late Arrivals this month</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-elevation-low">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Hours Logged (Aug)
            </CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">144.5 hrs</div>
            <p className="text-xs text-muted-foreground mt-1">Target: 160 hrs (On Track)</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-elevation-low">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Next Payday
            </CardTitle>
            <FileText className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(6666.67)}</div>
            <p className="text-xs text-muted-foreground mt-1">Disbursing in 26 days (Aug 31)</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-elevation-low">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pending Requests
            </CardTitle>
            <Calendar className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">1 Leave Request</div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Annual Leave (Aug 20 - 22)</p>
          </CardContent>
        </Card>
      </div>

      {/* Employee Widgets: Payslips & Teammates */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Payslips Quick Download */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">My Payslips</h3>
            <Badge variant="outline" className="text-[11px]">Direct PDF</Badge>
          </div>
          <div className="space-y-3">
            {[
              { month: 'August 2026', amount: '$6,666.67', status: 'PROCESSED' },
              { month: 'July 2026', amount: '$6,666.67', status: 'PAID' },
              { month: 'June 2026', amount: '$6,666.67', status: 'PAID' },
            ].map((p, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
                <div>
                  <div className="text-sm font-semibold text-foreground">{p.month}</div>
                  <div className="text-xs text-muted-foreground">{p.amount} • {p.status}</div>
                </div>
                <Button size="sm" variant="ghost" className="h-8 gap-1 text-xs text-primary">
                  <Download className="h-3.5 w-3.5" /> PDF
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Teammates On Leave Today */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">Teammates On Leave Today</h3>
            <span className="text-xs text-muted-foreground">Engineering</span>
          </div>
          <div className="space-y-3">
            {[
              { name: 'Marcus Webb', role: 'Senior Frontend Dev', returnDate: 'Returns Aug 8' },
              { name: 'Amara Chukwu', role: 'QA Lead', returnDate: 'Returns Tomorrow' },
            ].map((t, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
                <Badge variant="secondary" className="text-[11px]">{t.returnDate}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Company Announcements Bulletin */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">Company Announcements</h3>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <div className="space-y-3">
            <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/5 space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>Health Benefits Update</span>
                <span>Yesterday</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Open enrollment for 2026 dental & medical insurance extensions begins next Monday.
              </p>
            </div>

            <div className="p-3 rounded-xl border border-purple-500/20 bg-purple-500/5 space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-purple-600 dark:text-purple-400">
                <span>Town Hall Next Thursday</span>
                <span>3 days ago</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Join our Q3 All-Hands meeting at 4:00 PM EST with executive leadership updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
