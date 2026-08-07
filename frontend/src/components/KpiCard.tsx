import { type LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: string;
  delta?: number;
  deltaLabel?: string;
  upIsGood?: boolean;
  sparkline?: number[];
  className?: string;
  sublabel?: string;
}

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 32;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  const pathD = `M ${points.join(' L ')}`;
  const areaD = `M 0,${h} L ${points.join(' L ')} L ${w},${h} Z`;
  return (
    <svg width={w} height={h} className="overflow-visible">
      <defs>
        <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#spark-${color})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ACCENT_MAP: Record<string, { icon: string; bg: string; sparkColor: string }> = {
  'series-1': { icon: 'from-primary/20 to-primary/5', bg: 'text-primary', sparkColor: 'hsl(158 64% 38%)' },
  'series-2': { icon: 'from-orange-500/20 to-orange-500/5', bg: 'text-orange-500', sparkColor: 'hsl(17 82% 56%)' },
  'series-3': { icon: 'from-blue-500/20 to-blue-500/5', bg: 'text-blue-500', sparkColor: 'hsl(213 72% 52%)' },
  'series-4': { icon: 'from-amber-500/20 to-amber-500/5', bg: 'text-amber-500', sparkColor: 'hsl(41 100% 46%)' },
  'series-5': { icon: 'from-pink-500/20 to-pink-500/5', bg: 'text-pink-500', sparkColor: 'hsl(337 70% 64%)' },
  'series-6': { icon: 'from-emerald-700/20 to-emerald-700/5', bg: 'text-emerald-700', sparkColor: 'hsl(158 80% 26%)' },
  'series-7': { icon: 'from-violet-500/20 to-violet-500/5', bg: 'text-violet-500', sparkColor: 'hsl(249 48% 58%)' },
  'series-8': { icon: 'from-red-500/20 to-red-500/5', bg: 'text-red-500', sparkColor: 'hsl(0 73% 59%)' },
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  accent = 'series-1',
  delta,
  deltaLabel,
  upIsGood = true,
  sparkline,
  className,
  sublabel,
}: KpiCardProps) {
  const colors = ACCENT_MAP[accent] ?? ACCENT_MAP['series-1']!;
  const isPositive = (delta ?? 0) > 0;
  const isNeutral = delta === undefined || delta === 0;
  const isGood = upIsGood ? isPositive : !isPositive;

  return (
    <div
      className={cn(
        'group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-elevation-low',
        'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevation-medium',
        className
      )}
    >
      {/* Subtle gradient background glow */}
      <div className={cn(
        'pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full blur-2xl opacity-40',
        `bg-gradient-to-br ${colors.icon}`
      )} />

      {/* Icon + Label */}
      <div className="flex items-start justify-between">
        <div className={cn(
          'flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br shadow-elevation-low',
          colors.icon
        )}>
          <Icon className={cn('h-5 w-5', colors.bg)} />
        </div>
        {sparkline && sparkline.length > 1 && (
          <div className="opacity-80">
            <MiniSparkline data={sparkline} color={colors.sparkColor} />
          </div>
        )}
      </div>

      {/* Value */}
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-foreground tracking-tight">
          {value}
        </p>
        {sublabel && (
          <p className="mt-0.5 text-xs text-muted-foreground">{sublabel}</p>
        )}
      </div>

      {/* Delta */}
      {delta !== undefined && (
        <div className="flex items-center gap-1.5">
          {isNeutral ? (
            <Minus className="h-3.5 w-3.5 text-muted-foreground" />
          ) : isPositive ? (
            <TrendingUp className={cn('h-3.5 w-3.5', isGood ? 'text-status-good' : 'text-status-critical')} />
          ) : (
            <TrendingDown className={cn('h-3.5 w-3.5', isGood ? 'text-status-good' : 'text-status-critical')} />
          )}
          <span className={cn(
            'text-xs font-semibold',
            isNeutral ? 'text-muted-foreground' :
            isGood ? 'text-status-good' : 'text-status-critical'
          )}>
            {!isNeutral && (isPositive ? '+' : '')}{delta?.toFixed(1)}%
          </span>
          {deltaLabel && (
            <span className="text-xs text-muted-foreground">{deltaLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}
