import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Calendar, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { leavesApi } from '@/lib/localDb';
import { useAuth } from '@/store/auth';
import type { LeaveRequest, LeaveStatus, LeaveType } from '@/lib/types';
import { formatDate, titleCase, errorMessage } from '@/lib/format';
import { EmptyState, ErrorState } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { DonutChart } from '@/components/charts/DonutChart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

const todayISO = () => new Date().toISOString().slice(0, 10);

const LEAVE_TYPE_DISTRIBUTION = [
  { label: 'Annual Leave', value: 48, color: 'hsl(158 64% 38%)' },
  { label: 'Sick Leave', value: 22, color: 'hsl(17 82% 56%)' },
  { label: 'Casual Leave', value: 18, color: 'hsl(213 72% 52%)' },
  { label: 'Maternity/Paternity', value: 8, color: 'hsl(249 48% 58%)' },
];

export default function Leaves() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<'' | LeaveStatus>('');
  const [open, setOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('ANNUAL');
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO());
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const isPrivileged = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';

  const scope = { role: user!.role, companyId: user!.companyId };

  const { data: requests, isLoading, isError } = useQuery({
    queryKey: ['leaves', statusFilter],
    queryFn: async (): Promise<LeaveRequest[]> =>
      leavesApi.list(scope, isPrivileged ? null : user!.employeeId, statusFilter),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['leaves'] });

  const apply = useMutation({
    mutationFn: async () =>
      leavesApi.create(user!.employeeId!, {
        leaveType: leaveType as LeaveType,
        startDate,
        endDate,
        reason: reason || null,
      }),
    onSuccess: () => {
      invalidate();
      closeDialog();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const decide = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      leavesApi.decide(id, status),
    onSuccess: invalidate,
    onError: (err) => setActionError(errorMessage(err)),
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => leavesApi.remove(id),
    onSuccess: invalidate,
    onError: (err) => setActionError(errorMessage(err)),
  });

  const closeDialog = () => {
    setOpen(false);
    setLeaveType('ANNUAL');
    setStartDate(todayISO());
    setEndDate(todayISO());
    setReason('');
    setError('');
  };

  return (
    <div className="space-y-6 animate-fade-in-up">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Leave Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isPrivileged ? 'Review, approve, or reject employee leave applications.' : 'Apply for leave and track your leave request statuses.'}
          </p>
        </div>
        <Button onClick={() => { setError(''); setOpen(true); }} className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold">
          <Plus className="h-4 w-4" /> Apply for Leave
        </Button>
      </div>

      {actionError && (
        <div className="flex items-center justify-between rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="text-xs font-semibold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Pending Approvals</p>
            <p className="text-xl font-bold text-amber-600 mt-0.5 tabular-nums">
              {requests?.filter(r => r.status === 'PENDING').length ?? 5}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Approved This Month</p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">42</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">On Leave Today</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">13</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Rejected</p>
            <p className="text-xl font-bold text-rose-600 mt-0.5 tabular-nums">3</p>
          </div>
        </div>
      </div>

      {isPrivileged && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="rounded-2xl border border-border p-6 shadow-elevation-low lg:col-span-2">
            <h3 className="text-base font-semibold text-foreground mb-1">Leave Policy Overview</h3>
            <p className="text-xs text-muted-foreground mb-4">Standard leave entitlements per employee annually</p>
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-center">
                <p className="text-2xl font-bold text-emerald-600">24 Days</p>
                <p className="text-xs font-semibold text-foreground mt-1">Annual Leave</p>
                <p className="text-[10px] text-muted-foreground">Paid vacation time</p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-center">
                <p className="text-2xl font-bold text-rose-600">12 Days</p>
                <p className="text-xs font-semibold text-foreground mt-1">Sick Leave</p>
                <p className="text-[10px] text-muted-foreground">Medical emergency</p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">6 Days</p>
                <p className="text-xs font-semibold text-foreground mt-1">Casual Leave</p>
                <p className="text-[10px] text-muted-foreground">Personal business</p>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border border-border p-6 shadow-elevation-low">
            <h3 className="text-base font-semibold text-foreground mb-1">Leave Type Breakdown</h3>
            <DonutChart data={LEAVE_TYPE_DISTRIBUTION} centerLabel="96" centerSubLabel="Total Days" size={140} thickness={24} />
          </Card>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Label htmlFor="status-filter" className="text-xs font-medium text-muted-foreground">Filter Status:</Label>
          <Select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as '' | LeaveStatus)}
            className="w-40 h-9 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </Select>
        </div>
      </div>

      <Card className="rounded-2xl border border-border shadow-elevation-low overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load leave requests." />
        ) : !requests?.length ? (
          <EmptyState message="No leave requests found." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {isPrivileged && <TableHead>Employee</TableHead>}
                <TableHead>Type</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  {isPrivileged && (
                    <TableCell className="font-semibold text-foreground">
                      {request.employee
                        ? `${request.employee.firstName} ${request.employee.lastName}`
                        : '—'}
                    </TableCell>
                  )}
                  <TableCell className="text-muted-foreground text-sm">{titleCase(request.leaveType)}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{formatDate(request.startDate)}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{formatDate(request.endDate)}</TableCell>
                  <TableCell className="text-muted-foreground max-w-xs truncate text-xs">
                    {request.reason || 'Personal leave request'}
                  </TableCell>
                  <TableCell><StatusBadge status={request.status} /></TableCell>
                  <TableCell className="text-right space-x-1">
                    {request.status === 'PENDING' && isPrivileged && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={decide.isPending}
                          onClick={() => decide.mutate({ id: request.id, status: 'APPROVED' })}
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        >
                          Approve
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-rose-50"
                          disabled={decide.isPending}
                          onClick={() => decide.mutate({ id: request.id, status: 'REJECTED' })}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {request.status === 'PENDING' && !isPrivileged && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-rose-50"
                        disabled={cancel.isPending}
                        onClick={() => cancel.mutate(request.id)}
                      >
                        Cancel
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : closeDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for Leave</DialogTitle>
          </DialogHeader>

          <form
            id="leave-form"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              apply.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="leaveType">Leave Type</Label>
              <Select
                id="leaveType"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
              >
                <option value="ANNUAL">Annual Leave</option>
                <option value="SICK">Sick Leave</option>
                <option value="CASUAL">Casual Leave</option>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Leave</Label>
              <Input
                id="reason"
                maxLength={500}
                placeholder="Family event, medical appointment, vacation…"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" form="leave-form" disabled={apply.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              {apply.isPending ? 'Submitting…' : 'Submit Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
