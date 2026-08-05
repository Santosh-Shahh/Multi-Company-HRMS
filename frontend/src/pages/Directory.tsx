import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { Employee, Department } from '@/lib/types';
import { formatDate, formatCurrency, errorMessage } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
import { Badge } from '@/components/ui/badge';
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
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeForm>(EMPTY_FORM);
  const [error, setError] = useState('');

  const canManage = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';

  const { data: employees, isLoading, isError } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => (await api.get<Employee[]>('/employees')).data,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => (await api.get<Department[]>('/departments')).data,
  });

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
    if (!employees) return [];
    const term = search.trim().toLowerCase();
    if (!term) return employees;
    return employees.filter((e) =>
      `${e.firstName} ${e.lastName} ${e.empCode} ${e.user.email} ${e.designation ?? ''}`
        .toLowerCase()
        .includes(term)
    );
  }, [employees, search]);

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
    <div className="space-y-6">
      <PageHeader
        title="Directory"
        description="Everyone employed at your company."
        action={
          canManage ? (
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Employee
            </Button>
          ) : undefined
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search by name, code, or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card>
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load the directory." />
        ) : !filtered.length ? (
          <EmptyState message={search ? 'No employees match your search.' : 'No employees yet.'} />
        ) : (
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
                    <div className="font-medium">{employee.firstName} {employee.lastName}</div>
                    <div className="text-xs text-muted-foreground">{employee.user.email}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{employee.empCode}</TableCell>
                  <TableCell className="text-muted-foreground">{employee.department?.name ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground">{employee.designation ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(employee.dateOfJoining)}</TableCell>
                  {canManage && (
                    <TableCell className="text-muted-foreground">{formatCurrency(employee.salary)}</TableCell>
                  )}
                  <TableCell>
                    <Badge variant={employee.user.isActive ? 'success' : 'secondary'}>
                      {employee.user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(employee)}>
                        Edit
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : closeDialog())}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Employee' : 'Add Employee'}</DialogTitle>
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
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last name</Label>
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
                    <Label htmlFor="password">Password</Label>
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
                      <option value="HR">HR</option>
                      <option value="COMPANY_ADMIN">Company Admin</option>
                    </Select>
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="empCode">Employee code</Label>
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
                <Label htmlFor="dateOfJoining">Date of joining</Label>
                <Input
                  id="dateOfJoining"
                  type="date"
                  value={form.dateOfJoining}
                  onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salary">Salary</Label>
                <Input
                  id="salary"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                />
              </div>
              {editing && (
                <div className="space-y-2">
                  <Label htmlFor="isActive">Account status</Label>
                  <Select
                    id="isActive"
                    value={form.isActive ? 'true' : 'false'}
                    onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </Select>
                </div>
              )}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" form="employee-form" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
