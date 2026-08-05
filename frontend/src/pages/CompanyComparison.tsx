import { MOCK_COMPANIES } from '@/lib/mockData';
import { CompanyComparisonTable } from '@/components/CompanyComparisonTable';
import { CompanyOverviewCards } from '@/components/CompanyOverviewCards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

export default function CompanyComparison() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Super Admin View
            </Badge>
            <span className="text-xs text-muted-foreground">• Cross-Tenant Benchmarking</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Company Comparison & Analytics
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Side-by-side performance, headcount growth, payroll distribution, and health status across all registered tenants.
          </p>
        </div>

        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" /> Export Comparison CSV
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
        <h3 className="mb-4 text-base font-semibold text-foreground">Cross-Company Metrics Matrix</h3>
        <CompanyComparisonTable companies={MOCK_COMPANIES} />
      </div>

      <div>
        <h3 className="mb-4 text-base font-semibold text-foreground">Tenant Overview Cards</h3>
        <CompanyOverviewCards companies={MOCK_COMPANIES} />
      </div>
    </div>
  );
}
