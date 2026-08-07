import { useState } from 'react';
import { Search, Plus, Building2, Users, Wallet, TrendingUp } from 'lucide-react';
import {
  MOCK_COMPANIES, TOTAL_MOCK_EMPLOYEES, TOTAL_MONTHLY_PAYROLL, ACTIVE_COMPANIES,
  type CompanyStatus, type MockCompany,
} from '@/lib/mockData';
import { formatCurrencyCompact } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ProgressRing } from '@/components/ProgressRing';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const STATUS_FILTERS: Array<{ value: CompanyStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active Tenants' },
  { value: 'ONBOARDING', label: 'In Onboarding' },
  { value: 'AT_RISK', label: 'At Risk' },
];

const STATUS_BADGE: Record<CompanyStatus, { color: string; label: string }> = {
  ACTIVE: { color: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20', label: 'Active' },
  ONBOARDING: { color: 'bg-amber-500/10 text-amber-700 border-amber-500/20', label: 'Onboarding' },
  AT_RISK: { color: 'bg-rose-500/10 text-rose-700 border-rose-500/20', label: 'At Risk' },
};

function CompanyCard({ company }: { company: MockCompany }) {
  const healthColor = company.healthScore >= 90 ? 'hsl(158 64% 38%)' :
                      company.healthScore >= 75 ? 'hsl(41 96% 54%)' : 'hsl(0 61% 52%)';

  const badge = STATUS_BADGE[company.status];

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-elevation-low transition-all duration-200 hover:-translate-y-1 hover:shadow-elevation-medium hover:border-primary/40">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold text-white shadow-elevation-low"
              style={{ background: `hsl(var(--${company.logoAccent}))` }}
            >
              {company.logoInitials}
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground leading-tight">{company.name}</h3>
              <p className="text-xs text-muted-foreground">{company.domain} · {company.industry}</p>
            </div>
          </div>
          <Badge className={cn('border text-[10px] px-2 py-0.5', badge.color)}>
            {badge.label}
          </Badge>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-xl bg-muted/40 p-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Health Score</p>
            <p className="text-xs font-semibold text-foreground mt-0.5">{company.plan} Tier Plan</p>
          </div>
          <ProgressRing
            value={company.healthScore}
            size={42}
            strokeWidth={4.5}
            color={healthColor}
            label={String(company.healthScore)}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 py-2 border-y border-border text-center">
          <div>
            <p className="text-sm font-bold text-foreground tabular-nums">{company.employees}</p>
            <p className="text-[10px] text-muted-foreground">Employees</p>
          </div>
          <div>
            <p className="text-sm font-bold text-foreground tabular-nums">{formatCurrencyCompact(company.monthlyPayroll)}</p>
            <p className="text-[10px] text-muted-foreground">Payroll/mo</p>
          </div>
          <div>
            <p className={cn('text-sm font-bold tabular-nums', company.growthPct >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
              {company.growthPct >= 0 ? '+' : ''}{company.growthPct}%
            </p>
            <p className="text-[10px] text-muted-foreground">Growth</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground pt-2">
        <span>Attendance: <strong className="text-foreground">{company.attendancePct.toFixed(1)}%</strong></span>
        <span>Open roles: <strong className="text-foreground">{company.openPositions}</strong></span>
      </div>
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
    <div className="space-y-6 animate-fade-in-up">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Super Admin
            </Badge>
            <span className="text-xs text-muted-foreground">· Platform Tenants</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Tenant Companies</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage registered companies, monitor health scores, headcount, and payroll disbursement.
          </p>
        </div>
        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Onboard Tenant Company
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Tenant Companies', value: MOCK_COMPANIES.length.toString(), icon: Building2, color: 'text-primary' },
          { label: 'Total Employees', value: TOTAL_MOCK_EMPLOYEES.toLocaleString(), icon: Users, color: 'text-blue-600' },
          { label: 'Active Tenants', value: `${ACTIVE_COMPANIES}/${MOCK_COMPANIES.length}`, icon: TrendingUp, color: 'text-emerald-600' },
          { label: 'Monthly Payroll', value: formatCurrencyCompact(TOTAL_MONTHLY_PAYROLL), icon: Wallet, color: 'text-amber-600' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
              <stat.icon className={cn('h-5 w-5', stat.color)} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-lg font-bold text-foreground tabular-nums">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            aria-label="Search companies by name, domain, or industry"
            placeholder="Search by company name, domain, or industry…"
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
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
          No companies match your filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Onboard New Tenant Company</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-company-name">Company Name</Label>
              <Input id="new-company-name" placeholder="Acme Technologies Inc." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-company-domain">Domain</Label>
              <Input id="new-company-domain" placeholder="acme.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-company-industry">Industry</Label>
              <Input id="new-company-industry" placeholder="SaaS / Software" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)} className="bg-emerald-600 hover:bg-emerald-700">Save &amp; Onboard</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
