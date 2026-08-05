import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { LeaveRequest, LeaveStatus } from '@/lib/types';
import { formatDate, titleCase, errorMessage } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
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

  const isPrivileged = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';

  const { data: requests, isLoading, isError } = useQuery({
    queryKey: ['leaves', statusFilter],
    queryFn: async () =>
      (await api.get<LeaveRequest[]>('/leaves', {
        params: statusFilter ? { status: statusFilter } : {},
      })).data,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['leaves'] });

  const apply = useMutation({
    mutationFn: async () =>
      (await api.post('/leaves', {
        leaveType,
        startDate,
        endDate,
        reason: reason || null,
      })).data,
    onSuccess: () => {
      invalidate();
      closeDialog();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const decide = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      (await api.patch(`/leaves/${id}/decision`, { status })).data,
    onSuccess: invalidate,
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/leaves/${id}`)).data,
    onSuccess: invalidate,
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
    <div className="space-y-6">
      <PageHeader
        title="Leaves"
        description={isPrivileged ? 'Review and decide leave requests.' : 'Your leave requests.'}
        action={
          <Button onClick={() => { setError(''); setOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Apply for leave
          </Button>
        }
      />

      <div className="max-w-xs space-y-2">
        <Label htmlFor="status-filter">Filter by status</Label>
        <Select
          id="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as '' | LeaveStatus)}
        >
          <option value="">All</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </Select>
      </div>

      <Card>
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
                    <TableCell className="font-medium">
                      {request.employee
                        ? `${request.employee.firstName} ${request.employee.lastName}`
                        : '—'}
                    </TableCell>
                  )}
                  <TableCell className="text-muted-foreground">{titleCase(request.leaveType)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(request.startDate)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(request.endDate)}</TableCell>
                  <TableCell className="text-muted-foreground max-w-xs truncate">
                    {request.reason || '—'}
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
                        >
                          Approve
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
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
                        className="text-destructive"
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
            <DialogTitle>Apply for leave</DialogTitle>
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
              <Label htmlFor="leaveType">Type</Label>
              <Select
                id="leaveType"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
              >
                <option value="ANNUAL">Annual</option>
                <option value="SICK">Sick</option>
                <option value="CASUAL">Casual</option>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start date</Label>
                <Input
                  id="startDate"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End date</Label>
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
              <Label htmlFor="reason">Reason</Label>
              <Input
                id="reason"
                maxLength={500}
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
            <Button type="submit" form="leave-form" disabled={apply.isPending}>
              {apply.isPending ? 'Submitting…' : 'Submit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
