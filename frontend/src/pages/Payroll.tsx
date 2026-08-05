import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { Payroll as PayrollRecord, PayrollStatus } from '@/lib/types';
import { formatCurrency, currentMonthYear, errorMessage } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

/** Statuses advance forward only; PAID is terminal on the server too. */
const NEXT_STATUS: Partial<Record<PayrollStatus, PayrollStatus>> = {
  DRAFT: 'PROCESSED',
  PROCESSED: 'PAID',
};

export default function Payroll() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [monthYear, setMonthYear] = useState(currentMonthYear());
  const [editing, setEditing] = useState<PayrollRecord | null>(null);
  const [basicSalary, setBasicSalary] = useState('');
  const [allowances, setAllowances] = useState('');
  const [deductions, setDeductions] = useState('');
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  const isPrivileged = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';

  const { data: payrolls, isLoading, isError } = useQuery({
    queryKey: ['payroll', monthYear],
    queryFn: async () =>
      (await api.get<PayrollRecord[]>('/payroll', { params: { monthYear } })).data,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['payroll'] });

  const generate = useMutation({
    mutationFn: async () => (await api.post('/payroll/generate', { monthYear })).data,
    onSuccess: (data: { created: number; skipped: number }) => {
      invalidate();
      setBanner(`Generated ${data.created} payslip(s); ${data.skipped} already existed.`);
    },
    onError: (err) => setBanner(errorMessage(err)),
  });

  const save = useMutation({
    mutationFn: async () =>
      (await api.post('/payroll', {
        employeeId: editing!.employeeId,
        monthYear: editing!.monthYear,
        basicSalary: Number(basicSalary || 0),
        allowances: Number(allowances || 0),
        deductions: Number(deductions || 0),
      })).data,
    onSuccess: () => {
      invalidate();
      closeDialog();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const advance = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: PayrollStatus }) =>
      (await api.patch(`/payroll/${id}/status`, { status })).data,
    onSuccess: invalidate,
    onError: (err) => setBanner(errorMessage(err)),
  });

  const openEdit = (record: PayrollRecord) => {
    setEditing(record);
    setBasicSalary(record.basicSalary);
    setAllowances(record.allowances);
    setDeductions(record.deductions);
    setError('');
  };

  const closeDialog = () => {
    setEditing(null);
    setBasicSalary('');
    setAllowances('');
    setDeductions('');
    setError('');
  };

  const preview =
    Number(basicSalary || 0) + Number(allowances || 0) - Number(deductions || 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payroll"
        description={isPrivileged ? 'Process monthly payslips.' : 'Your payslips.'}
        action={
          isPrivileged ? (
            <Button onClick={() => { setBanner(''); generate.mutate(); }} disabled={generate.isPending}>
              <Play className="mr-2 h-4 w-4" />
              {generate.isPending ? 'Generating…' : 'Generate for month'}
            </Button>
          ) : undefined
        }
      />

      <div className="max-w-xs space-y-2">
        <Label htmlFor="monthYear">Month</Label>
        <Input
          id="monthYear"
          type="month"
          value={monthYear}
          onChange={(e) => { setMonthYear(e.target.value); setBanner(''); }}
        />
      </div>

      {banner && <p className="text-sm text-muted-foreground">{banner}</p>}

      <Card>
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load payroll." />
        ) : !payrolls?.length ? (
          <EmptyState
            message={
              isPrivileged
                ? 'No payslips for this month yet. Use "Generate for month" to create them.'
                : 'No payslips for this month.'
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {isPrivileged && <TableHead>Employee</TableHead>}
                <TableHead>Basic</TableHead>
                <TableHead>Allowances</TableHead>
                <TableHead>Deductions</TableHead>
                <TableHead>Net</TableHead>
                <TableHead>Status</TableHead>
                {isPrivileged && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {payrolls.map((record) => {
                const next = NEXT_STATUS[record.status];
                return (
                  <TableRow key={record.id}>
                    {isPrivileged && (
                      <TableCell className="font-medium">
                        {record.employee
                          ? `${record.employee.firstName} ${record.employee.lastName}`
                          : '—'}
                      </TableCell>
                    )}
                    <TableCell className="text-muted-foreground">{formatCurrency(record.basicSalary)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatCurrency(record.allowances)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatCurrency(record.deductions)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(record.netSalary)}</TableCell>
                    <TableCell><StatusBadge status={record.status} /></TableCell>
                    {isPrivileged && (
                      <TableCell className="text-right space-x-1">
                        {record.status !== 'PAID' && (
                          <Button variant="ghost" size="sm" onClick={() => openEdit(record)}>
                            Edit
                          </Button>
                        )}
                        {next && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={advance.isPending}
                            onClick={() => { setBanner(''); advance.mutate({ id: record.id, status: next }); }}
                          >
                            Mark {next.toLowerCase()}
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={Boolean(editing)} onOpenChange={(next) => (next ? undefined : closeDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Edit payslip
              {editing?.employee && ` — ${editing.employee.firstName} ${editing.employee.lastName}`}
            </DialogTitle>
          </DialogHeader>

          <form
            id="payroll-form"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              save.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="basicSalary">Basic salary</Label>
              <Input
                id="basicSalary"
                type="number"
                min="0"
                step="0.01"
                required
                value={basicSalary}
                onChange={(e) => setBasicSalary(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="allowances">Allowances</Label>
                <Input
                  id="allowances"
                  type="number"
                  min="0"
                  step="0.01"
                  value={allowances}
                  onChange={(e) => setAllowances(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deductions">Deductions</Label>
                <Input
                  id="deductions"
                  type="number"
                  min="0"
                  step="0.01"
                  value={deductions}
                  onChange={(e) => setDeductions(e.target.value)}
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Net salary: <span className="font-medium text-foreground">{formatCurrency(preview)}</span>
            </p>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" form="payroll-form" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
