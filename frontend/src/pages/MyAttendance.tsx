import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { CalendarDays, Clock, CheckCircle2 } from 'lucide-react';
import { MY_ATTENDANCE_TREND } from '@/lib/mockData';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { AttendanceHeatmap, type HeatmapDay } from '@/components/AttendanceHeatmap';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

const DEMO_HEATMAP_DAYS: HeatmapDay[] = Array.from({ length: 31 }, (_, i) => {
  const dayNum = i + 1;
  const dateStr = `2026-08-${String(dayNum).padStart(2, '0')}`;
  const isWeekend = dayNum % 7 === 2; // Sunday is the only weekly holiday
  if (isWeekend) return { date: dateStr, dayNum, status: 'weekend' };
  if (dayNum === 15) return { date: dateStr, dayNum, status: 'holiday' };
  if (dayNum === 5 || dayNum === 19) return { date: dateStr, dayNum, status: 'leave', hours: 0 };
  if (dayNum === 3 || dayNum === 12) return { date: dateStr, dayNum, status: 'late', hours: 8.5, checkIn: '09:42 AM', checkOut: '06:15 PM' };
  return { date: dateStr, dayNum, status: 'present', hours: 8.8, checkIn: '09:02 AM', checkOut: '06:05 PM' };
});

export default function MyAttendance() {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Personal Log</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Attendance &amp; Timesheets
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your daily working hours, punch-in logs, and monthly punctuality stats.
          </p>
        </div>
        <Button variant="outline" className="gap-2 self-start sm:self-auto">
          <Download className="h-4 w-4" /> Download Timesheet
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Monthly Punctuality</p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">98.5%</p>
            <p className="text-[10px] text-muted-foreground">21 Days On Time</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Average Daily Hours</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">8.4 hrs/day</p>
            <p className="text-[10px] text-muted-foreground">Standard target: 8.0 hrs</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Overtime Accumulated</p>
            <p className="text-xl font-bold text-purple-600 mt-0.5 tabular-nums">+6.5 hrs</p>
            <p className="text-[10px] text-muted-foreground">Eligible for comp-off</p>
          </div>
        </div>
      </div>

      <Card className="rounded-2xl border border-border p-6 shadow-elevation-low">
        <h2 className="text-base font-semibold text-foreground mb-4">My Monthly Attendance Heatmap</h2>
        <AttendanceHeatmap days={DEMO_HEATMAP_DAYS} monthName="August 2026" />
      </Card>

      <Card className="rounded-2xl border border-border p-6 shadow-elevation-low">
        <h3 className="mb-4 text-base font-semibold text-foreground">Recent Logged Working Hours</h3>
        <AreaTrendChart data={MY_ATTENDANCE_TREND} seriesColor="hsl(158 64% 38%)" formatValue={(v) => `${v.toFixed(1)}h`} height={200} />
      </Card>
    </div>
  );
}
