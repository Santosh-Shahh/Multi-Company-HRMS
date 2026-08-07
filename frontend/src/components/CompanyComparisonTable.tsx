import { type MockCompany } from '@/lib/mockData';
import { formatCurrencyCompact } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { ProgressRing } from '@/components/ProgressRing';
import { cn } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

export function CompanyComparisonTable({ companies }: { companies: MockCompany[] }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tenant Company</TableHead>
            <TableHead className="text-center">Health Score</TableHead>
            <TableHead className="text-right">Headcount</TableHead>
            <TableHead className="text-right">Monthly Payroll</TableHead>
            <TableHead className="text-right">Attendance %</TableHead>
            <TableHead className="text-right">Growth Rate</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((company, index) => {
            const healthColor =
              company.healthScore >= 90 ? 'hsl(158 64% 38%)' :
              company.healthScore >= 75 ? 'hsl(41 96% 54%)' : 'hsl(0 61% 52%)';

            return (
              <TableRow key={company.id} className="hover:bg-muted/40 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold text-white shadow-elevation-low"
                      style={{ background: `hsl(var(--${company.logoAccent}))` }}
                    >
                      {company.logoInitials}
                    </div>
                    <div>
                      <div className="font-bold text-foreground text-sm flex items-center gap-1.5">
                        {company.name}
                        {index === 0 && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20">
                            #1 Top Tenant
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{company.domain} · {company.industry}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center">
                    <ProgressRing
                      value={company.healthScore}
                      size={38}
                      strokeWidth={4}
                      color={healthColor}
                      label={String(company.healthScore)}
                    />
                  </div>
                </TableCell>
                <TableCell className="text-right font-bold text-foreground text-sm tabular-nums">
                  {company.employees.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-semibold text-foreground text-sm tabular-nums">
                  {formatCurrencyCompact(company.monthlyPayroll)}
                </TableCell>
                <TableCell className="text-right font-semibold text-emerald-600 text-sm tabular-nums">
                  {company.attendancePct.toFixed(1)}%
                </TableCell>
                <TableCell className="text-right">
                  <span className={cn(
                    'inline-flex items-center gap-0.5 text-xs font-bold tabular-nums px-2 py-0.5 rounded-full border',
                    company.growthPct >= 0
                      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                  )}>
                    {company.growthPct >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                    {company.growthPct >= 0 ? '+' : ''}{company.growthPct}%
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={company.status === 'ACTIVE' ? 'success' : company.status === 'ONBOARDING' ? 'warning' : 'destructive'} className="text-[10px] px-2 py-0.5">
                    {company.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
