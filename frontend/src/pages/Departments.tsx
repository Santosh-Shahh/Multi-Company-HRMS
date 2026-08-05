import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { Department, Employee } from '@/lib/types';
import { errorMessage } from '@/lib/format';
import { PageHeader, EmptyState, ErrorState } from '@/components/PageHeader';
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

  const { data: departments, isLoading, isError } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => (await api.get<Department[]>('/departments')).data,
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => (await api.get<Employee[]>('/employees')).data,
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { name, managerId: managerId || null };
      if (editing) return (await api.put(`/departments/${editing.id}`, payload)).data;
      return (await api.post('/departments', payload)).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      closeDialog();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/departments/${id}`)).data,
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
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        description="Organisational units and their managers."
        action={
          canManage ? (
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Department
            </Button>
          ) : undefined
        }
      />

      <Card>
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load departments." />
        ) : !departments?.length ? (
          <EmptyState message="No departments yet." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead>Employees</TableHead>
                {canManage && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((department) => (
                <TableRow key={department.id}>
                  <TableCell className="font-medium">{department.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {department.manager
                      ? `${department.manager.firstName} ${department.manager.lastName}`
                      : '—'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {department._count?.employees ?? 0}
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(department)}>
                        Edit
                      </Button>
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          disabled={remove.isPending}
                          onClick={() => {
                            if (confirm(`Delete "${department.name}"? Employees will be unassigned.`)) {
                              remove.mutate(department.id);
                            }
                          }}
                        >
                          Delete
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
            <DialogTitle>{editing ? 'Edit Department' : 'Add Department'}</DialogTitle>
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
              <Label htmlFor="dept-name">Name</Label>
              <Input
                id="dept-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept-manager">Manager</Label>
              <Select
                id="dept-manager"
                value={managerId}
                onChange={(e) => setManagerId(e.target.value)}
              >
                <option value="">No manager</option>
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
            <Button type="submit" form="department-form" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
