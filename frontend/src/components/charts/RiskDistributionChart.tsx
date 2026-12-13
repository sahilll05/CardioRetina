import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const DEFAULT_DISTRIBUTION = [
  { name: 'Low Risk', value: 62, color: 'var(--ui-verdigris-fill)' },
  { name: 'Moderate Risk', value: 26, color: 'var(--ui-amber-fill)' },
  { name: 'High Risk', value: 12, color: 'var(--ui-signal-fill)' },
];

export function RiskDistributionChart({
  data = DEFAULT_DISTRIBUTION,
}: {
  data?: Array<{ name: string; value: number; color?: string; fill?: string }>;
}) {
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="46%"
            innerRadius={52}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
            isAnimationActive={false}
            stroke="var(--ui-surface)"
            strokeWidth={2}
          >
            {data.map((entry, index) => (
              <Cell key={`risk-cell-${index}`} fill={entry.fill ?? entry.color} />
            ))}
          </Pie>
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
          <Legend
            verticalAlign="bottom"
            height={30}
            formatter={(value) => (
              <span style={{ color: 'var(--ui-text-secondary)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
