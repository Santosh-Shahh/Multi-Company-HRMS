import { useId } from 'react';
import type { BarDataPoint } from '@/lib/mockData';

interface BarChartProps {
  data: BarDataPoint[];
  seriesColor?: string;
  formatValue?: (v: number) => string;
  height?: number;
  showValues?: boolean;
}

const PADDING = { top: 16, right: 16, bottom: 48, left: 48 };

export function BarChart({
  data,
  seriesColor = 'hsl(var(--series-1))',
  formatValue = (v) => String(v),
  height = 220,
  showValues = true,
}: BarChartProps) {
  const gradientId = useId();
  const width = 640;
  const innerWidth = width - PADDING.left - PADDING.right;
  const innerHeight = height - PADDING.top - PADDING.bottom;

  const values = data.map(d => d.value);
  const max = Math.max(...values);
  const barWidth = (innerWidth / data.length) * 0.55;
  const gap = (innerWidth / data.length) * 0.45;

  const xFor = (i: number) => PADDING.left + i * (barWidth + gap) + gap / 2;
  const yFor = (v: number) => PADDING.top + innerHeight - (v / (max * 1.1)) * innerHeight;
  const barHeight = (v: number) => (v / (max * 1.1)) * innerHeight;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label="Bar chart"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={seriesColor} stopOpacity={0.9} />
            <stop offset="100%" stopColor={seriesColor} stopOpacity={0.5} />
          </linearGradient>
        </defs>

        {/* Baseline */}
        <line
          x1={PADDING.left}
          x2={width - PADDING.right}
          y1={PADDING.top + innerHeight}
          y2={PADDING.top + innerHeight}
          className="stroke-chart-grid"
          strokeWidth={1}
        />

        {/* Bars */}
        {data.map((d, i) => (
          <g key={i}>
            <rect
              x={xFor(i)}
              y={yFor(d.value)}
              width={barWidth}
              height={barHeight(d.value)}
              fill={`url(#${gradientId})`}
              rx={4}
              ry={4}
              className="transition-opacity hover:opacity-80"
            />
            {/* Value label on top */}
            {showValues && (
              <text
                x={xFor(i) + barWidth / 2}
                y={yFor(d.value) - 5}
                textAnchor="middle"
                className="fill-chart-text-secondary text-[9px] font-semibold"
              >
                {formatValue(d.value)}
              </text>
            )}
            {/* X label */}
            <text
              x={xFor(i) + barWidth / 2}
              y={height - 10}
              textAnchor="middle"
              className="fill-chart-text-muted text-[10px]"
            >
              {d.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
