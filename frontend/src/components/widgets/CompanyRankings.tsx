import { MOCK_COMPANIES } from '@/lib/mockData';
import { Badge } from '@/components/ui/badge';
import { ProgressRing } from '@/components/ProgressRing';
import { ArrowUpRight, ArrowDownRight, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CompanyRankings() {
  const ranked = [...MOCK_COMPANIES].sort((a, b) => b.healthScore - a.healthScore);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ranked.map((company, index) => {
        const rank = index + 1;
        const rankBadge =
          rank === 1 ? 'bg-amber-500/10 text-amber-600 border-amber-500/30' :
          rank === 2 ? 'bg-slate-500/10 text-slate-600 border-slate-500/30' :
          rank === 3 ? 'bg-amber-700/10 text-amber-800 border-amber-700/30' : 'text-muted-foreground border-border';

        const healthColor =
          company.healthScore >= 90 ? 'hsl(158 64% 38%)' :
          company.healthScore >= 75 ? 'hsl(41 96% 54%)' : 'hsl(0 61% 52%)';

        return (
          <div
            key={company.id}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-elevation-low transition-all duration-200 hover:-translate-y-1 hover:shadow-elevation-medium hover:border-primary/40"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white shadow-elevation-low"
                    style={{ background: `hsl(var(--${company.logoAccent}))` }}
                  >
                    {company.logoInitials}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-foreground leading-snug">{company.name}</h4>
                    <p className="text-xs text-muted-foreground">{company.industry}</p>
                  </div>
                </div>

                <Badge className={cn('border text-xs px-2 py-0.5 font-bold', rankBadge)}>
                  #{rank} {rank === 1 && '🏆'}
                </Badge>
              </div>

              <div className="my-3 flex items-center justify-between rounded-2xl bg-muted/40 p-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Health Rating</p>
                  <p className="text-xs font-bold text-foreground mt-0.5">{company.plan} Tier</p>
                </div>
                <ProgressRing
                  value={company.healthScore}
                  size={42}
                  strokeWidth={4.5}
                  color={healthColor}
                  label={String(company.healthScore)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 border-y border-border">
                <div>
                  <p className="font-bold text-foreground tabular-nums">{company.employees}</p>
                  <p className="text-[10px] text-muted-foreground">Staff</p>
                </div>
                <div>
                  <p className="font-bold text-emerald-600 tabular-nums">{company.attendancePct.toFixed(0)}%</p>
                  <p className="text-[10px] text-muted-foreground">Attendance</p>
                </div>
                <div>
                  <p className={cn('font-bold tabular-nums flex items-center justify-center gap-0.5', company.growthPct >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                    {company.growthPct >= 0 ? '+' : ''}{company.growthPct}%
                  </p>
                  <p className="text-[10px] text-muted-foreground">Growth</p>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Domain: <strong className="text-foreground">{company.domain}</strong></span>
              <span>Open roles: <strong className="text-foreground">{company.openPositions}</strong></span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
