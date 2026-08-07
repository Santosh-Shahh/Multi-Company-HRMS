import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LogIn, LogOut, Calendar, Clock, CheckCircle2, AlertTriangle, UserX, Download } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { Attendance as AttendanceRecord } from '@/lib/types';
import { formatDate, formatTime, errorMessage } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { AttendanceHeatmap, type HeatmapDay } from '@/components/AttendanceHeatmap';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

const monthStart = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
};
const todayISO = () => new Date().toISOString().slice(0, 10);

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

export default function Attendance() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [from, setFrom] = useState(monthStart());
  const [to, setTo] = useState(todayISO());
  const [error, setError] = useState('');

  const isPrivileged = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';

  const { data: today } = useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: async () => (await api.get<AttendanceRecord | null>('/attendance/me/today')).data,
  });

  const { data: records, isLoading, isError } = useQuery({
    queryKey: ['attendance', from, to],
    queryFn: async () =>
      (await api.get<AttendanceRecord[]>('/attendance', { params: { from, to } })).data,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['attendance'] });
  };

  const punchIn = useMutation({
    mutationFn: async () => (await api.post('/attendance/check-in')).data,
    onSuccess: invalidate,
    onError: (err) => setError(errorMessage(err)),
  });

  const punchOut = useMutation({
    mutationFn: async () => (await api.post('/attendance/check-out')).data,
    onSuccess: invalidate,
    onError: (err) => setError(errorMessage(err)),
  });

  const hasCheckedIn = Boolean(today);
  const hasCheckedOut = Boolean(today?.checkOut);

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Attendance Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isPrivileged ? 'Track company-wide employee attendance, check-in times, and late arrivals.' : 'Your personal attendance records and check-in history.'}
          </p>
        </div>
        <Button variant="outline" className="gap-2 self-start sm:self-auto">
          <Download className="h-4 w-4" /> Export CSV Report
        </Button>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Present Today</p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">96.8%</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Late Arrivals</p>
            <p className="text-xl font-bold text-amber-600 mt-0.5 tabular-nums">8 employees</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">On Approved Leave</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">13 employees</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
            <UserX className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Unexcused Absences</p>
            <p className="text-xl font-bold text-rose-600 mt-0.5 tabular-nums">2 employees</p>
          </div>
        </div>
      </div>

      {/* Today Punch Card */}
      <Card className="rounded-2xl border border-border shadow-elevation-low overflow-hidden">
        <CardHeader className="bg-muted/30 pb-3 border-b border-border">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" /> Today's Attendance Check-in
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            {hasCheckedIn ? (
              <span>
                Checked in at <strong className="text-foreground">{formatTime(today!.checkIn)}</strong>
                {hasCheckedOut && (
                  <> · Checked out at <strong className="text-foreground">{formatTime(today!.checkOut)}</strong></>
                )}
              </span>
            ) : (
              <span>You have not clocked in for today's shift yet.</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => { setError(''); punchIn.mutate(); }}
              disabled={hasCheckedIn || punchIn.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 font-semibold"
            >
              <LogIn className="mr-2 h-4 w-4" /> Clock In
            </Button>
            <Button
              variant="outline"
              onClick={() => { setError(''); punchOut.mutate(); }}
              disabled={!hasCheckedIn || hasCheckedOut || punchOut.isPending}
            >
              <LogOut className="mr-2 h-4 w-4" /> Clock Out
            </Button>
          </div>
          {error && <p className="w-full text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      {/* Attendance Heatmap */}
      <Card className="rounded-2xl border border-border p-6 shadow-elevation-low">
        <h2 className="text-base font-semibold text-foreground mb-4">Monthly Attendance Heatmap</h2>
        <AttendanceHeatmap days={DEMO_HEATMAP_DAYS} monthName="August 2026" />
      </Card>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="space-y-1">
          <Label htmlFor="from" className="text-xs">From Date</Label>
          <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="to" className="text-xs">To Date</Label>
          <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9" />
        </div>
      </div>

      {/* Records Table */}
      <Card className="rounded-2xl border border-border shadow-elevation-low overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load attendance records." />
        ) : !records?.length ? (
          <EmptyState message="No attendance records in selected date range." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                {isPrivileged && <TableHead>Employee</TableHead>}
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-semibold text-foreground">{formatDate(record.date)}</TableCell>
                  {isPrivileged && (
                    <TableCell className="text-muted-foreground">
                      {record.employee
                        ? `${record.employee.firstName} ${record.employee.lastName}`
                        : '—'}
                    </TableCell>
                  )}
                  <TableCell className="text-muted-foreground">{formatTime(record.checkIn)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatTime(record.checkOut)}</TableCell>
                  <TableCell><StatusBadge status={record.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

    </div>
  );
}
