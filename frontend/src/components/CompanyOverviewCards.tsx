import { MoreVertical, Users, UserCheck2, Wallet, Network, Eye, Settings, BarChart3 } from 'lucide-react';
import type { MockCompany } from '@/lib/mockData';
import { formatCurrencyCompact } from '@/lib/format';
import { COMPANY_LOGO_STYLES, COMPANY_STATUS_LABEL, COMPANY_STATUS_VARIANT } from '@/lib/companyStyles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HealthScoreRing } from '@/components/HealthScoreRing';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="ml-auto text-xs font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  );
}

export function CompanyOverviewCards({ companies }: { companies: MockCompany[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {companies.map((company) => (
        <div
          key={company.id}
          className="group rounded-2xl border border-border bg-card p-5 shadow-elevation-low transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevation-medium"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${COMPANY_LOGO_STYLES[company.logoAccent]}`}
              >
                {company.logoInitials}
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-foreground">{company.name}</h3>
                <p className="truncate text-xs text-muted-foreground">{company.industry} · {company.domain}</p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-muted-foreground">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem>
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Open analytics
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Company settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Badge variant={COMPANY_STATUS_VARIANT[company.status]}>{COMPANY_STATUS_LABEL[company.status]}</Badge>
            <HealthScoreRing score={company.healthScore} size={40} thickness={4} />
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-4">
            <Metric icon={Users} label="Employees" value={company.employees.toLocaleString()} />
            <Metric icon={UserCheck2} label="Attendance" value={`${company.attendancePct.toFixed(1)}%`} />
            <Metric icon={Wallet} label="Monthly payroll" value={formatCurrencyCompact(company.monthlyPayroll)} />
            <Metric icon={Network} label="Departments" value={String(company.departmentCount)} />
          </div>
        </div>
      ))}
    </div>
  );
}
