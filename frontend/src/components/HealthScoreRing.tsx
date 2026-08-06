import { cn } from '@/lib/utils';

/** Score bands, matching the same thresholds CompanyRankings/StatusBadge treat as AT_RISK. */
function bandFor(score: number): { color: string; textColor: string; label: string } {
  if (score >= 90) return { color: 'hsl(var(--status-good))', textColor: 'text-status-good', label: 'Excellent' };
  if (score >= 80) return { color: 'hsl(var(--series-1))', textColor: 'text-series-1', label: 'Healthy' };
  if (score >= 70) return { color: 'hsl(var(--status-warning))', textColor: 'text-amber-700 dark:text-status-warning', label: 'Needs attention' };
  return { color: 'hsl(var(--status-critical))', textColor: 'text-status-critical', label: 'At risk' };
}

/**
 * A compact circular gauge for a single 0–100 health score. Sized for a
 * table cell or company card — for a larger multi-slice breakdown, see
 * DonutChart.
 */
export function HealthScoreRing({
  score,
  size = 44,
  thickness = 4,
  showLabel = false,
}: {
  score: number;
  size?: number;
  thickness?: number;
  showLabel?: boolean;
}) {
  const band = bandFor(score);
  const r = size / 2 - thickness / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const dashArray = (score / 100) * circumference;

  return (
    <div className="flex items-center gap-2">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`Health score ${score} of 100`}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="hsl(var(--border))" strokeWidth={thickness} />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={band.color}
            strokeWidth={thickness}
            strokeDasharray={`${dashArray} ${circumference - dashArray}`}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className={cn('text-[11px] font-bold tabular-nums', band.textColor)}>{score}</span>
        </div>
      </div>
      {showLabel && (
        <span className={cn('text-xs font-medium', band.textColor)}>{band.label}</span>
      )}
    </div>
  );
}
