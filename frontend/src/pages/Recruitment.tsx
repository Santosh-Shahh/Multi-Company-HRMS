import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { api } from '@/lib/api';
import type { Candidate, CandidateStatus } from '@/lib/types';
import { formatDate, errorMessage } from '@/lib/format';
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

const PIPELINE: CandidateStatus[] = ['APPLIED', 'INTERVIEWING', 'OFFERED', 'HIRED', 'REJECTED'];

interface CandidateForm {
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  status: CandidateStatus;
  resumeUrl: string;
}

const EMPTY_FORM: CandidateForm = {
  firstName: '', lastName: '', email: '', jobTitle: '', status: 'APPLIED', resumeUrl: '',
};

export default function Recruitment() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | CandidateStatus>('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Candidate | null>(null);
  const [form, setForm] = useState<CandidateForm>(EMPTY_FORM);
  const [error, setError] = useState('');

  const { data: candidates, isLoading, isError } = useQuery({
    queryKey: ['candidates', statusFilter, search],
    queryFn: async () =>
      (await api.get<Candidate[]>('/candidates', {
        params: {
          ...(statusFilter && { status: statusFilter }),
          ...(search.trim() && { search: search.trim() }),
        },
      })).data,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['candidates'] });

  const save = useMutation({
    mutationFn: async (values: CandidateForm) => {
      const payload = { ...values, resumeUrl: values.resumeUrl || null };
      if (editing) return (await api.put(`/candidates/${editing.id}`, payload)).data;
      return (await api.post('/candidates', payload)).data;
    },
    onSuccess: () => {
      invalidate();
      closeDialog();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const move = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: CandidateStatus }) =>
      (await api.put(`/candidates/${id}`, { status })).data,
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/candidates/${id}`)).data,
    onSuccess: invalidate,
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setOpen(true);
  };

  const openEdit = (candidate: Candidate) => {
    setEditing(candidate);
    setForm({
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      email: candidate.email,
      jobTitle: candidate.jobTitle,
      status: candidate.status,
      resumeUrl: candidate.resumeUrl ?? '',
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
        title="Recruitment"
        description="Candidate pipeline for open positions."
        action={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Candidate
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-4">
        <div className="relative max-w-sm flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search candidates"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-48 space-y-2">
          <Label htmlFor="candidate-status">Status</Label>
          <Select
            id="candidate-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as '' | CandidateStatus)}
          >
            <option value="">All</option>
            {PIPELINE.map((status) => (
              <option key={status} value={status}>{status.charAt(0) + status.slice(1).toLowerCase()}</option>
            ))}
          </Select>
        </div>
      </div>

      <Card>
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Failed to load candidates." />
        ) : !candidates?.length ? (
          <EmptyState message="No candidates found." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Candidate</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Applied</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell>
                    <div className="font-medium">{candidate.firstName} {candidate.lastName}</div>
                    <div className="text-xs text-muted-foreground">{candidate.email}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{candidate.jobTitle}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(candidate.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={candidate.status} />
                      <Select
                        className="h-8 w-36 text-xs"
                        value={candidate.status}
                        disabled={move.isPending}
                        onChange={(e) =>
                          move.mutate({ id: candidate.id, status: e.target.value as CandidateStatus })
                        }
                      >
                        {PIPELINE.map((status) => (
                          <option key={status} value={status}>
                            {status.charAt(0) + status.slice(1).toLowerCase()}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    {candidate.resumeUrl && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={candidate.resumeUrl} target="_blank" rel="noreferrer">Resume</a>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => openEdit(candidate)}>
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      disabled={remove.isPending}
                      onClick={() => {
                        if (confirm(`Remove ${candidate.firstName} ${candidate.lastName}?`)) {
                          remove.mutate(candidate.id);
                        }
                      }}
                    >
                      Delete
                    </Button>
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
            <DialogTitle>{editing ? 'Edit Candidate' : 'Add Candidate'}</DialogTitle>
          </DialogHeader>

          <form
            id="candidate-form"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              save.mutate(form);
            }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="c-firstName">First name</Label>
                <Input
                  id="c-firstName"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-lastName">Last name</Label>
                <Input
                  id="c-lastName"
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-email">Email</Label>
              <Input
                id="c-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-jobTitle">Position</Label>
              <Input
                id="c-jobTitle"
                required
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="c-status">Stage</Label>
                <Select
                  id="c-status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as CandidateStatus })}
                >
                  {PIPELINE.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-resumeUrl">Resume URL</Label>
                <Input
                  id="c-resumeUrl"
                  type="url"
                  placeholder="https://…"
                  value={form.resumeUrl}
                  onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                />
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" form="candidate-form" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
