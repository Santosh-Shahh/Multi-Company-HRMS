import { useId, useState } from 'react';
import type { TrendPoint } from '@/lib/mockData';

interface LineTrendChartProps {
  data: TrendPoint[];
  seriesColor: string;
  /** Formats the raw value for the tooltip/end-label (e.g. "516" or "95.8%"). */
  formatValue?: (value: number) => string;
  height?: number;
}

const PADDING = { top: 16, right: 12, bottom: 28, left: 40 };

export function LineTrendChart({
  data,
  seriesColor,
  formatValue = (v) => String(v),
  height = 220,
}: LineTrendChartProps) {
  const gradientId = useId();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const width = 640;

  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const yPad = span * 0.15;
  const yMin = min - yPad;
  const yMax = max + yPad;

  const innerWidth = width - PADDING.left - PADDING.right;
  const innerHeight = height - PADDING.top - PADDING.bottom;

  const xFor = (i: number) => PADDING.left + (i / (data.length - 1)) * innerWidth;
  const yFor = (v: number) => PADDING.top + innerHeight - ((v - yMin) / (yMax - yMin)) * innerHeight;

  const linePath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i)} ${yFor(d.value)}`).join(' ');
  const areaPath = `${linePath} L ${xFor(data.length - 1)} ${PADDING.top + innerHeight} L ${xFor(0)} ${PADDING.top + innerHeight} Z`;

  // Y-axis ticks: 4 evenly spaced steps across the padded range.
  const tickCount = 4;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => yMin + (i / tickCount) * (yMax - yMin));

  const hovered = hoverIndex !== null ? data[hoverIndex] : null;

  const handleMove = (event: React.PointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = event.clientX - rect.left;
    const ratio = relativeX / rect.width;
    const index = Math.round(ratio * (data.length - 1));
    setHoverIndex(Math.max(0, Math.min(data.length - 1, index)));
  };

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label="Trend line chart"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={seriesColor} stopOpacity={0.18} />
            <stop offset="100%" stopColor={seriesColor} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Gridlines */}
        {ticks.map((tick, i) => (
          <g key={i}>
            <line
              x1={PADDING.left}
              x2={width - PADDING.right}
              y1={yFor(tick)}
              y2={yFor(tick)}
              className="stroke-chart-grid"
              strokeWidth={1}
            />
            <text
              x={PADDING.left - 8}
              y={yFor(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-chart-text-muted text-[10px]"
            >
              {formatValue(Math.round(tick))}
            </text>
          </g>
        ))}

        {/* Area + line */}
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path d={linePath} fill="none" stroke={seriesColor} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {/* X labels (every other point to avoid crowding) */}
        {data.map((d, i) => {
          if (data.length > 8 && i % 2 !== 0 && i !== data.length - 1) return null;
          return (
            <text
              key={d.label}
              x={xFor(i)}
              y={height - 8}
              textAnchor="middle"
              className="fill-chart-text-muted text-[10px]"
            >
              {d.label}
            </text>
          );
        })}

        {/* End marker + label */}
        <circle
          cx={xFor(data.length - 1)}
          cy={yFor(data[data.length - 1]!.value)}
          r={4}
          fill={seriesColor}
          stroke="hsl(var(--chart-surface))"
          strokeWidth={2}
        />
        <text
          x={xFor(data.length - 1) - 6}
          y={yFor(data[data.length - 1]!.value) - 10}
          textAnchor="end"
          className="fill-chart-text-primary text-[11px] font-semibold"
        >
          {formatValue(data[data.length - 1]!.value)}
        </text>

        {/* Crosshair */}
        {hoverIndex !== null && (
          <>
            <line
              x1={xFor(hoverIndex)}
              x2={xFor(hoverIndex)}
              y1={PADDING.top}
              y2={PADDING.top + innerHeight}
              className="stroke-chart-baseline"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <circle
              cx={xFor(hoverIndex)}
              cy={yFor(data[hoverIndex]!.value)}
              r={5}
              fill={seriesColor}
              stroke="hsl(var(--chart-surface))"
              strokeWidth={2}
            />
          </>
        )}

        {/* Hit layer */}
        <rect
          x={PADDING.left}
          y={PADDING.top}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          onPointerMove={handleMove}
          onPointerLeave={() => setHoverIndex(null)}
        />
      </svg>

      {hovered && hoverIndex !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-border bg-popover px-2.5 py-1.5 shadow-elevation-medium"
          style={{ left: `${(xFor(hoverIndex) / width) * 100}%` }}
        >
          <div className="text-xs font-semibold text-foreground">{formatValue(hovered.value)}</div>
          <div className="text-[11px] text-muted-foreground">{hovered.label}</div>
        </div>
      )}
    </div>
  );
}
