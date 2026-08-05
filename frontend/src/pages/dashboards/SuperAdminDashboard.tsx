import {
  Building2, Users, Wallet, Activity, ShieldCheck, Download
} from 'lucide-react';
import {
  MOCK_COMPANIES,
  TOTAL_MOCK_EMPLOYEES,
  AVG_ATTENDANCE_PCT,
  EMPLOYEE_GROWTH,
  RECENT_ACTIVITY,
  EXECUTIVE_INSIGHTS,
  PAYROLL_SNAPSHOT,
} from '@/lib/mockData';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';
import { LineTrendChart } from '@/components/charts/LineTrendChart';
import { CompanyDistributionChart } from '@/components/charts/CompanyDistributionChart';
import { ExecutiveInsights } from '@/components/ExecutiveInsights';
import { CompanyComparisonTable } from '@/components/CompanyComparisonTable';
import { CompanyOverviewCards } from '@/components/CompanyOverviewCards';
import { GlobalActivityCenter } from '@/components/GlobalActivityCenter';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

export function SuperAdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-border bg-gradient-to-r from-card via-card to-primary/5 p-6 shadow-elevation-low">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="info" className="px-2.5 py-0.5 text-xs font-semibold">
                Super Admin Console
              </Badge>
              <span className="text-xs text-muted-foreground">• Multi-Company Tenant Control</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Platform Executive Overview
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitoring <span className="font-semibold text-foreground">{MOCK_COMPANIES.length} tenant companies</span>,{' '}
              <span className="font-semibold text-foreground">{TOTAL_MOCK_EMPLOYEES.toLocaleString()} global employees</span>, and{' '}
              <span className="font-semibold text-foreground">{formatCurrency(PAYROLL_SNAPSHOT.totalDisbursed)}</span> monthly payroll volume.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" /> Export Platform Audit
            </Button>
            <Button size="sm" className="gap-2">
              <Building2 className="h-4 w-4" /> Add New Tenant
            </Button>
          </div>
        </div>
      </div>

      {/* Top Level Platform KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Active Tenants"
          value={MOCK_COMPANIES.length}
          icon={Building2}
          accent="series-7"
          delta={0}
          deltaLabel="100% Operational"
        />
        <KpiCard
          label="Global Workforce"
          value={TOTAL_MOCK_EMPLOYEES.toLocaleString()}
          icon={Users}
          accent="series-1"
          delta={8.4}
          deltaLabel="platform growth"
        />
        <KpiCard
          label="Total Monthly Payroll"
          value={formatCurrency(PAYROLL_SNAPSHOT.totalDisbursed)}
          icon={Wallet}
          accent="series-2"
          delta={6.7}
          deltaLabel="across all tenants"
        />
        <KpiCard
          label="Avg Attendance %"
          value={`${AVG_ATTENDANCE_PCT.toFixed(1)}%`}
          icon={Activity}
          accent="series-3"
          delta={1.6}
        />
        <KpiCard
          label="System SLA & Security"
          value="99.98%"
          icon={ShieldCheck}
          accent="series-6"
          delta={0.02}
          deltaLabel="0 incidents"
        />
      </div>

      {/* AI Executive Insights */}
      <ExecutiveInsights insights={EXECUTIVE_INSIGHTS} />

      {/* Cross-Tenant Analytics & Growth */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="Platform Headcount Growth"
            subtitle="Combined employee count across all tenant companies over the last 12 months"
          >
            <LineTrendChart data={EMPLOYEE_GROWTH} seriesColor="hsl(var(--series-1))" />
          </ChartCard>
        </div>
        <ChartCard title="Tenant Distribution" subtitle="Headcount share by company">
          <CompanyDistributionChart companies={MOCK_COMPANIES} />
        </ChartCard>
      </div>

      {/* Tenant Comparison Matrix */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-foreground">Cross-Company Comparison Matrix</h3>
            <p className="text-xs text-muted-foreground">
              Compare employee headcount, attendance rate, payroll disbursements, and health status across tenants.
            </p>
          </div>
          <Badge variant="outline" className="w-fit text-xs font-medium">
            Live Tenant Metrics
          </Badge>
        </div>
        <CompanyComparisonTable companies={MOCK_COMPANIES} />
      </div>

      {/* Tenant Directory Grid */}
      <div>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">Tenant Companies Snapshot</h3>
          <p className="text-xs text-muted-foreground">
            Direct access to workforce performance cards for all registered tenant companies.
          </p>
        </div>
        <CompanyOverviewCards companies={MOCK_COMPANIES} />
      </div>

      {/* Platform Security & Activity Center */}
      <GlobalActivityCenter items={RECENT_ACTIVITY} />
    </div>
  );
}
