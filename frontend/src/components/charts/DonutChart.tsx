import type { DonutSlice } from '@/lib/mockData';

interface DonutChartProps {
  data: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerSubLabel?: string;
  showLegend?: boolean;
}

export function DonutChart({
  data,
  size = 180,
  thickness = 36,
  centerLabel,
  centerSubLabel,
  showLegend = true,
}: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size / 2) - thickness / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const slices = data.map(d => {
    const pct = d.value / total;
    const dashArray = pct * circumference;
    const dashOffset = circumference - offset;
    offset += dashArray;
    return { ...d, dashArray, dashOffset };
  });

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label="Donut chart">
          {/* Track */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth={thickness}
          />
          {slices.map((slice, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={slice.color}
              strokeWidth={thickness - 2}
              strokeDasharray={`${slice.dashArray} ${circumference - slice.dashArray}`}
              strokeDashoffset={slice.dashOffset}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          ))}
        </svg>
        {(centerLabel || centerSubLabel) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            {centerLabel && (
              <span className="text-xl font-bold text-foreground leading-tight">{centerLabel}</span>
            )}
            {centerSubLabel && (
              <span className="text-[11px] text-muted-foreground">{centerSubLabel}</span>
            )}
          </div>
        )}
      </div>

      {showLegend && (
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          {data.map((slice, i) => {
            const pct = ((slice.value / total) * 100).toFixed(1);
            return (
              <div key={i} className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="truncate text-xs text-muted-foreground">{slice.label}</span>
                <span className="ml-auto pl-2 shrink-0 text-xs font-semibold text-foreground tabular-nums">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
