import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent: 'series-1' | 'series-2' | 'series-3' | 'series-4' | 'series-5' | 'series-6' | 'series-7' | 'series-8';
  /** Percent change vs. the prior period. Omit when there's no trend to show. */
  delta?: number;
  deltaLabel?: string;
  /** Whether a positive delta is a good outcome (false flips the color, e.g. "attrition"). */
  upIsGood?: boolean;
  isLoading?: boolean;
  /** Optional trailing values for a tiny inline trend line — pure decoration, no axes/labels. */
  sparkline?: number[];
}

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const width = 72;
  const height = 28;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / span) * height;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
    </svg>
  );
}

const ACCENT_STYLES: Record<KpiCardProps['accent'], { icon: string; glow: string }> = {
  'series-1': { icon: 'bg-series-1/10 text-series-1', glow: 'from-series-1/10' },
  'series-2': { icon: 'bg-series-2/10 text-series-2', glow: 'from-series-2/10' },
  'series-3': { icon: 'bg-series-3/10 text-series-3', glow: 'from-series-3/10' },
  'series-4': { icon: 'bg-series-4/10 text-series-4', glow: 'from-series-4/10' },
  'series-5': { icon: 'bg-series-5/10 text-series-5', glow: 'from-series-5/10' },
  'series-6': { icon: 'bg-series-6/10 text-series-6', glow: 'from-series-6/10' },
  'series-7': { icon: 'bg-series-7/10 text-series-7', glow: 'from-series-7/10' },
  'series-8': { icon: 'bg-series-8/10 text-series-8', glow: 'from-series-8/10' },
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  accent,
  delta,
  deltaLabel = 'vs last month',
  upIsGood = true,
  isLoading,
  sparkline,
}: KpiCardProps) {
  const styles = ACCENT_STYLES[accent];
  const isPositive = (delta ?? 0) >= 0;
  const isGoodDirection = isPositive === upIsGood;

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-elevation-low transition-all duration-200',
        'hover:-translate-y-0.5 hover:shadow-elevation-medium'
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br to-transparent opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100',
          styles.glow
        )}
      />

      <div className="relative flex items-start justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', styles.icon)}>
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <div className="relative mt-3">
        {isLoading ? (
          <Skeleton className="h-9 w-24" />
        ) : (
          <span className="text-[28px] font-semibold leading-none tracking-tight text-foreground">{value}</span>
        )}
      </div>

      <div className="relative mt-3 flex items-end justify-between gap-2">
        {delta !== undefined && !isLoading ? (
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold',
                isGoodDirection ? 'bg-status-good/10 text-status-good' : 'bg-status-critical/10 text-status-critical'
              )}
            >
              {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {isPositive ? '+' : ''}
              {delta}%
            </span>
            <span className="text-xs text-muted-foreground">{deltaLabel}</span>
          </div>
        ) : (
          <span />
        )}
        {sparkline && sparkline.length > 1 && !isLoading && (
          <Sparkline values={sparkline} color={`hsl(var(--${accent}))`} />
        )}
      </div>
    </div>
  );
}
