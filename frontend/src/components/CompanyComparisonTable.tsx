import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { MockCompany } from '@/lib/mockData';
import { formatCurrencyCompact } from '@/lib/format';
import { COMPANY_LOGO_STYLES, COMPANY_STATUS_LABEL, COMPANY_STATUS_VARIANT } from '@/lib/companyStyles';
import { Badge } from '@/components/ui/badge';
import { HealthScoreRing } from '@/components/HealthScoreRing';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

export function CompanyComparisonTable({ companies }: { companies: MockCompany[] }) {
  const sorted = [...companies].sort((a, b) => b.employees - a.employees);

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead className="text-right">Employees</TableHead>
            <TableHead className="text-right">Attendance %</TableHead>
            <TableHead className="text-right">Payroll</TableHead>
            <TableHead className="text-right">Open positions</TableHead>
            <TableHead className="text-right">Growth %</TableHead>
            <TableHead>Health</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((company) => {
            const isPositiveGrowth = company.growthPct >= 0;
            return (
              <TableRow key={company.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${COMPANY_LOGO_STYLES[company.logoAccent]}`}
                    >
                      {company.logoInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">{company.name}</div>
                      <div className="truncate text-xs text-muted-foreground">{company.industry}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right tabular-nums font-medium text-foreground">
                  {company.employees.toLocaleString()}
                </TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {company.attendancePct.toFixed(1)}%
                </TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {formatCurrencyCompact(company.monthlyPayroll)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {company.openPositions}
                </TableCell>
                <TableCell className="text-right">
                  <span
                    className={`inline-flex items-center gap-0.5 text-sm font-semibold tabular-nums ${
                      isPositiveGrowth ? 'text-status-good' : 'text-status-critical'
                    }`}
                  >
                    {isPositiveGrowth ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {isPositiveGrowth ? '+' : ''}
                    {company.growthPct.toFixed(1)}%
                  </span>
                </TableCell>
                <TableCell>
                  <HealthScoreRing score={company.healthScore} size={36} thickness={3.5} />
                </TableCell>
                <TableCell>
                  <Badge variant={COMPANY_STATUS_VARIANT[company.status]}>{COMPANY_STATUS_LABEL[company.status]}</Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
