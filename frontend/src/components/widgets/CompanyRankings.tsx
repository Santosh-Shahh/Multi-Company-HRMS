import { TrendingUp, UserCheck, UserSearch, HeartHandshake } from 'lucide-react';
import type { MockCompany } from '@/lib/mockData';
import { COMPANY_RANKINGS } from '@/lib/mockData';

interface RankCard {
  label: string;
  company: MockCompany;
  value: string;
  icon: typeof TrendingUp;
  iconClass: string;
  bgClass: string;
}

export function CompanyRankings() {
  const cards: RankCard[] = [
    {
      label: 'Fastest Growing',
      company: COMPANY_RANKINGS.fastestGrowing,
      value: `+${COMPANY_RANKINGS.fastestGrowing.growthPct.toFixed(1)}% QoQ`,
      icon: TrendingUp,
      iconClass: 'text-series-3',
      bgClass: 'bg-series-3/10',
    },
    {
      label: 'Highest Attendance',
      company: COMPANY_RANKINGS.highestAttendance,
      value: `${COMPANY_RANKINGS.highestAttendance.attendancePct.toFixed(1)}% Daily`,
      icon: UserCheck,
      iconClass: 'text-series-1',
      bgClass: 'bg-series-1/10',
    },
    {
      label: 'Top Hiring Pipeline',
      company: COMPANY_RANKINGS.highestHiring,
      value: `${COMPANY_RANKINGS.highestHiring.openPositions} Open Roles`,
      icon: UserSearch,
      iconClass: 'text-series-2',
      bgClass: 'bg-series-2/10',
    },
    {
      label: 'Best Retention Rate',
      company: COMPANY_RANKINGS.bestRetention,
      value: `${COMPANY_RANKINGS.bestRetention.retentionPct.toFixed(1)}% Retained`,
      icon: HeartHandshake,
      iconClass: 'text-series-4',
      bgClass: 'bg-series-4/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ label, company, value, icon: Icon, iconClass, bgClass }) => (
        <div
          key={label}
          className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low hover:-translate-y-0.5 hover:shadow-elevation-medium transition-all duration-200"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className="mt-1 truncate text-base font-bold text-foreground">{company.name}</p>
              <p className="text-xs text-muted-foreground">{company.industry}</p>
            </div>
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bgClass}`}>
              <Icon className={`h-5 w-5 ${iconClass}`} />
            </div>
          </div>
          <div className="mt-4 rounded-lg bg-muted/60 px-3 py-2">
            <span className="text-sm font-semibold text-foreground">{value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
