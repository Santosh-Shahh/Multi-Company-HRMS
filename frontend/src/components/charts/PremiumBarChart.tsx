import {
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend,
} from 'recharts';

export interface BarDataPoint {
  label: string;
  value: number;
  [key: string]: any;
}

interface PremiumBarChartProps {
  data: BarDataPoint[];
  seriesColor?: string;
  formatValue?: (v: number) => string;
  height?: number;
  rounded?: boolean;
  multiSeries?: Array<{ key: string; name: string; color: string }>;
  stacked?: boolean;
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
        <p key={i} style={{ color: entry.fill ?? entry.color, fontWeight: 600 }}>
          {entry.name !== 'value' ? `${entry.name}: ` : ''}
          {formatValue ? formatValue(Number(entry.value)) : entry.value}
        </p>
      ))}
    </div>
  );
}

export function PremiumBarChart({
  data,
  seriesColor = 'hsl(158 64% 38%)',
  formatValue,
  height = 200,
  multiSeries,
  stacked,
}: PremiumBarChartProps) {
  const rechartData = data.map((d) => ({ ...d, name: d.label }));
  const maxVal = Math.max(...rechartData.map((d) => d.value));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={rechartData} margin={{ top: 8, right: 8, bottom: 0, left: -10 }} barCategoryGap="30%">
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
          cursor={{ fill: 'hsl(var(--muted))', opacity: 0.5, radius: 8 }}
        />
        {multiSeries ? (
          <>
            <Legend
              wrapperStyle={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', paddingTop: 8 }}
              iconSize={8}
              iconType="circle"
            />
            {multiSeries.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.name}
                fill={s.color}
                radius={stacked ? undefined : [6, 6, 0, 0]}
                stackId={stacked ? 'stack' : undefined}
                isAnimationActive={true}
                animationDuration={700}
                animationEasing="ease-out"
              />
            ))}
          </>
        ) : (
          <Bar
            dataKey="value"
            fill={seriesColor}
            radius={[6, 6, 0, 0]}
            isAnimationActive={true}
            animationDuration={700}
            animationEasing="ease-out"
          >
            {rechartData.map((entry, i) => {
              const intensity = 0.55 + (entry.value / maxVal) * 0.45;
              return (
                <Cell
                  key={i}
                  fill={seriesColor}
                  fillOpacity={intensity}
                />
              );
            })}
          </Bar>
        )}
      </ReBarChart>
    </ResponsiveContainer>
  );
}
