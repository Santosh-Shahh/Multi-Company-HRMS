import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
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
}

export function AreaTrendChart({
  data,
  seriesColor = 'hsl(158 64% 38%)',
  gradientId = 'areaGrad',
  formatValue,
  height = 200,
  multiSeries,
}: AreaTrendChartProps) {
  const rechartData = data.map((d) => ({ ...d, name: d.label }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={rechartData} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
        <defs>
          {multiSeries ? (
            multiSeries.map((s) => (
              <linearGradient key={s.key} id={`${gradientId}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={0.2} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))
          ) : (
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={seriesColor} stopOpacity={0.2} />
              <stop offset="95%" stopColor={seriesColor} stopOpacity={0.02} />
            </linearGradient>
          )}
        </defs>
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
          formatter={(val: any) => [formatValue ? formatValue(Number(val)) : val, '']}
          labelStyle={{ fontWeight: 600, color: 'hsl(220 20% 12%)', marginBottom: 2 }}
        />
        {multiSeries ? (
          multiSeries.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#${gradientId}-${s.key})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          ))
        ) : (
          <Area
            type="monotone"
            dataKey="value"
            stroke={seriesColor}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, fill: seriesColor }}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
