import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';

export interface DataPoint {
  label: string;
  value: number;
  [key: string]: any;
}

interface AreaTrendChartProps {
  data: DataPoint[];
  seriesColor?: string;
  gradientId?: string;
  formatValue?: (v: number) => string;
  height?: number;
  showLegend?: boolean;
  multiSeries?: Array<{ key: string; name: string; color: string }>;
  referenceValue?: number;
  referenceLabel?: string;
}

function CustomTooltip({ active, payload, label, formatValue }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        borderRadius: 14,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        padding: '10px 14px',
        boxShadow: '0 8px 24px -4px rgba(0,0,0,0.12)',
        fontSize: 12,
      }}
    >
      <p style={{ fontWeight: 700, color: 'hsl(var(--foreground))', marginBottom: 4 }}>{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color, fontWeight: 600 }}>
          {entry.name !== 'value' ? `${entry.name}: ` : ''}
          {formatValue ? formatValue(Number(entry.value)) : entry.value}
        </p>
      ))}
    </div>
  );
}

export function AreaTrendChart({
  data,
  seriesColor = 'hsl(158 64% 38%)',
  gradientId = 'areaGrad',
  formatValue,
  height = 200,
  multiSeries,
  referenceValue,
  referenceLabel,
}: AreaTrendChartProps) {
  const rechartData = data.map((d) => ({ ...d, name: d.label }));
  const uid = `${gradientId}-${Math.random().toString(36).slice(2, 8)}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={rechartData} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
        <defs>
          {multiSeries ? (
            multiSeries.map((s) => (
              <linearGradient key={s.key} id={`${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                <stop offset="60%" stopColor={s.color} stopOpacity={0.12} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.0} />
              </linearGradient>
            ))
          ) : (
            <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={seriesColor} stopOpacity={0.4} />
              <stop offset="55%" stopColor={seriesColor} stopOpacity={0.15} />
              <stop offset="100%" stopColor={seriesColor} stopOpacity={0.0} />
            </linearGradient>
          )}
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          vertical={false}
          strokeOpacity={0.6}
        />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          axisLine={false}
          tickLine={false}
          dy={6}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatValue}
          width={44}
        />
        <Tooltip
          content={<CustomTooltip formatValue={formatValue} />}
          cursor={{ stroke: seriesColor, strokeWidth: 1, strokeDasharray: '4 2', strokeOpacity: 0.5 }}
        />
        {referenceValue !== undefined && (
          <ReferenceLine
            y={referenceValue}
            label={{ value: referenceLabel, position: 'insideTopRight', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
            stroke="hsl(var(--muted-foreground))"
            strokeDasharray="4 4"
            strokeOpacity={0.5}
          />
        )}
        {multiSeries ? (
          multiSeries.map((s) => (
            <Area
              key={s.key}
              type="monotoneX"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={2.5}
              fill={`url(#${uid}-${s.key})`}
              dot={false}
              activeDot={{ r: 5, strokeWidth: 0, fill: s.color }}
              isAnimationActive={true}
              animationDuration={800}
              animationEasing="ease-out"
            />
          ))
        ) : (
          <Area
            type="monotoneX"
            dataKey="value"
            stroke={seriesColor}
            strokeWidth={2.5}
            fill={`url(#${uid})`}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 0, fill: seriesColor }}
            isAnimationActive={true}
            animationDuration={900}
            animationEasing="ease-out"
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
