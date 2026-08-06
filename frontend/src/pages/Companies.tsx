import { useState } from 'react';
import { Search, Plus, Building2, Users, Wallet, TrendingUp } from 'lucide-react';
import {
  MOCK_COMPANIES, TOTAL_MOCK_EMPLOYEES, TOTAL_MONTHLY_PAYROLL, ACTIVE_COMPANIES,
  type CompanyStatus,
} from '@/lib/mockData';
import { formatCurrency } from '@/lib/format';
import { EmptyState } from '@/components/PageHeader';
import { CompanyOverviewCards } from '@/components/CompanyOverviewCards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const STATUS_FILTERS: Array<{ value: CompanyStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ONBOARDING', label: 'Onboarding' },
  { value: 'AT_RISK', label: 'At risk' },
];

function StatStrip() {
  const stats = [
    { label: 'Tenant companies', value: MOCK_COMPANIES.length.toString(), icon: Building2, accent: 'text-series-7' },
    { label: 'Total employees', value: TOTAL_MOCK_EMPLOYEES.toLocaleString(), icon: Users, accent: 'text-series-1' },
    { label: 'Active tenants', value: `${ACTIVE_COMPANIES}/${MOCK_COMPANIES.length}`, icon: TrendingUp, accent: 'text-series-3' },
    { label: 'Monthly payroll', value: formatCurrency(TOTAL_MONTHLY_PAYROLL), icon: Wallet, accent: 'text-series-2' },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low">
          <div className="flex items-center gap-2">
            <stat.icon className={`h-4 w-4 ${stat.accent}`} />
            <span className="text-xs text-muted-foreground">{stat.label}</span>
          </div>
          <p className="mt-1.5 text-xl font-semibold tabular-nums text-foreground">{stat.value}</p>
        </div>
      ))}
    </div>
  );
}

export default function Companies() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CompanyStatus | 'ALL'>('ALL');
  const [open, setOpen] = useState(false);

  const term = search.trim().toLowerCase();
  const filtered = MOCK_COMPANIES.filter((company) => {
    const matchesSearch = term
      ? `${company.name} ${company.domain} ${company.industry}`.toLowerCase().includes(term)
      : true;
    const matchesStatus = statusFilter === 'ALL' ? true : company.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Super Admin
            </Badge>
            <span className="text-xs text-muted-foreground">· Platform tenants</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Companies</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every company registered on the platform, with health, headcount, and payroll at a glance.
          </p>
        </div>
        <Button className="gap-2" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add Company
        </Button>
      </div>

      <StatStrip />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, domain, or industry"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          className="sm:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as CompanyStatus | 'ALL')}
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>{filter.label}</option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No companies match your search." />
      ) : (
        <CompanyOverviewCards companies={filtered} />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Company</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-company-name">Name</Label>
              <Input id="new-company-name" placeholder="Acme Corp" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-company-domain">Domain</Label>
              <Input id="new-company-domain" placeholder="acme.com" />
            </div>
            <p className="text-xs text-muted-foreground">
              This is a demo environment — new tenants aren't persisted. Company onboarding will connect to the
              live API in a future release.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
