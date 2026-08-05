import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, Clock, CheckCircle2 } from 'lucide-react';
import { ATTENDANCE_TREND } from '@/lib/mockData';
import { LineTrendChart } from '@/components/charts/LineTrendChart';

export default function MyAttendance() {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
            Employee Portal
          </Badge>
          <span className="text-xs text-muted-foreground">• Personal Log</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Attendance & Timesheets
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your daily working hours, punch-in logs, and punctuality stats.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-border shadow-elevation-low">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">Monthly Punctuality</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98.5%</div>
            <p className="text-xs text-muted-foreground mt-1">21 Days On Time</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-elevation-low">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">Average Daily Hours</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8.3 hrs/day</div>
            <p className="text-xs text-muted-foreground mt-1">Standard: 8.0 hrs</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-elevation-low">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">Overtime Accumulated</CardTitle>
            <CalendarDays className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+6.5 hrs</div>
            <p className="text-xs text-muted-foreground mt-1">Eligible for comp-off</p>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
        <h3 className="mb-4 text-base font-semibold text-foreground">Recent Working Hours Trend</h3>
        <LineTrendChart data={ATTENDANCE_TREND} seriesColor="hsl(var(--series-3))" formatValue={(v) => `${v}%`} />
      </div>
    </div>
  );
}
