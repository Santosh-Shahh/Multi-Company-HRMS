import { useNavigate, useParams } from 'react-router-dom';
import { Download, Users, UserCheck, UserMinus, Wallet, TrendingUp, UserSearch } from 'lucide-react';
import {
  MOCK_COMPANIES, EMPLOYEE_GROWTH, HEADCOUNT_BY_COMPANY, DEPARTMENT_DISTRIBUTION,
  PAYROLL_BY_COMPANY, PAYROLL_SNAPSHOT, HIRING_GROWTH, HIRING_FUNNEL, TOTAL_MOCK_EMPLOYEES,
  AVG_ATTENDANCE_PCT, AVG_ATTRITION_PCT,
} from '@/lib/mockData';
import { formatCurrency } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PillTabs, type PillTabOption } from '@/components/ui/pill-tabs';
import { ChartCard } from '@/components/ChartCard';
import { KpiCard } from '@/components/KpiCard';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { PremiumBarChart } from '@/components/charts/PremiumBarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { HiringFunnelChart } from '@/components/charts/HiringFunnelChart';
import { CompanyRankings } from '@/components/widgets/CompanyRankings';
import { CompanyComparisonTable } from '@/components/CompanyComparisonTable';

type AnalyticsView = 'workforce' | 'payroll' | 'growth';

const VIEWS: PillTabOption<AnalyticsView>[] = [
  { value: 'workforce', label: 'Workforce Analytics' },
  { value: 'payroll', label: 'Payroll Analytics' },
  { value: 'growth', label: 'Growth Analytics' },
];

const isAnalyticsView = (value: string | undefined): value is AnalyticsView =>
  value === 'workforce' || value === 'payroll' || value === 'growth';

export default function PlatformAnalytics() {
  const { view: viewParam } = useParams<{ view: string }>();
  const navigate = useNavigate();
  const view: AnalyticsView = isAnalyticsView(viewParam) ? viewParam : 'workforce';
  const setView = (next: AnalyticsView) => navigate(`/analytics/${next}`);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Super Admin View
            </Badge>
            <span className="text-xs text-muted-foreground">• Cross-Tenant Analytics</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Platform Deep Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Benchmarking workforce trends, payroll disbursement, and growth metrics across all registered tenant companies.
          </p>
        </div>
        <Button variant="outline" className="gap-2 self-start sm:self-auto border-border">
          <Download className="h-4 w-4" /> Export Analytics CSV
        </Button>
      </div>

      <PillTabs options={VIEWS} value={view} onChange={setView} />

      {view === 'workforce' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Total Employees" value={TOTAL_MOCK_EMPLOYEES.toLocaleString()} icon={Users} accent="series-1" delta={8.4} />
            <KpiCard label="Avg. Attendance" value={`${AVG_ATTENDANCE_PCT.toFixed(1)}%`} icon={UserCheck} accent="series-3" delta={1.6} />
            <KpiCard label="Attrition Rate" value={`${AVG_ATTRITION_PCT.toFixed(1)}%`} icon={UserMinus} accent="series-8" delta={-0.9} upIsGood={false} />
            <KpiCard label="Companies Tracked" value={MOCK_COMPANIES.length} icon={TrendingUp} accent="series-7" delta={0} deltaLabel="stable" />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ChartCard title="Headcount by Company" subtitle="Employees, largest to smallest">
                <PremiumBarChart data={HEADCOUNT_BY_COMPANY} seriesColor="hsl(158 64% 38%)" height={220} />
              </ChartCard>
            </div>
            <ChartCard title="Department Share" subtitle="Platform-wide, by function">
              <DonutChart data={DEPARTMENT_DISTRIBUTION} centerLabel={TOTAL_MOCK_EMPLOYEES.toLocaleString()} centerSubLabel="Employees" />
            </ChartCard>
          </div>
          <div>
            <h3 className="mb-4 text-base font-semibold text-foreground">Attendance &amp; Retention Rankings</h3>
            <CompanyRankings />
          </div>
        </div>
      )}

      {view === 'payroll' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Monthly Payroll" value={formatCurrency(PAYROLL_SNAPSHOT.totalDisbursed)} icon={Wallet} accent="series-1" delta={6.7} deltaLabel={PAYROLL_SNAPSHOT.monthYear} />
            <KpiCard label="Avg. Salary" value={formatCurrency(PAYROLL_SNAPSHOT.avgSalary)} icon={Wallet} accent="series-3" delta={2.3} />
            <KpiCard label="Employees Paid" value={PAYROLL_SNAPSHOT.headcountPaid.toLocaleString()} icon={Users} accent="series-2" delta={8.4} />
            <KpiCard label="Highest Payroll Tenant" value={MOCK_COMPANIES.reduce((a, b) => a.monthlyPayroll > b.monthlyPayroll ? a : b).name} icon={TrendingUp} accent="series-7" delta={0} deltaLabel="this month" />
          </div>
          <ChartCard title="Monthly Payroll by Company" subtitle="In ₹ lakh, highest to lowest">
            <PremiumBarChart data={PAYROLL_BY_COMPANY} seriesColor="hsl(17 82% 56%)" formatValue={(v) => `₹${v.toFixed(0)}L`} height={220} />
          </ChartCard>
          <div className="overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
            <h3 className="text-base font-semibold text-foreground mb-1">Company Comparison Matrix</h3>
            <p className="text-xs text-muted-foreground mb-4">Headcount, payroll, and growth side by side across all tenants.</p>
            <CompanyComparisonTable companies={MOCK_COMPANIES} />
          </div>
        </div>
      )}

      {view === 'growth' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Headcount Growth"
              value={`+${EMPLOYEE_GROWTH[EMPLOYEE_GROWTH.length - 1]!.value - EMPLOYEE_GROWTH[0]!.value}`}
              icon={TrendingUp}
              accent="series-1"
              delta={62.4}
              deltaLabel="YoY"
            />
            <KpiCard
              label="Hires This Month"
              value={`+${HIRING_GROWTH[HIRING_GROWTH.length - 1]!.value}`}
              icon={UserSearch}
              accent="series-6"
              delta={22.2}
            />
            <KpiCard label="Open Positions" value={MOCK_COMPANIES.reduce((s, c) => s + c.openPositions, 0)} icon={UserSearch} accent="series-5" delta={14.0} />
            <KpiCard
              label="Fastest-Growing Tenant"
              value={MOCK_COMPANIES.reduce((a, b) => a.growthPct > b.growthPct ? a : b).name}
              icon={TrendingUp}
              accent="series-3"
              delta={0}
              deltaLabel="this quarter"
            />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard title="Platform Headcount Growth" subtitle="Trailing 12 months area trend">
              <AreaTrendChart data={EMPLOYEE_GROWTH} seriesColor="hsl(158 64% 38%)" height={220} />
            </ChartCard>
            <ChartCard title="Hiring Growth" subtitle="New hires per month, trailing 6 months">
              <AreaTrendChart data={HIRING_GROWTH} seriesColor="hsl(213 72% 52%)" height={220} />
            </ChartCard>
          </div>
          <ChartCard title="Hiring Pipeline" subtitle="Candidates by stage, platform-wide">
            <HiringFunnelChart stages={HIRING_FUNNEL} />
          </ChartCard>
        </div>
      )}
    </div>
  );
}
