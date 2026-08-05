import { Sparkles, TrendingUp, AlertTriangle, Info } from 'lucide-react';
import type { ExecutiveInsight } from '@/lib/mockData';
import { cn } from '@/lib/utils';

const TONE_STYLES: Record<ExecutiveInsight['tone'], { icon: typeof TrendingUp; iconClass: string; dotClass: string }> = {
  positive: { icon: TrendingUp, iconClass: 'bg-status-good/10 text-status-good', dotClass: 'bg-status-good' },
  warning: { icon: AlertTriangle, iconClass: 'bg-status-warning/15 text-amber-700 dark:text-status-warning', dotClass: 'bg-status-warning' },
  neutral: { icon: Info, iconClass: 'bg-series-1/10 text-series-1', dotClass: 'bg-series-1' },
};

export function ExecutiveInsights({ insights }: { insights: ExecutiveInsight[] }) {
  return (
    <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-muted/30 p-5 shadow-elevation-low">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Sparkles className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-foreground">Executive insights</h3>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {insights.map((insight) => {
          const { icon: Icon, iconClass } = TONE_STYLES[insight.tone];
          return (
            <div
              key={insight.id}
              className={cn(
                'rounded-xl border border-border/70 bg-card/60 p-3.5 transition-colors hover:border-border'
              )}
            >
              <div className="flex items-start gap-2.5">
                <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md', iconClass)}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug text-foreground">{insight.headline}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{insight.detail}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
