import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/store/auth';
import {
  Users, CalendarDays, Wallet, UserSearch, Network, TrendingUp, Download, FileBarChart2
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/format';
import {
  MOCK_COMPANIES, TOTAL_MOCK_EMPLOYEES, AVG_ATTENDANCE_PCT, PAYROLL_SNAPSHOT,
  TOTAL_OPEN_POSITIONS, EMPLOYEE_GROWTH,
} from '@/lib/mockData';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChartCard } from '@/components/ChartCard';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';

interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  icon: typeof Users;
  accent: string;
  metric: string;
  metricLabel: string;
  lastGenerated: string;
}

const PLATFORM_REPORTS: ReportDefinition[] = [
  { id: 'headcount', title: 'Workforce Headcount Report', description: 'Employee counts, growth, and distribution across every registered company.', icon: Users, accent: 'bg-emerald-500/10 text-emerald-600', metric: TOTAL_MOCK_EMPLOYEES.toLocaleString(), metricLabel: 'employees', lastGenerated: '2026-08-05' },
  { id: 'attendance', title: 'Attendance Summary Report', description: 'Company-wise attendance rates over the trailing 14 working days.', icon: CalendarDays, accent: 'bg-blue-500/10 text-blue-600', metric: `${AVG_ATTENDANCE_PCT.toFixed(1)}%`, metricLabel: 'avg. attendance', lastGenerated: '2026-08-05' },
  { id: 'payroll', title: 'Payroll Disbursement Report', description: 'Monthly payroll totals, per-company breakdowns, and salary averages.', icon: Wallet, accent: 'bg-amber-500/10 text-amber-600', metric: formatCurrency(PAYROLL_SNAPSHOT.totalDisbursed), metricLabel: PAYROLL_SNAPSHOT.monthYear, lastGenerated: '2026-08-01' },
  { id: 'hiring', title: 'Hiring Pipeline Report', description: 'Open positions, candidate stages, and time-to-hire across companies.', icon: UserSearch, accent: 'bg-purple-500/10 text-purple-600', metric: String(TOTAL_OPEN_POSITIONS), metricLabel: 'open positions', lastGenerated: '2026-08-04' },
  { id: 'departments', title: 'Department Structure Report', description: 'Department counts, headcount, and reporting lines per company.', icon: Network, accent: 'bg-pink-500/10 text-pink-600', metric: String(MOCK_COMPANIES.reduce((s, c) => s + c.departmentCount, 0)), metricLabel: 'departments', lastGenerated: '2026-08-03' },
  { id: 'growth', title: 'Platform Growth & Retention', description: 'Year-on-year headcount growth trend and retention analytics.', icon: TrendingUp, accent: 'bg-indigo-500/10 text-indigo-600', metric: `+${EMPLOYEE_GROWTH[EMPLOYEE_GROWTH.length - 1]!.value - EMPLOYEE_GROWTH[0]!.value}`, metricLabel: 'net new (12mo)', lastGenerated: '2026-08-05' },
];

function ReportCard({ report }: { report: ReportDefinition }) {
  const Icon = report.icon;
  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-elevation-low transition-all duration-200 hover:-translate-y-1 hover:shadow-elevation-medium hover:border-primary/40">
      <div>
        <div className="flex items-start justify-between">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${report.accent}`}>
            <Icon className="h-5 w-5" />
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-60 group-hover:opacity-100">
            <Download className="h-4 w-4" />
          </Button>
        </div>
        <h3 className="mt-4 text-base font-bold text-foreground">{report.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{report.description}</p>
      </div>

      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
        <div>
          <span className="text-lg font-bold tabular-nums text-foreground">{report.metric}</span>
          <span className="text-xs text-muted-foreground ml-1.5">{report.metricLabel}</span>
        </div>
        <span className="text-[10px] text-muted-foreground">{formatDate(report.lastGenerated)}</span>
      </div>
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const [exporting, setExporting] = useState<string | null>(null);
  const exportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
    };
  }, []);

  const handleExportAll = () => {
    setExporting('all');
    exportTimerRef.current = setTimeout(() => setExporting(null), 1200);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant={isSuperAdmin ? 'purple' : 'blue'} className="px-2.5 py-0.5 text-xs font-semibold">
              {isSuperAdmin ? 'Platform Analytics' : 'Company Reports'}
            </Badge>
            <span className="text-xs text-muted-foreground">• Automated Report Generation</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Executive Reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isSuperAdmin
              ? 'Workforce, attendance, payroll, and hiring reports across every tenant on the platform.'
              : `Workforce, attendance, payroll, and hiring reports for ${user?.companyName ?? 'your company'}.`}
          </p>
        </div>
        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold self-start sm:self-auto" onClick={handleExportAll} disabled={exporting === 'all'}>
          <FileBarChart2 className="h-4 w-4" />
          {exporting === 'all' ? 'Preparing Export…' : 'Export All Reports'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {PLATFORM_REPORTS.map((report) => (
          <ReportCard key={report.id} report={report} />
        ))}
      </div>

      <ChartCard
        title="12-Month Headcount Growth Trend"
        subtitle={isSuperAdmin ? 'Platform-wide combined workforce growth' : 'Company headcount growth'}
      >
        <AreaTrendChart data={EMPLOYEE_GROWTH} seriesColor="hsl(158 64% 38%)" height={220} />
      </ChartCard>
    </div>
  );
}
