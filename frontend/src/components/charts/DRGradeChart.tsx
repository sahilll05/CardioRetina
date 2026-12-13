import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const DEFAULT_GRADES = [
  { grade: 'G0 · None', count: 1805, fill: 'var(--ui-verdigris-fill)' },
  { grade: 'G1 · Mild', count: 370, fill: '#6CC49E' },
  { grade: 'G2 · Mod', count: 999, fill: 'var(--ui-amber-fill)' },
  { grade: 'G3 · Sev', count: 193, fill: '#F97316' },
  { grade: 'G4 · PDR', count: 295, fill: 'var(--ui-signal-fill)' },
];

export function DRGradeChart({
  data = DEFAULT_GRADES,
}: {
  data?: Array<{ grade: string; count: number; fill: string }>;
}) {
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
        >
          <CartesianGrid stroke="var(--ui-hairline)" strokeDasharray="3 3" horizontal vertical={false} />
          <XAxis
            type="number"
            axisLine={{ stroke: 'var(--ui-hairline)' }}
            tickLine={false}
            tick={{ fill: 'var(--ui-text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
          />
          <YAxis
            dataKey="grade"
            type="category"
            axisLine={false}
            tickLine={false}
            width={74}
            tick={{ fill: 'var(--ui-text-secondary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          />
          <Tooltip
            cursor={{ fill: 'var(--ui-sunken)', opacity: 0.45 }}
            contentStyle={{
              backgroundColor: 'var(--ui-raised)',
              borderColor: 'var(--ui-hairline-strong)',
              borderRadius: '8px',
              color: 'var(--ui-text)',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
            }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20} isAnimationActive={false}>
            {data.map((entry, index) => (
              <Cell key={`dr-cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
