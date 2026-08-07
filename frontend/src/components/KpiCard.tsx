import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'series-1' | 'series-2' | 'series-3' | 'series-4' | 'series-5' | 'series-6' | 'series-7' | 'series-8';
  delta?: number;
  deltaLabel?: string;
  upIsGood?: boolean;
  className?: string;
}

const ACCENT_STYLES: Record<string, { bg: string; iconBg: string; iconColor: string; border: string }> = {
  'series-1': { bg: 'bg-emerald-500/5', iconBg: 'bg-emerald-500/10', iconColor: 'text-emerald-600 dark:text-emerald-400', border: 'hover:border-emerald-500/40' },
  'series-2': { bg: 'bg-amber-500/5', iconBg: 'bg-amber-500/10', iconColor: 'text-amber-600 dark:text-amber-400', border: 'hover:border-amber-500/40' },
  'series-3': { bg: 'bg-blue-500/5', iconBg: 'bg-blue-500/10', iconColor: 'text-blue-600 dark:text-blue-400', border: 'hover:border-blue-500/40' },
  'series-4': { bg: 'bg-rose-500/5', iconBg: 'bg-rose-500/10', iconColor: 'text-rose-600 dark:text-rose-400', border: 'hover:border-rose-500/40' },
  'series-5': { bg: 'bg-purple-500/5', iconBg: 'bg-purple-500/10', iconColor: 'text-purple-600 dark:text-purple-400', border: 'hover:border-purple-500/40' },
  'series-6': { bg: 'bg-teal-500/5', iconBg: 'bg-teal-500/10', iconColor: 'text-teal-600 dark:text-teal-400', border: 'hover:border-teal-500/40' },
  'series-7': { bg: 'bg-pink-500/5', iconBg: 'bg-pink-500/10', iconColor: 'text-pink-600 dark:text-pink-400', border: 'hover:border-pink-500/40' },
  'series-8': { bg: 'bg-indigo-500/5', iconBg: 'bg-indigo-500/10', iconColor: 'text-indigo-600 dark:text-indigo-400', border: 'hover:border-indigo-500/40' },
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  accent = 'series-1',
  delta,
  deltaLabel = 'vs last period',
  upIsGood = true,
  className,
}: KpiCardProps) {
  const isPositive = delta !== undefined && delta > 0;
  const isNegative = delta !== undefined && delta < 0;
  const isGood = delta !== undefined && ((isPositive && upIsGood) || (isNegative && !upIsGood));

  const styles = ACCENT_STYLES[accent] ?? ACCENT_STYLES['series-1']!;

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-elevation-low transition-all duration-300 hover:-translate-y-1 hover:shadow-elevation-medium',
        styles.border,
        className
      )}
    >
      {/* Top Row: Label and Icon */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 shadow-elevation-low', styles.iconBg)}>
          <Icon className={cn('h-5 w-5', styles.iconColor)} />
        </div>
      </div>

      {/* Metric Display */}
      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl tabular-nums leading-none">
          {value}
        </span>
      </div>

      {/* Bottom Trend Badge */}
      {delta !== undefined && (
        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-border/60">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold transition-all',
              isGood
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                : delta === 0
                ? 'bg-muted text-muted-foreground border border-border'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
            )}
          >
            {isPositive ? <ArrowUpRight className="h-3.5 w-3.5" /> : isNegative ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}
            {delta > 0 ? `+${delta}%` : `${delta}%`}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground truncate">{deltaLabel}</span>
        </div>
      )}
    </div>
  );
}
