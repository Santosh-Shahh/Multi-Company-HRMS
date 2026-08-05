import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LogIn, LogOut } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { Attendance as AttendanceRecord } from '@/lib/types';
import { formatDate, formatTime, errorMessage } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

/** Default range: the current month to date. */
const monthStart = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
};
const todayISO = () => new Date().toISOString().slice(0, 10);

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
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        description={isPrivileged ? 'Company-wide attendance records.' : 'Your attendance history.'}
      />

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Today</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <div className="text-sm text-muted-foreground">
            {hasCheckedIn ? (
              <>
                Checked in at <span className="font-medium text-foreground">{formatTime(today!.checkIn)}</span>
                {hasCheckedOut && (
                  <> · Checked out at <span className="font-medium text-foreground">{formatTime(today!.checkOut)}</span></>
                )}
              </>
            ) : (
              'You have not checked in today.'
            )}
          </div>
          <div className="flex gap-2 ml-auto">
            <Button
              onClick={() => { setError(''); punchIn.mutate(); }}
              disabled={hasCheckedIn || punchIn.isPending}
            >
              <LogIn className="mr-2 h-4 w-4" />
              Check in
            </Button>
            <Button
              variant="outline"
              onClick={() => { setError(''); punchOut.mutate(); }}
              disabled={!hasCheckedIn || hasCheckedOut || punchOut.isPending}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Check out
            </Button>
          </div>
          {error && <p className="w-full text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-2">
          <Label htmlFor="from">From</Label>
          <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="to">To</Label>
          <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      <Card>
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load attendance records." />
        ) : !records?.length ? (
          <EmptyState message="No attendance records in this range." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                {isPrivileged && <TableHead>Employee</TableHead>}
                <TableHead>Check in</TableHead>
                <TableHead>Check out</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{formatDate(record.date)}</TableCell>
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
