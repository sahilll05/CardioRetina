import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

export interface RiskTrendPoint {
  date: string;
  score: number;
  level: string;
}

const DEFAULT_DATA: RiskTrendPoint[] = [
  { date: 'Baseline', score: 2, level: 'LOW' },
  { date: 'Month 3', score: 3, level: 'MODERATE' },
  { date: 'Month 6', score: 4, level: 'MODERATE' },
  { date: 'Latest', score: 5, level: 'MODERATE' },
];

export function RiskTrendChart({ data = DEFAULT_DATA }: { data?: RiskTrendPoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 14, right: 16, left: -12, bottom: 4 }}>
          <CartesianGrid stroke="var(--ui-hairline)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            axisLine={{ stroke: 'var(--ui-hairline)' }}
            tickLine={false}
            tick={{ fill: 'var(--ui-text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
            tickMargin={8}
          />
          <YAxis
            domain={[0, 10]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--ui-text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
            tickMargin={8}
          />

          <ReferenceLine
            y={2}
            stroke="var(--ui-verdigris-fill)"
            strokeDasharray="3 3"
            strokeOpacity={0.65}
          />
          <ReferenceLine
            y={6}
            stroke="var(--ui-amber-fill)"
            strokeDasharray="3 3"
            strokeOpacity={0.65}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--ui-raised)',
              borderColor: 'var(--ui-hairline-strong)',
              borderRadius: '8px',
              color: 'var(--ui-text)',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
            }}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="var(--ui-vermilion)"
            strokeWidth={2.5}
            dot={{ r: 4, fill: 'var(--ui-surface)', stroke: 'var(--ui-vermilion)', strokeWidth: 2 }}
            activeDot={{ r: 6, strokeWidth: 0, fill: 'var(--ui-saffron)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
