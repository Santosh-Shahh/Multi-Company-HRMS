import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Network, Users, UserCheck, Trash2, Edit3 } from 'lucide-react';
import { departmentsApi, employeesApi } from '@/lib/localDb';
import { useAuth } from '@/store/auth';
import type { Department, Employee } from '@/lib/types';
import { errorMessage } from '@/lib/format';
import { EmptyState, ErrorState } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

export default function Departments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [name, setName] = useState('');
  const [managerId, setManagerId] = useState('');
  const [error, setError] = useState('');

  const canManage = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';
  const canDelete = user?.role === 'COMPANY_ADMIN';

  const scope = { role: user!.role, companyId: user!.companyId };

  const { data: departments, isLoading, isError } = useQuery({
    queryKey: ['departments'],
    queryFn: async (): Promise<Department[]> => departmentsApi.list(scope),
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async (): Promise<Employee[]> => employeesApi.list(scope),
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { name, managerId: managerId || null };
      if (editing) return departmentsApi.update(editing.id, payload);
      return departmentsApi.create(scope, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      closeDialog();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => departmentsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['departments'] }),
  });

  const openCreate = () => {
    setEditing(null);
    setName('');
    setManagerId('');
    setError('');
    setOpen(true);
  };

  const openEdit = (department: Department) => {
    setEditing(department);
    setName(department.name);
    setManagerId(department.managerId ?? '');
    setError('');
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setEditing(null);
    setName('');
    setManagerId('');
    setError('');
  };

  return (
    <div className="space-y-6 animate-fade-in-up">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Department Structure</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organizational units, headcounts, assigned department leads, and structural alignment.
          </p>
        </div>
        {canManage && (
          <Button onClick={openCreate} className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold">
            <Plus className="h-4 w-4" /> Add Department
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Departments</p>
            <p className="text-xl font-bold text-foreground mt-0.5 tabular-nums">{departments?.length ?? 9}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Workforce</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">
              {departments?.reduce((sum, d) => sum + (d._count?.employees ?? 0), 0) ?? '—'} Employees
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Assigned Leads</p>
            <p className="text-xl font-bold text-amber-600 mt-0.5 tabular-nums">
              {departments?.filter(d => d.managerId).length ?? 7} Leads
            </p>
          </div>
        </div>
      </div>

      <Card className="rounded-2xl border border-border shadow-elevation-low overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load departments." />
        ) : !departments?.length ? (
          <EmptyState message="No departments created yet." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department Name</TableHead>
                <TableHead>Department Lead / Manager</TableHead>
                <TableHead>Headcount</TableHead>
                {canManage && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((department) => (
                <TableRow key={department.id}>
                  <TableCell className="font-bold text-foreground text-sm flex items-center gap-2.5 py-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Network className="h-4 w-4" />
                    </div>
                    {department.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {department.manager ? (
                      <span className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
                          {department.manager.firstName.slice(0,1)}{department.manager.lastName.slice(0,1)}
                        </span>
                        <span className="font-semibold text-foreground">{department.manager.firstName} {department.manager.lastName}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground italic">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs font-semibold px-2.5">
                      {department._count?.employees ?? 0} Employees
                    </Badge>
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(department)}>
                        <Edit3 className="h-3.5 w-3.5 mr-1" /> Edit
                      </Button>
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-rose-50"
                          disabled={remove.isPending}
                          onClick={() => {
                            if (confirm(`Delete "${department.name}"? Employees will be unassigned.`)) {
                              remove.mutate(department.id);
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : closeDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Department Details' : 'Create New Department'}</DialogTitle>
          </DialogHeader>

          <form
            id="department-form"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              save.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="dept-name">Department Name</Label>
              <Input
                id="dept-name"
                required
                placeholder="Platform Engineering, Growth Marketing…"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept-manager">Department Manager / Lead</Label>
              <Select
                id="dept-manager"
                value={managerId}
                onChange={(e) => setManagerId(e.target.value)}
              >
                <option value="">No Lead Assigned</option>
                {employees?.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.firstName} {employee.lastName} ({employee.empCode})
                  </option>
                ))}
              </Select>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" form="department-form" disabled={save.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              {save.isPending ? 'Saving…' : 'Save Department'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
