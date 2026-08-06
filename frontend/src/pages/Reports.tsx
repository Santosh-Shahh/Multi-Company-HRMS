import { useState } from 'react';
import { useAuth } from '@/store/auth';
import {
  Users, CalendarDays, Wallet, UserSearch, Network, TrendingUp, Download, FileBarChart2,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/format';
import {
  MOCK_COMPANIES, TOTAL_MOCK_EMPLOYEES, AVG_ATTENDANCE_PCT, PAYROLL_SNAPSHOT,
  TOTAL_OPEN_POSITIONS, EMPLOYEE_GROWTH,
} from '@/lib/mockData';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChartCard } from '@/components/ChartCard';
import { LineTrendChart } from '@/components/charts/LineTrendChart';

interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  icon: typeof Users;
  accent: 'series-1' | 'series-2' | 'series-3' | 'series-4' | 'series-5' | 'series-7';
  metric: string;
  metricLabel: string;
  lastGenerated: string;
}

const PLATFORM_REPORTS: ReportDefinition[] = [
  { id: 'headcount', title: 'Workforce headcount report', description: 'Employee counts, growth, and distribution across every company.', icon: Users, accent: 'series-1', metric: TOTAL_MOCK_EMPLOYEES.toLocaleString(), metricLabel: 'employees', lastGenerated: '2026-08-05' },
  { id: 'attendance', title: 'Attendance summary report', description: 'Company-wise attendance rates over the trailing 14 working days.', icon: CalendarDays, accent: 'series-3', metric: `${AVG_ATTENDANCE_PCT.toFixed(1)}%`, metricLabel: 'avg. attendance', lastGenerated: '2026-08-05' },
  { id: 'payroll', title: 'Payroll disbursement report', description: 'Monthly payroll totals, per-company breakdowns, and salary averages.', icon: Wallet, accent: 'series-2', metric: formatCurrency(PAYROLL_SNAPSHOT.totalDisbursed), metricLabel: PAYROLL_SNAPSHOT.monthYear, lastGenerated: '2026-08-01' },
  { id: 'hiring', title: 'Hiring pipeline report', description: 'Open positions, candidate stages, and time-to-hire across companies.', icon: UserSearch, accent: 'series-5', metric: String(TOTAL_OPEN_POSITIONS), metricLabel: 'open positions', lastGenerated: '2026-08-04' },
  { id: 'departments', title: 'Department structure report', description: 'Department counts, headcount, and reporting lines per company.', icon: Network, accent: 'series-7', metric: String(MOCK_COMPANIES.reduce((s, c) => s + c.departmentCount, 0)), metricLabel: 'departments', lastGenerated: '2026-08-03' },
  { id: 'growth', title: 'Platform growth report', description: 'Year-on-year headcount growth trend across the entire platform.', icon: TrendingUp, accent: 'series-4', metric: `+${EMPLOYEE_GROWTH[EMPLOYEE_GROWTH.length - 1]!.value - EMPLOYEE_GROWTH[0]!.value}`, metricLabel: 'net new (12mo)', lastGenerated: '2026-08-05' },
];

const ACCENT_STYLES: Record<ReportDefinition['accent'], string> = {
  'series-1': 'bg-series-1/10 text-series-1',
  'series-2': 'bg-series-2/10 text-series-2',
  'series-3': 'bg-series-3/10 text-series-3',
  'series-4': 'bg-series-4/10 text-series-4',
  'series-5': 'bg-series-5/10 text-series-5',
  'series-7': 'bg-series-7/10 text-series-7',
};

function ReportCard({ report }: { report: ReportDefinition }) {
  const Icon = report.icon;
  return (
    <div className="group rounded-2xl border border-border bg-card p-5 shadow-elevation-low transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevation-medium">
      <div className="flex items-start justify-between">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ACCENT_STYLES[report.accent]}`}>
          <Icon className="h-5 w-5" />
        </span>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
          <Download className="h-4 w-4" />
        </Button>
      </div>
      <h3 className="mt-3 text-sm font-semibold text-foreground">{report.title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{report.description}</p>
      <div className="mt-4 flex items-baseline gap-1.5 border-t border-border pt-3">
        <span className="text-xl font-semibold tabular-nums text-foreground">{report.metric}</span>
        <span className="text-xs text-muted-foreground">{report.metricLabel}</span>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground/70">
        Last generated {formatDate(report.lastGenerated)}
      </p>
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExportAll = () => {
    setExporting('all');
    setTimeout(() => setExporting(null), 1200);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant={isSuperAdmin ? 'purple' : 'blue'} className="px-2.5 py-0.5 text-xs font-semibold">
              {isSuperAdmin ? 'Platform Reports' : 'Company Reports'}
            </Badge>
            <span className="text-xs text-muted-foreground">· Generated from live workforce data</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isSuperAdmin
              ? 'Workforce, attendance, payroll, and hiring reports across every company on the platform.'
              : `Workforce, attendance, payroll, and hiring reports for ${user?.companyName ?? 'your company'}.`}
          </p>
        </div>
        <Button className="gap-2" onClick={handleExportAll} disabled={exporting === 'all'}>
          <FileBarChart2 className="h-4 w-4" />
          {exporting === 'all' ? 'Preparing export…' : 'Export all reports'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PLATFORM_REPORTS.map((report) => (
          <ReportCard key={report.id} report={report} />
        ))}
      </div>

      <ChartCard
        title="Headcount trend"
        subtitle={isSuperAdmin ? 'Platform-wide, trailing 12 months' : 'Company-wide, trailing 12 months'}
      >
        <LineTrendChart data={EMPLOYEE_GROWTH} seriesColor="hsl(var(--series-1))" />
      </ChartCard>
    </div>
  );
}
