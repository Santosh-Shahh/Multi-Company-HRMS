import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, UserSearch, Briefcase, CheckCircle2, Users, ExternalLink, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import type { Candidate, CandidateStatus } from '@/lib/types';
import { formatDate, errorMessage } from '@/lib/format';
import { EmptyState, ErrorState } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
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

const PIPELINE: CandidateStatus[] = ['APPLIED', 'INTERVIEWING', 'OFFERED', 'HIRED', 'REJECTED'];

const RECRUITMENT_TREND = [
  { label: 'Jan', value: 140 }, { label: 'Feb', value: 165 },
  { label: 'Mar', value: 190 }, { label: 'Apr', value: 210 },
  { label: 'May', value: 245 }, { label: 'Jun', value: 290 },
  { label: 'Jul', value: 310 }, { label: 'Aug', value: 346 },
];

const VACANCIES = [
  { title: 'UI Designer', dept: 'Product Design', type: 'Full-Time · Remote', applicants: 18 },
  { title: 'Sales Manager', dept: 'Operations', type: 'Full-Time · On-Site', applicants: 15 },
  { title: 'HR Assistant', dept: 'Human Resources', type: 'Internship · On-Site', applicants: 10 },
  { title: 'Data Analyst', dept: 'R&D', type: 'Full-Time · Hybrid', applicants: 22 },
];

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
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | CandidateStatus>('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Candidate | null>(null);
  const [form, setForm] = useState<CandidateForm>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: candidates, isLoading, isError } = useQuery({
    queryKey: ['candidates', statusFilter, debouncedSearch],
    queryFn: async () =>
      (await api.get<Candidate[]>('/candidates', {
        params: {
          ...(statusFilter && { status: statusFilter }),
          ...(debouncedSearch.trim() && { search: debouncedSearch.trim() }),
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
    onError: (err) => setActionError(errorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/candidates/${id}`)).data,
    onSuccess: invalidate,
    onError: (err) => setActionError(errorMessage(err)),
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
    <div className="space-y-6 animate-fade-in-up">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Recruitment Pipeline</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track open vacancies, candidate applications, interview schedules, and hiring outcomes.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold">
          <Plus className="h-4 w-4" /> Add Candidate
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Applicants</p>
            <p className="text-xl font-bold text-foreground mt-0.5 tabular-nums">146 <span className="text-xs font-semibold text-emerald-600">+8.2%</span></p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <UserSearch className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Interviewed</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">42 <span className="text-xs font-normal text-muted-foreground">28.8%</span></p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Hired Candidates</p>
            <p className="text-xl font-bold text-amber-600 mt-0.5 tabular-nums">12 <span className="text-xs font-normal text-muted-foreground">8.2%</span></p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Active Vacancies</p>
            <p className="text-xl font-bold text-purple-600 mt-0.5 tabular-nums">14 Open</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Current Vacancies</h2>
            <Badge variant="outline" className="text-xs">4 Active</Badge>
          </div>
          <div className="space-y-3">
            {VACANCIES.map((v) => (
              <div key={v.title} className="p-3.5 rounded-xl border border-border hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-foreground">{v.title}</p>
                  <span className="text-xs font-bold text-emerald-600">{v.applicants} applicants</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{v.dept}</p>
                <Badge variant="secondary" className="mt-2 text-[10px]">{v.type}</Badge>
              </div>
            ))}
          </div>
        </div>

        <Card className="rounded-2xl border border-border p-6 shadow-elevation-low lg:col-span-2">
          <h2 className="text-base font-semibold text-foreground mb-1">Application Growth Trend</h2>
          <p className="text-xs text-muted-foreground mb-4">Total candidate applications received per month</p>
          <AreaTrendChart
            data={RECRUITMENT_TREND}
            seriesColor="hsl(158 64% 38%)"
            height={200}
          />
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative max-w-sm flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            aria-label="Search candidates by name or role"
            placeholder="Search candidate name or role…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-48 space-y-1">
          <Select
            id="candidate-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as '' | CandidateStatus)}
            className="h-9 text-xs"
          >
            <option value="">All Pipeline Stages</option>
            {PIPELINE.map((status) => (
              <option key={status} value={status}>{status.charAt(0) + status.slice(1).toLowerCase()}</option>
            ))}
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
          <ErrorState message="Failed to load candidate list." />
        ) : !candidates?.length ? (
          <EmptyState message="No candidates found." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Candidate</TableHead>
                <TableHead>Target Position</TableHead>
                <TableHead>Applied Date</TableHead>
                <TableHead>Current Stage</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell>
                    <div className="font-semibold text-foreground text-sm">{candidate.firstName} {candidate.lastName}</div>
                    <div className="text-xs text-muted-foreground">{candidate.email}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm font-medium">{candidate.jobTitle}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{formatDate(candidate.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={candidate.status} />
                      <Select
                        className="h-7 w-32 text-xs"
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
                      <Button variant="ghost" size="sm" asChild className="h-7 text-xs text-primary">
                        <a href={candidate.resumeUrl} target="_blank" rel="noreferrer">
                          <ExternalLink className="h-3 w-3 mr-1" /> Resume
                        </a>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => openEdit(candidate)} className="h-7 text-xs">
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-destructive hover:bg-rose-50"
                      disabled={remove.isPending}
                      onClick={() => {
                        if (confirm(`Remove candidate ${candidate.firstName} ${candidate.lastName}?`)) {
                          remove.mutate(candidate.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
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
            <DialogTitle>{editing ? 'Edit Candidate Info' : 'Add New Candidate'}</DialogTitle>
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
                <Label htmlFor="c-firstName">First Name</Label>
                <Input
                  id="c-firstName"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-lastName">Last Name</Label>
                <Input
                  id="c-lastName"
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-email">Email Address</Label>
              <Input
                id="c-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-jobTitle">Target Position</Label>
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
                  placeholder="https://drive.google.com/…"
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
            <Button type="submit" form="candidate-form" disabled={save.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              {save.isPending ? 'Saving…' : 'Save Candidate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
