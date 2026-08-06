import type { MockCompany } from '@/lib/mockData';
import { HealthScoreRing } from '@/components/HealthScoreRing';
import { COMPANY_LOGO_STYLES } from '@/lib/companyStyles';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Ranked list of every tenant's health score, worst first so risk surfaces immediately. */
export function CompanyHealthOverview({ companies }: { companies: MockCompany[] }) {
  const sorted = [...companies].sort((a, b) => a.healthScore - b.healthScore);
  const atRisk = sorted.filter((c) => c.healthScore < 80);

  return (
    <div className="space-y-1">
      {atRisk.length > 0 && (
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-status-warning/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-status-warning">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          {atRisk.length} {atRisk.length === 1 ? 'company needs' : 'companies need'} attention this quarter
        </div>
      )}
      <div className="divide-y divide-border">
        {sorted.map((company) => (
          <div key={company.id} className="flex items-center gap-3 py-2.5">
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                COMPANY_LOGO_STYLES[company.logoAccent]
              )}
            >
              {company.logoInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{company.name}</p>
              <p className="truncate text-xs text-muted-foreground">{company.industry}</p>
            </div>
            <HealthScoreRing score={company.healthScore} size={38} thickness={3.5} showLabel />
          </div>
        ))}
      </div>
    </div>
  );
}
