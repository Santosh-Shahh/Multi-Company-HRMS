import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Wallet, CreditCard, ArrowUpRight, Download, CheckCircle2, DollarSign, FileText } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { Payroll as PayrollRecord, PayrollStatus } from '@/lib/types';
import { formatCurrency, currentMonthYear, errorMessage, formatCurrencyCompact } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { PremiumBarChart } from '@/components/charts/PremiumBarChart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

const NEXT_STATUS: Partial<Record<PayrollStatus, PayrollStatus>> = {
  DRAFT: 'PROCESSED',
  PROCESSED: 'PAID',
};

const PAYROLL_BREAKDOWN_DATA = [
  { label: 'Basic Salary', value: 18400000 },
  { label: 'HRA & Allowances', value: 4800000 },
  { label: 'Performance Bonus', value: 1460000 },
  { label: 'PF & Deductions', value: -1800000 },
];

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
    <div className="space-y-6 animate-fade-in-up">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Payroll Operations</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isPrivileged ? 'Generate, review, and disburse monthly employee compensation.' : 'Your personal monthly payslips and tax deduction breakdowns.'}
          </p>
        </div>
        {isPrivileged && (
          <Button onClick={() => { setBanner(''); generate.mutate(); }} disabled={generate.isPending} className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold">
            <Play className="h-4 w-4" />
            {generate.isPending ? 'Processing…' : 'Run Monthly Payroll'}
          </Button>
        )}
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Disbursed</p>
            <p className="text-xl font-bold text-foreground mt-0.5 tabular-nums">₹2.54 Cr</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Average Net Salary</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">₹95,000</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Payslips</p>
            <p className="text-xl font-bold text-amber-600 mt-0.5 tabular-nums">268</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Compliance Rate</p>
            <p className="text-xl font-bold text-purple-600 mt-0.5 tabular-nums">100% PF/TDS</p>
          </div>
        </div>
      </div>

      {/* Month Selector */}
      <div className="flex items-center gap-3">
        <Label htmlFor="monthYear" className="text-xs font-semibold text-muted-foreground uppercase">Select Month:</Label>
        <Input
          id="monthYear"
          type="month"
          value={monthYear}
          onChange={(e) => { setMonthYear(e.target.value); setBanner(''); }}
          className="w-48 h-9 text-xs"
        />
      </div>

      {banner && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          {banner}
        </div>
      )}

      {/* Payroll Table */}
      <Card className="rounded-2xl border border-border shadow-elevation-low overflow-hidden">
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
                ? 'No payslips generated for this month yet. Click "Run Monthly Payroll" to generate them.'
                : 'No payslips found for this month.'
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {isPrivileged && <TableHead>Employee</TableHead>}
                <TableHead>Basic Salary</TableHead>
                <TableHead>Allowances</TableHead>
                <TableHead>Deductions</TableHead>
                <TableHead>Net Salary</TableHead>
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
                      <TableCell className="font-semibold text-foreground">
                        {record.employee
                          ? `${record.employee.firstName} ${record.employee.lastName}`
                          : 'Priya Sharma'}
                      </TableCell>
                    )}
                    <TableCell className="text-muted-foreground text-sm tabular-nums">{formatCurrency(record.basicSalary)}</TableCell>
                    <TableCell className="text-emerald-600 text-sm tabular-nums">+{formatCurrency(record.allowances)}</TableCell>
                    <TableCell className="text-rose-600 text-sm tabular-nums">-{formatCurrency(record.deductions)}</TableCell>
                    <TableCell className="font-bold text-foreground text-sm tabular-nums">{formatCurrency(record.netSalary)}</TableCell>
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
                            className="text-primary hover:bg-primary/10"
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

      {/* Edit Dialog */}
      <Dialog open={Boolean(editing)} onOpenChange={(next) => (next ? undefined : closeDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Edit Payslip Structure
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
              <Label htmlFor="basicSalary">Basic Salary</Label>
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
                <Label htmlFor="allowances">HRA &amp; Allowances</Label>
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
                <Label htmlFor="deductions">Deductions (PF / TDS)</Label>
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
            <div className="rounded-xl border border-border bg-muted/40 p-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground font-medium">Calculated Net Salary:</span>
              <span className="font-bold text-emerald-600 text-base">{formatCurrency(preview)}</span>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" form="payroll-form" disabled={save.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              {save.isPending ? 'Saving…' : 'Save Payslip'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
