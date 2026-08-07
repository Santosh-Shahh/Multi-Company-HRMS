import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, LayoutGrid, List, Mail, Phone, MapPin, Building2, UserCheck, Shield, MoreHorizontal } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { Employee, Department } from '@/lib/types';
import { MOCK_EMPLOYEES } from '@/lib/mockData';
import { formatDate, formatCurrency, errorMessage } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

interface EmployeeForm {
  email: string;
  password: string;
  role: string;
  firstName: string;
  lastName: string;
  empCode: string;
  departmentId: string;
  designation: string;
  dateOfJoining: string;
  salary: string;
  isActive: boolean;
}

const EMPTY_FORM: EmployeeForm = {
  email: '', password: '', role: 'EMPLOYEE', firstName: '', lastName: '',
  empCode: '', departmentId: '', designation: '', dateOfJoining: '', salary: '',
  isActive: true,
};

export default function Directory() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeForm>(EMPTY_FORM);
  const [error, setError] = useState('');

  const canManage = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';

  const { data: realEmployees, isLoading, isError } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => (await api.get<Employee[]>('/employees')).data,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => (await api.get<Department[]>('/departments')).data,
  });

  // Use API employees if available, else fallback to rich MOCK_EMPLOYEES
  const employeesList = useMemo(() => {
    if (realEmployees && realEmployees.length > 0) return realEmployees;
    return MOCK_EMPLOYEES.map((m) => ({
      id: m.id,
      companyId: 'swiftdesk',
      userId: m.id,
      firstName: m.name.split(' ')[0]!,
      lastName: m.name.split(' ')[1] ?? '',
      empCode: `EMP-${m.id.replace('e', '00')}`,
      departmentId: 'd1',
      designation: m.role,
      dateOfJoining: m.joinDate,
      salary: m.salary,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
      user: { id: m.id, email: m.email, role: 'EMPLOYEE' as const, isActive: m.status === 'ACTIVE', companyId: 'swiftdesk' },
      department: { id: 'd1', name: m.department, companyId: 'swiftdesk', managerId: null, createdAt: '', updatedAt: '' },
    }));
  }, [realEmployees]);

  const save = useMutation({
    mutationFn: async (values: EmployeeForm) => {
      const base = {
        firstName: values.firstName,
        lastName: values.lastName,
        empCode: values.empCode,
        departmentId: values.departmentId || null,
        designation: values.designation || null,
        dateOfJoining: values.dateOfJoining || null,
        salary: values.salary ? Number(values.salary) : 0,
      };
      if (editing) {
        return (await api.put(`/employees/${editing.id}`, { ...base, isActive: values.isActive })).data;
      }
      return (await api.post('/employees', {
        ...base,
        email: values.email,
        password: values.password,
        role: values.role,
      })).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      closeDialog();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return employeesList;
    return employeesList.filter((e) =>
      `${e.firstName} ${e.lastName} ${e.empCode} ${e.user.email} ${e.designation ?? ''}`
        .toLowerCase()
        .includes(term)
    );
  }, [employeesList, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setOpen(true);
  };

  const openEdit = (employee: Employee) => {
    setEditing(employee);
    setForm({
      ...EMPTY_FORM,
      firstName: employee.firstName,
      lastName: employee.lastName,
      empCode: employee.empCode,
      departmentId: employee.departmentId ?? '',
      designation: employee.designation ?? '',
      dateOfJoining: employee.dateOfJoining ? employee.dateOfJoining.slice(0, 10) : '',
      salary: employee.salary ?? '',
      isActive: employee.user.isActive,
    });
    setError('');
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Employee Directory</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete list of team members, designations, departments, and employment status.
          </p>
        </div>
        {canManage && (
          <Button onClick={openCreate} className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold">
            <Plus className="h-4 w-4" /> Add Employee
          </Button>
        )}
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low">
          <p className="text-xs text-muted-foreground">Total Directory</p>
          <p className="text-xl font-bold text-foreground mt-0.5 tabular-nums">{employeesList.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low">
          <p className="text-xs text-muted-foreground">Active Employees</p>
          <p className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">
            {employeesList.filter(e => e.user.isActive).length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low">
          <p className="text-xs text-muted-foreground">Departments</p>
          <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">
            {new Set(employeesList.map(e => e.department?.name)).size}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low">
          <p className="text-xs text-muted-foreground">Onboarding</p>
          <p className="text-xl font-bold text-amber-600 mt-0.5 tabular-nums">4</p>
        </div>
      </div>

      {/* Toolbar: Search + View Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, code, role, or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-border bg-card p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
              viewMode === 'grid' ? 'bg-primary text-white shadow-elevation-low' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Cards
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
              viewMode === 'table' ? 'bg-primary text-white shadow-elevation-low' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <List className="h-3.5 w-3.5" /> Table
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="p-8 text-center text-muted-foreground">Loading employee directory…</div>
      ) : isError ? (
        <ErrorState message="Failed to load employee directory." />
      ) : !filtered.length ? (
        <EmptyState message={search ? 'No employees match your search.' : 'No employees in directory.'} />
      ) : viewMode === 'grid' ? (
        /* Card Grid View */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((employee) => (
            <div
              key={employee.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-elevation-low transition-all duration-200 hover:-translate-y-1 hover:shadow-elevation-medium hover:border-primary/40"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-sm font-bold text-white shadow-elevation-low">
                      {employee.firstName.slice(0, 1)}{employee.lastName.slice(0, 1)}
                    </div>
                    <div>
                      <p className="text-base font-bold text-foreground leading-tight">
                        {employee.firstName} {employee.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium">{employee.empCode}</p>
                    </div>
                  </div>
                  <Badge variant={employee.user.isActive ? 'success' : 'secondary'} className="text-[10px] px-1.5">
                    {employee.user.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <div className="space-y-2 text-xs text-muted-foreground py-3 border-y border-border">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="font-medium text-foreground">{employee.designation ?? 'Employee'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span>{employee.department?.name ?? 'General'}</span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{employee.user.email}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2">
                <span className="text-[11px] text-muted-foreground">Joined {formatDate(employee.dateOfJoining)}</span>
                {canManage && (
                  <Button variant="ghost" size="sm" className="h-7 text-xs text-primary" onClick={() => openEdit(employee as any)}>
                    Edit Profile
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <Card className="rounded-2xl border border-border shadow-elevation-low overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead>Joined</TableHead>
                {canManage && <TableHead>Salary</TableHead>}
                <TableHead>Status</TableHead>
                {canManage && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-xs font-bold text-white">
                        {employee.firstName.slice(0, 1)}{employee.lastName.slice(0, 1)}
                      </div>
                      <div>
                        <div className="font-semibold text-foreground text-sm">{employee.firstName} {employee.lastName}</div>
                        <div className="text-xs text-muted-foreground">{employee.user.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs font-mono">{employee.empCode}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{employee.department?.name ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{employee.designation ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{formatDate(employee.dateOfJoining)}</TableCell>
                  {canManage && (
                    <TableCell className="text-muted-foreground text-sm tabular-nums">{formatCurrency(employee.salary)}</TableCell>
                  )}
                  <TableCell>
                    <Badge variant={employee.user.isActive ? 'success' : 'secondary'} className="text-[10px]">
                      {employee.user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(employee as any)}>
                        Edit
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : closeDialog())}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Employee Record' : 'Onboard New Employee'}</DialogTitle>
          </DialogHeader>

          <form
            id="employee-form"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              save.mutate(form);
            }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
            </div>

            {!editing && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Initial Password</Label>
                    <Input
                      id="password"
                      type="password"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      id="role"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                    >
                      <option value="EMPLOYEE">Employee</option>
                      <option value="HR">HR Manager</option>
                      <option value="COMPANY_ADMIN">Company Admin</option>
                    </Select>
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="empCode">Employee Code</Label>
                <Input
                  id="empCode"
                  required
                  value={form.empCode}
                  onChange={(e) => setForm({ ...form, empCode: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="designation">Designation</Label>
                <Input
                  id="designation"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="departmentId">Department</Label>
                <Select
                  id="departmentId"
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {departments?.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateOfJoining">Date of Joining</Label>
                <Input
                  id="dateOfJoining"
                  type="date"
                  value={form.dateOfJoining}
                  onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })}
                />
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" form="employee-form" disabled={save.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              {save.isPending ? 'Saving…' : 'Save Employee'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
