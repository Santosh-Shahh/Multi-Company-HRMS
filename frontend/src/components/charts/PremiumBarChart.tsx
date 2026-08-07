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

export function PremiumBarChart({
  data,
  seriesColor = 'hsl(158 64% 38%)',
  formatValue,
  height = 200,
  multiSeries,
  stacked,
}: PremiumBarChartProps) {
  const rechartData = data.map((d) => ({ ...d, name: d.label }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={rechartData} margin={{ top: 4, right: 4, bottom: 0, left: -16 }} barCategoryGap="35%">
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(150 12% 90%)" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: 'hsl(220 8% 55%)' }}
          axisLine={false}
          tickLine={false}
          dy={6}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'hsl(220 8% 55%)' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatValue}
          width={44}
        />
        <Tooltip
          contentStyle={{
            borderRadius: '12px',
            border: '1px solid hsl(150 15% 88%)',
            background: '#fff',
            fontSize: 12,
            boxShadow: '0 8px 24px -4px hsl(158 30% 12% / 0.12)',
          }}
          formatter={(val: any, name: any) => [formatValue ? formatValue(Number(val)) : val, name]}
          labelStyle={{ fontWeight: 600, color: 'hsl(220 20% 12%)', marginBottom: 2 }}
          cursor={{ fill: 'hsl(158 64% 38% / 0.06)' }}
        />
        {multiSeries ? (
          <>
            <Legend
              wrapperStyle={{ fontSize: 11, color: 'hsl(220 8% 55%)', paddingTop: 8 }}
              iconSize={8}
              iconType="circle"
            />
            {multiSeries.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.name}
                fill={s.color}
                radius={stacked ? undefined : [4, 4, 0, 0]}
                stackId={stacked ? 'stack' : undefined}
              />
            ))}
          </>
        ) : (
          <Bar
            dataKey="value"
            fill={seriesColor}
            radius={[4, 4, 0, 0]}
          >
            {rechartData.map((_, i) => (
              <Cell
                key={i}
                fill={seriesColor}
                fillOpacity={0.85 + (i % 2 === 0 ? 0.15 : 0)}
              />
            ))}
          </Bar>
        )}
      </ReBarChart>
    </ResponsiveContainer>
  );
}
